export const ADMIN_EMAILS: string[] = [
  "vinicius.soares@grupoavp.com.br",
  "acadped.assessoria@grupoavp.com.br",
  "assessoria.acadped@grupoavp.com.br",
  "janaynarocha@grupoavp.com.br",
  "nivearocha@grupoavp.com.br",
];

export const ADMIN_NAMES: Record<string, string> = {
  "vinicius.soares@grupoavp.com.br": "Vinicius Souza",
  "acadped.assessoria@grupoavp.com.br": "Vinicius Souza",
  "assessoria.acadped@grupoavp.com.br": "Ana Beatriz",
  "janaynarocha@grupoavp.com.br": "Janayna Rocha",
  "nivearocha@grupoavp.com.br": "Nivea Rocha",
};

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return ADMIN_EMAILS.some((adm) => adm.toLowerCase() === clean);
}