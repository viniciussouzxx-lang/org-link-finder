export const DRIVE_FOLDER_MIME = "application/vnd.google-apps.folder";
export const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.readonly";
const DRIVE_API = "https://www.googleapis.com/drive/v3";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

export type DriveUnit = {
  id: string;
  cidade: string;
  estado: string;
  codigo: string;
};

export type DriveApiItem = {
  id: string;
  name: string;
  mimeType: string;
  parents?: string[];
  size?: string;
  modifiedTime?: string;
};

export class DriveApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "DriveApiError";
    this.status = status;
  }
}

export function normalizeDriveName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function matchFolderToUnits(folderName: string, units: DriveUnit[]) {
  const folderKey = normalizeDriveName(folderName);
  const ranked = units.flatMap((unit) => {
    const cidade = normalizeDriveName(unit.cidade);
    const estado = normalizeDriveName(unit.estado);
    const codigo = normalizeDriveName(unit.codigo);
    const exactKeys = new Set([
      `${cidade} ${estado}`,
      `${cidade} ${codigo}`,
      `${codigo} ${cidade}`,
      `${cidade} ${estado} ${codigo}`,
      `${codigo} ${cidade} ${estado}`,
      codigo,
    ]);

    if (exactKeys.has(folderKey)) return [{ unit, rank: 3 }];
    if (folderKey === cidade) return [{ unit, rank: 2 }];
    return [];
  });

  const bestRank = ranked.reduce((best, match) => Math.max(best, match.rank), 0);
  return ranked.filter((match) => match.rank === bestRank).map((match) => match.unit);
}

export function classifyDriveDocument(...values: Array<string | undefined>): string {
  const text = normalizeDriveName(values.filter(Boolean).join(" "));
  if (/\bmapa(?:s)? de risco\b/.test(text)) return "mapa_risco";
  if (/\bavcb\b|\bauto de vistoria\b|\bbombeiros?\b/.test(text)) return "avcb";
  if (/\bclcb\b|\bcertificado de licenca do corpo de bombeiros\b/.test(text)) return "clcb";
  if (/\bcontratos?\b|\baditivos?\b|\blocacao\b/.test(text)) return "contrato";
  if (/\balvaras?\b|\blicencas? municipais?\b/.test(text)) return "alvara";
  if (/\bplantas?\b|\bplanta baixa\b/.test(text)) return "planta";
  if (/\biptu\b/.test(text)) return "iptu";
  if (/\bcnpj\b|\bcadastro nacional da pessoa juridica\b/.test(text)) return "cnpj";
  return "outros";
}

function base64Url(value: string | Uint8Array): string {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

type ServiceAccount = { client_email: string; private_key: string };
let cachedToken: { value: string; expiresAt: number } | null = null;

async function createServiceAccountJwt(account: ServiceAccount): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64Url(JSON.stringify({
    iss: account.client_email,
    scope: DRIVE_SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  }));
  const unsigned = `${header}.${payload}`;
  const pem = account.private_key
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s/g, "");
  const binary = atob(pem);
  const keyBytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const key = await crypto.subtle.importKey(
    "pkcs8",
    keyBytes,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsigned),
  );
  return `${unsigned}.${base64Url(new Uint8Array(signature))}`;
}

export async function getDriveAccessToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh && cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.value;
  }

  const raw = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_JSON");
  if (!raw) throw new DriveApiError(500, "As credenciais do Google Drive não estão configuradas.");

  let account: ServiceAccount;
  try {
    account = JSON.parse(raw);
  } catch {
    throw new DriveApiError(500, "As credenciais da conta de serviço são inválidas.");
  }
  if (!account.client_email || !account.private_key) {
    throw new DriveApiError(500, "As credenciais da conta de serviço estão incompletas.");
  }

  const assertion = await createServiceAccountJwt(account);
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error(`Falha na autenticação Google [${response.status}]: ${body}`);
    throw new DriveApiError(401, "Não foi possível autenticar a conta de serviço do Google Drive.");
  }
  const data = await response.json();
  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + Number(data.expires_in ?? 3600) * 1000,
  };
  return cachedToken.value;
}

function driveMessage(status: number): string {
  if (status === 401) return "A autorização do Google Drive expirou. Tente novamente.";
  if (status === 403) return "A conta de serviço não tem permissão para acessar esta pasta ou arquivo. Compartilhe o item com ela como leitor.";
  if (status === 404) return "A pasta ou o arquivo não foi encontrado no Google Drive.";
  if (status === 429) return "O Google Drive atingiu o limite temporário de solicitações. Aguarde um pouco e tente novamente.";
  return "O Google Drive não conseguiu concluir a solicitação. Tente novamente.";
}

export async function driveFetch(path: string, params: Record<string, string> = {}): Promise<Response> {
  const makeRequest = async (forceRefresh = false) => {
    const token = await getDriveAccessToken(forceRefresh);
    const query = new URLSearchParams(params);
    return await fetch(`${DRIVE_API}${path}${query.size ? `?${query}` : ""}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  };

  let response = await makeRequest();
  if (response.status === 401) response = await makeRequest(true);
  if (!response.ok) {
    const body = await response.text();
    console.error(`Google Drive [${response.status}]: ${body}`);
    throw new DriveApiError(response.status, driveMessage(response.status));
  }
  return response;
}

export async function getDriveItem(fileId: string, fields = "id,name,mimeType,parents,size,modifiedTime") {
  const response = await driveFetch(`/files/${encodeURIComponent(fileId)}`, {
    fields,
    supportsAllDrives: "true",
  });
  return await response.json() as DriveApiItem;
}

export async function listDriveChildren(
  folderId: string,
  options: { pageSize?: number; pageToken?: string; search?: string } = {},
) {
  const escapedSearch = options.search?.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
  const query = [
    `'${folderId.replace(/'/g, "\\'")}' in parents`,
    "trashed = false",
    escapedSearch ? `name contains '${escapedSearch}'` : "",
  ].filter(Boolean).join(" and ");
  const params: Record<string, string> = {
    q: query,
    fields: "nextPageToken,files(id,name,mimeType,parents,size,modifiedTime)",
    orderBy: "name",
    pageSize: String(Math.min(100, Math.max(1, options.pageSize ?? 25))),
    supportsAllDrives: "true",
    includeItemsFromAllDrives: "true",
    corpora: "allDrives",
  };
  if (options.pageToken) params.pageToken = options.pageToken;
  const response = await driveFetch("/files", params);
  return await response.json() as { files: DriveApiItem[]; nextPageToken?: string };
}

export async function listAllRootFolders(rootFolderId: string): Promise<DriveApiItem[]> {
  const folders: DriveApiItem[] = [];
  let pageToken: string | undefined;
  do {
    const params: Record<string, string> = {
      q: `'${rootFolderId.replace(/'/g, "\\'")}' in parents and mimeType = '${DRIVE_FOLDER_MIME}' and trashed = false`,
      fields: "nextPageToken,files(id,name,mimeType,parents,modifiedTime)",
      orderBy: "name",
      pageSize: "100",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
      corpora: "allDrives",
    };
    if (pageToken) params.pageToken = pageToken;
    const response = await driveFetch("/files", params);
    const data = await response.json() as { files: DriveApiItem[]; nextPageToken?: string };
    folders.push(...(data.files ?? []));
    pageToken = data.nextPageToken;
  } while (pageToken);
  return folders;
}
