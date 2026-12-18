/**
 * Central map tile provider configuration.
 * Keep OSM defaults compliant with OpenStreetMap Tile Usage Policy,
 * or swap via env vars (MapTiler, Stadia, self-hosted, etc.) without touching map components.
 */
export const MAP_TILE_CONFIG = {
  url:
    process.env.NEXT_PUBLIC_MAP_TILE_URL ||
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution:
    process.env.NEXT_PUBLIC_MAP_ATTRIBUTION ||
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  referrerPolicy: "strict-origin-when-cross-origin" as const,
  maxZoom: 19,
};
