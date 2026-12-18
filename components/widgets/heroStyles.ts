/**
 * Shared sizing and layout tokens for interior listing page hero banners
 * (Services, Blogs, Temples, Astrologers, Purohits) so all desktop banners
 * render with consistent proportions above the fold.
 */
export const LISTING_HERO_CONTAINER_SX = {
  width: "100%",
  height: { xs: "auto", md: "calc(100vh - 80px)" },
  minHeight: { xs: "380px", sm: "460px", md: "500px" },
  maxHeight: { md: "680px" },
  backgroundSize: "cover",
  backgroundPosition: { xs: "top right", md: "center" },
  backgroundRepeat: "no-repeat",
  display: "flex",
  flexDirection: "column",
  pt: { xs: 3.5, sm: 4, md: 4 },
  pb: { xs: 4, sm: 5, md: 6 },
  mb: { xs: 4, md: 6 },
} as const;
