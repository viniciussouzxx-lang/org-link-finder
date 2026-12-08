import { fetchWithAuth } from "@/lib/authFetch";

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/google-drive-documents`;

export type DriveItem = {
  id: string;
  name: string;
  mimeType: string;
  kind: "folder" | "file";
  size: number;
  modifiedTime: string;
  category: string;
};

export type DriveBreadcrumb = { id: string; name: string };

export type DriveListResponse = {
  items: DriveItem[];
  nextPageToken: string | null;
  currentFolder: { id: string; name: string } | null;
  rootFolder: { id: string; name: string } | null;
  breadcrumbs: DriveBreadcrumb[];
  cachedAt: string;
};

export type DriveFolderAssociation = {
  id: string;
  name: string;
  unitId: string | null;
  matchType: "manual" | "automatic" | "ambiguous" | "unmatched";
  matchedUnitIds: string[];
};

export async function callDriveDocuments<T>(body: Record<string, unknown>): Promise<T> {
  const response = await fetchWithAuth(FN_URL, { method: "POST", body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error || "Não foi possível acessar os documentos do Google Drive.");
  return data as T;
}

export async function downloadDriveDocument(fileId: string, unitId: string, fallbackName: string) {
  const response = await fetchWithAuth(FN_URL, {
    method: "POST",
    body: JSON.stringify({ action: "download", fileId, unitId }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data?.error || "Não foi possível baixar o documento do Google Drive.");
  }
  const blob = await response.blob();
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const encodedName = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  const filename = encodedName ? decodeURIComponent(encodedName) : fallbackName;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return { size: blob.size, filename };
}
