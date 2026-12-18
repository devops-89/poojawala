"use client";

import { getTemplesAPI } from "@/api/templeControllers";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import { normalizePoojaText } from "@/utils/helpers";
import { TempleItem } from "@/utils/types";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { Box, Skeleton, Typography } from "@mui/material";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import MobileSectionHeader from "./MobileSectionHeader";

const FALLBACK_TEMPLE_IMAGE = "/images/home/poojaPackages/satyanarayan.webp";

const extractTemples = (res: any): TempleItem[] => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.temples)) return res.data.temples;
  if (Array.isArray(res?.temples)) return res.temples;
  return [];
};

const MobileTemplesSection = () => {
  const router = useRouter();
  const [temples, setTemples] = useState<TempleItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchTemples = async () => {
      try {
        setLoading(true);
        const res = await getTemplesAPI(1, 6, "", true);
        if (!isMounted) return;
        setTemples(extractTemples(res).filter((t: any) => t.isActive !== false));
      } catch (error) {
        console.error("Failed to fetch mobile temples:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchTemples();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleViewAll = useCallback(() => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("home_restore_section", "temples-section");
    }
    router.push("/temples");
  }, [router]);

  const handleTempleClick = (temple: TempleItem) => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("home_restore_section", "temples-section");
    }
    router.push(`/temples/${temple.slug || temple.id}`);
  };

  if (!loading && temples.length === 0) {
    return null;
  }

  return (
    <Box component="section" id="temples-section" sx={{ px: 2, pt: 4 }}>
      <MobileSectionHeader
        eyebrow="SACRED SHRINES"
        title="Sacred Temples & Dhams"
        actionLabel="View all"
        onAction={handleViewAll}
      />

      {loading ? (
        <Box sx={{ display: "flex", gap: 1.5, overflow: "hidden" }}>
          {[1, 2].map((item) => (
            <Skeleton
              key={item}
              variant="rounded"
              width={235}
              height={220}
              sx={{ flexShrink: 0, borderRadius: "20px" }}
            />
          ))}
        </Box>
      ) : (
        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            overflowX: "auto",
            pb: 1,
            scrollSnapType: "x mandatory",
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
          }}
        >
          {temples.map((temple) => {
            const imageUrl =
              temple.downloadUrl || temple.imageUrl || FALLBACK_TEMPLE_IMAGE;
            const locationText = [temple.city, temple.state]
              .filter(Boolean)
              .join(", ");

            return (
              <Box
                key={temple.id}
                onClick={() => handleTempleClick(temple)}
                sx={{
                  flexShrink: 0,
                  width: "235px",
                  height: "220px",
                  scrollSnapAlign: "start",
                  position: "relative",
                  borderRadius: "20px",
                  overflow: "hidden",
                  cursor: "pointer",
                  boxShadow: "0 6px 18px rgba(0, 0, 0, 0.08)",
                }}
              >
                <Image
                  src={imageUrl}
                  alt={temple.name || "Temple"}
                  fill
                  unoptimized={
                    typeof imageUrl === "string" && imageUrl.startsWith("http")
                  }
                  sizes="235px"
                  style={{ objectFit: "cover" }}
                  loading="lazy"
                />
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.88) 100%)",
                  }}
                />

                {locationText && (
                  <Box
                    sx={{
                      position: "absolute",
                      top: 12,
                      left: 12,
                      right: 12,
                      zIndex: 2,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.4,
                      width: "fit-content",
                      maxWidth: "calc(100% - 24px)",
                      bgcolor: "rgba(0, 0, 0, 0.55)",
                      backdropFilter: "blur(6px)",
                      color: COLORS.WHITE,
                      px: 1.1,
                      py: 0.4,
                      borderRadius: "10px",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                    }}
                  >
                    <LocationOnIcon
                      sx={{ fontSize: 13, color: COLORS.PRIMARY_LIGHT, flexShrink: 0 }}
                    />
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "11px",
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {locationText}
                    </Typography>
                  </Box>
                )}

                <Box
                  sx={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    p: 1.75,
                    zIndex: 2,
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: "16px",
                      color: COLORS.WHITE,
                      lineHeight: 1.25,
                      mb: 0.4,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {normalizePoojaText(temple.name)}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      color: COLORS.PRIMARY_LIGHT,
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "12px",
                        fontWeight: 700,
                      }}
                    >
                      Explore Temple
                    </Typography>
                    <ArrowForwardIcon sx={{ fontSize: 13 }} />
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default React.memo(MobileTemplesSection);
