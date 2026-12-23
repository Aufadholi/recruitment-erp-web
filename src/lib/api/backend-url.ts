export function getBackendUrl(): string {
  const url = process.env.BACKEND_URL?.trim();
  if (!url) {
    throw new Error("Environment variable BACKEND_URL belum diset.");
  }
  return url.replace(/\/+$/, "");
}
