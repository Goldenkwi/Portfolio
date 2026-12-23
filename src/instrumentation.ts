export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production" || !process.env.DATABASE_URL || !process.env.UPLOAD_DIR) return;
  const { retryMediaCleanup } = await import("./features/content/mutations");
  const retry = () => void retryMediaCleanup().catch(error => console.error("Media cleanup retry failed:", error));
  setInterval(retry, 60_000).unref();
}
