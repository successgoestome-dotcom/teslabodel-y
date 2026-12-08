import "server-only";

/**
 * Server-only орчны хувьсагчид. `server-only` импортын ачаар энэ файлыг
 * client компонентоос импортлох гэвэл build алдаа өгнө — түлхүүр browser руу алдагдахгүй.
 */
export function getFirecrawlApiKey(): string {
  const key = process.env.FIRECRAWL_API_KEY;
  if (!key) {
    throw new Error("FIRECRAWL_API_KEY тохируулаагүй байна (.env.local-г шалгана уу).");
  }
  return key;
}
