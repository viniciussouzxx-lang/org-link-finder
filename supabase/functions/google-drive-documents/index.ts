import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { verifyToken, verifyAdminToken } from "../_shared/auth.ts";
import {
  classifyDriveDocument,
  DRIVE_FOLDER_MIME,
  DriveApiError,
  DriveApiItem,
  DriveUnit,
  driveFetch,
  getDriveItem,
  listAllRootFolders,
  listDriveChildren,
  matchFolderToUnits,
} from "../_shared/googleDrive.ts";

const ROOT_FOLDER_ID = Deno.env.get("GOOGLE_DRIVE_FOLDER_ID") ?? "";
const CACHE_TTL_MS = 60_000;
const MAX_PAGE_SIZE = 50;
const responseHeaders = {
  ...corsHeaders,
  "Access-Control-Expose-Headers": "Content-Disposition,Content-Type,Content-Length",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...responseHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

const stringValue = (value: unknown, maxLength = 500) =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

type CachedValue = { expiresAt: number; value: unknown };
const cache = new Map<string, CachedValue>();

function cached<T>(key: string, loader: () => Promise<T>, refresh = false): Promise<T> {
  if (!refresh) {
    const entry = cache.get(key);
    if (entry && entry.expiresAt > Date.now()) return Promise.resolve(entry.value as T);
  }
  return loader().then((value) => {
    cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
    return value;
  });
}

function clearListCache() {
  for (const key of cache.keys()) {
    if (key.startsWith("list:") || key.startsWith("root-folders")) cache.delete(key);
  }
}

function adminClient() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

async function loadUnits(supabase: ReturnType<typeof adminClient>): Promise<DriveUnit[]> {
  const { data, error } = await supabase.from("units").select("id,cidade,estado,codigo").order("cidade");
  if (error) throw new Error("Não foi possível consultar as unidades.");
  return (data ?? []) as DriveUnit[];
}

async function rootFolders(refresh = false): Promise<DriveApiItem[]> {
  if (!ROOT_FOLDER_ID) throw new DriveApiError(500, "A pasta principal do Google Drive não está configurada.");
  return await cached("root-folders", () => listAllRootFolders(ROOT_FOLDER_ID), refresh);
}

async function resolveUnitFolder(
  supabase: ReturnType<typeof adminClient>,
  unitId: string,
  refresh = false,
): Promise<{ unit: DriveUnit; folder: DriveApiItem | null }> {
  const units = await loadUnits(supabase);
  const unit = units.find((item) => item.id === unitId);
  if (!unit) throw new DriveApiError(404, "A unidade informada não foi encontrada.");

  const { data: mappings, error } = await supabase
    .from("drive_folder_mappings")
    .select("drive_folder_id,drive_folder_name")
    .eq("unit_id", unitId)
    .order("updated_at", { ascending: false })
    .limit(1);
  if (error) throw new Error("Não foi possível consultar a associação da unidade.");

  if (mappings?.length) {
    const mapping = mappings[0];
    const folder = await cached(`metadata:${mapping.drive_folder_id}`, () => getDriveItem(mapping.drive_folder_id), refresh);
    if (folder.mimeType !== DRIVE_FOLDER_MIME || !folder.parents?.includes(ROOT_FOLDER_ID)) {
      throw new DriveApiError(403, "A associação administrativa aponta para uma pasta fora da pasta principal autorizada.");
    }
    return { unit, folder };
  }

  const candidates = (await rootFolders(refresh)).flatMap((folder) => {
    const matches = matchFolderToUnits(folder.name, units);
    return matches.some((matched) => matched.id === unitId) ? [{ folder, matches }] : [];
  });
  const unambiguous = candidates.filter((candidate) => candidate.matches.length === 1);
  if (unambiguous.length === 1) return { unit, folder: unambiguous[0].folder };
  if (candidates.length > 0) {
    throw new DriveApiError(409, "Há mais de uma associação possível para esta unidade. Um administrador precisa escolher a pasta correta.");
  }
  return { unit, folder: null };
}

async function validateFolderPath(folderId: string, unitFolderId: string, refresh = false) {
  const breadcrumbs: Array<{ id: string; name: string }> = [];
  let currentId = folderId;
  let reachedUnit = false;

  for (let depth = 0; depth < 30; depth++) {
    const item = await cached(`metadata:${currentId}`, () => getDriveItem(currentId), refresh);
    if (item.mimeType !== DRIVE_FOLDER_MIME) throw new DriveApiError(400, "O item informado não é uma pasta.");
    breadcrumbs.unshift({ id: item.id, name: item.name });
    if (item.id === unitFolderId) reachedUnit = true;
    if (item.id === ROOT_FOLDER_ID) {
      if (!reachedUnit) throw new DriveApiError(403, "Esta pasta não pertence à unidade autorizada.");
      return breadcrumbs.filter((crumb) => crumb.id !== ROOT_FOLDER_ID);
    }
    const parent = item.parents?.[0];
    if (!parent) break;
    currentId = parent;
  }
  throw new DriveApiError(403, "A pasta solicitada está fora da hierarquia autorizada.");
}

async function validateFile(fileId: string, unitFolderId: string, refresh = false) {
  const file = await getDriveItem(fileId);
  if (file.mimeType === DRIVE_FOLDER_MIME) throw new DriveApiError(400, "O item solicitado é uma pasta, não um arquivo.");
  const parents = file.parents ?? [];
  for (const parent of parents) {
    try {
      await validateFolderPath(parent, unitFolderId, refresh);
      return file;
    } catch (error) {
      if (parents.indexOf(parent) === parents.length - 1) throw error;
    }
  }
  throw new DriveApiError(403, "O arquivo não pertence à pasta autorizada desta unidade.");
}

function pageSize(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(parsed))) : 25;
}

