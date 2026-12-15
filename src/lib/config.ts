export const config = {
  centaurBaseUrl: process.env.CENTAUR_BASE_URL || "https://api.centaur.io",
  centaurApiKey: process.env.CENTAUR_API_KEY ?? "",
} as const;

export function requireCentaurKey(): string {
  if (!config.centaurApiKey) {
    throw new Error("CENTAUR_API_KEY is not set");
  }
  return config.centaurApiKey;
}