async function listDocuments(supabase: ReturnType<typeof adminClient>, body: Record<string, unknown>) {
  const unitId = stringValue(body.unitId, 100);
  if (!unitId) throw new DriveApiError(400, "Unidade não informada.");
  const refresh = body.refresh === true;
  if (refresh) clearListCache();
  const { folder: rootFolder } = await resolveUnitFolder(supabase, unitId, refresh);
  if (!rootFolder) {
    return {
      items: [],
      nextPageToken: null,
      currentFolder: null,
      rootFolder: null,
      breadcrumbs: [],
      notMapped: true,
      cachedAt: new Date().toISOString(),
    };
  }

  const folderId = stringValue(body.folderId, 255) || rootFolder.id;
  const breadcrumbs = await validateFolderPath(folderId, rootFolder.id, refresh);
  const search = stringValue(body.search, 120);
  const category = stringValue(body.categoria, 40);
  const pageToken = stringValue(body.pageToken, 1000);
  const size = pageSize(body.pageSize);
  const cacheKey = `list:${unitId}:${folderId}:${size}:${search}:${category}:${pageToken}`;

  return await cached(cacheKey, async () => {
    const data = await listDriveChildren(folderId, { pageSize: size, pageToken, search });
    const items = (data.files ?? []).map((item) => {
      const kind = item.mimeType === DRIVE_FOLDER_MIME ? "folder" : "file";
      return {
        id: item.id,
        name: item.name,
        mimeType: item.mimeType,
        kind,
        size: Number(item.size ?? 0),
        modifiedTime: item.modifiedTime ?? "",
        category: kind === "file"
          ? classifyDriveDocument(item.name, ...breadcrumbs.map((crumb) => crumb.name))
          : "",
      };
    }).filter((item) => !category || item.kind === "folder" || item.category === category)
      .sort((a, b) => a.kind === b.kind ? 0 : a.kind === "folder" ? -1 : 1);

    return {
      items,
      nextPageToken: data.nextPageToken ?? null,
      currentFolder: breadcrumbs.at(-1) ?? { id: rootFolder.id, name: rootFolder.name },
      rootFolder: { id: rootFolder.id, name: rootFolder.name },
      breadcrumbs,
      notMapped: false,
      cachedAt: new Date().toISOString(),
    };
  }, refresh);
}

async function listFolderAssociations(supabase: ReturnType<typeof adminClient>, refresh = false) {
  const [units, folders, mappingsResult] = await Promise.all([
    loadUnits(supabase),
    rootFolders(refresh),
    supabase.from("drive_folder_mappings").select("drive_folder_id,unit_id"),
  ]);
  if (mappingsResult.error) throw new Error("Não foi possível consultar as associações das pastas.");
  const mappings = new Map(mappingsResult.data?.map((mapping) => [mapping.drive_folder_id, mapping.unit_id]));
  const items = folders.map((folder) => {
    const manualUnitId = mappings.get(folder.id);
    const matches = matchFolderToUnits(folder.name, units);
    return {
      id: folder.id,
      name: folder.name,
      unitId: manualUnitId ?? (matches.length === 1 ? matches[0].id : null),
      matchType: manualUnitId ? "manual" : matches.length === 1 ? "automatic" : matches.length > 1 ? "ambiguous" : "unmatched",
      matchedUnitIds: matches.map((unit) => unit.id),
    };
  });
  return { folders: items, total: items.length };
}

async function saveMapping(
  supabase: ReturnType<typeof adminClient>,
  email: string,
  body: Record<string, unknown>,
) {
  const folderId = stringValue(body.folderId, 255);
  const unitId = stringValue(body.unitId, 100);
  if (!folderId || !unitId) throw new DriveApiError(400, "Selecione a pasta e a unidade.");
  const [folder, units] = await Promise.all([getDriveItem(folderId), loadUnits(supabase)]);
  if (folder.mimeType !== DRIVE_FOLDER_MIME || !folder.parents?.includes(ROOT_FOLDER_ID)) {
    throw new DriveApiError(403, "Somente subpastas diretas da pasta principal podem ser associadas.");
  }
  const unit = units.find((item) => item.id === unitId);
  if (!unit) throw new DriveApiError(404, "A unidade selecionada não foi encontrada.");

  const { error } = await supabase.from("drive_folder_mappings").upsert({
    drive_folder_id: folderId,
    drive_folder_name: folder.name,
    unit_id: unitId,
    created_by_email: email.toLowerCase(),
    updated_at: new Date().toISOString(),
  }, { onConflict: "drive_folder_id" });
  if (error) throw new Error("Não foi possível salvar a associação.");
  clearListCache();
  return { ok: true, folderId, unitId };
}

async function removeMapping(supabase: ReturnType<typeof adminClient>, body: Record<string, unknown>) {
  const folderId = stringValue(body.folderId, 255);
  if (!folderId) throw new DriveApiError(400, "Pasta não informada.");
  const { error } = await supabase.from("drive_folder_mappings").delete().eq("drive_folder_id", folderId);
  if (error) throw new Error("Não foi possível remover a associação manual.");
  clearListCache();
  return { ok: true };
}

function downloadName(name: string, nativeDocument: boolean): string {
  if (!nativeDocument) return name;
  const withoutExtension = name.replace(/\.[^.]+$/, "");
  return `${withoutExtension || "documento"}.pdf`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: responseHeaders });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);

  try {
    const auth = req.headers.get("Authorization");
    const token = auth?.startsWith("Bearer ") ? auth.slice(7) : "";
    const email = token ? await verifyToken(token, Deno.env.get("AUTH_SIGNING_SECRET") ?? "") : null;
    if (!email) return json({ error: "Sua sessão expirou. Entre novamente para acessar os documentos." }, 401);

    const body = await req.json().catch(() => ({})) as Record<string, unknown>;
    const action = stringValue(body.action, 50);
    const supabase = adminClient();

    if (action === "list") return json(await listDocuments(supabase, body));
    if (action === "download") {
      const unitId = stringValue(body.unitId, 100);
      const fileId = stringValue(body.fileId, 255);
      if (!unitId || !fileId) throw new DriveApiError(400, "Arquivo ou unidade não informado.");
      const { folder } = await resolveUnitFolder(supabase, unitId);
      if (!folder) throw new DriveApiError(404, "Esta unidade ainda não tem uma pasta associada no Google Drive.");
      const file = await validateFile(fileId, folder.id);
      const nativeDocument = file.mimeType.startsWith("application/vnd.google-apps.");
      const response = nativeDocument
        ? await driveFetch(`/files/${encodeURIComponent(fileId)}/export`, { mimeType: "application/pdf" })
        : await driveFetch(`/files/${encodeURIComponent(fileId)}`, { alt: "media", supportsAllDrives: "true" });
      const filename = downloadName(file.name, nativeDocument);
      return new Response(response.body, {
        status: 200,
        headers: {
          ...responseHeaders,
          "Content-Type": nativeDocument ? "application/pdf" : file.mimeType,
          "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
          ...(response.headers.get("Content-Length") ? { "Content-Length": response.headers.get("Content-Length")! } : {}),
          "Cache-Control": "private, no-store",
        },
      });
    }

    const { email: adminEmail, error: adminError } = await verifyAdminToken(auth);
    if (adminError || !adminEmail) return json({ error: adminError ?? "Acesso restrito a administradores." }, 403);

    if (action === "diagnose") {
      const root = await getDriveItem(ROOT_FOLDER_ID);
      const folders = await rootFolders(true);
      return json({ ok: true, rootName: root.name, folderCount: folders.length, checkedAt: new Date().toISOString() });
    }
    if (action === "list-folders") return json(await listFolderAssociations(supabase, body.refresh === true));
    if (action === "save-mapping") return json(await saveMapping(supabase, adminEmail, body));
    if (action === "delete-mapping") return json(await removeMapping(supabase, body));
    return json({ error: "Ação inválida." }, 400);
  } catch (error) {
    const status = error instanceof DriveApiError ? error.status : 500;
    if (status >= 500) console.error("google-drive-documents:", error);
    const message = error instanceof Error ? error.message : "Erro ao acessar o Google Drive.";
    return json({ error: message }, status);
  }
});
