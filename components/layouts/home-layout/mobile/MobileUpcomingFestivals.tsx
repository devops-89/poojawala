"use client";

import { getServicesAPI } from "@/api/serviceControllers";
import EmptyStateCard from "@/components/widgets/EmptyStateCard";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import {
  isCustomerLoggedIn,
  normalizePoojaText,
  stripHtml,
} from "@/utils/helpers";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import { Box, Button, Skeleton, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import MobileSectionHeader from "./MobileSectionHeader";

interface FestivalItem {
  id: string | number;
  slug?: string;
  title: string;
  date: string;
  description: string;
  image: string;
}

const formatFestivalDate = (startRaw?: string, endRaw?: string): string => {
  const formatPart = (raw?: string) =>
    raw
      ? new Date(raw).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })
      : "";
  const start = formatPart(startRaw);
  const end = formatPart(endRaw);
  if (start && end) return `${start} - ${end}`;
  return start || "Upcoming";
};

const extractFestivalList = (response: any): any[] => {
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data?.data)) return response.data.data.data;
  return [];
};

const MobileUpcomingFestivals = () => {
  const router = useRouter();
  const [festivals, setFestivals] = useState<FestivalItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchFestivals = async () => {
      try {
        const response = await getServicesAPI(
          1,
          2,
          "",
          undefined,
          undefined,
          undefined,
          true,
          true,
        );
        if (!isMounted) return;

        const mapped = extractFestivalList(response)
          .slice(0, 2)
          .map((item: any) => {
            if (typeof window !== "undefined" && item.id && item.slug) {
              const lower = String(item.slug).toLowerCase();
              localStorage.setItem(`slug_to_id_${lower}`, String(item.id));
              sessionStorage.setItem(`slug_to_id_${lower}`, String(item.id));
            }
            return {
              id: item.id,
              slug: item.slug,
              title: normalizePoojaText(item.name || ""),
              date: formatFestivalDate(
                item.festivalStartDate,
                item.festivalEndDate,
              ),
              description: normalizePoojaText(
                stripHtml(item.description || ""),
              ),
              image:
                item.iconDownloadurl ||
                item.iconUrl ||
                "/images/home/navratri.webp",
            };
          });

        setFestivals(mapped);
      } catch (error) {
        console.error("Failed to fetch mobile upcoming festivals:", error);
        if (isMounted) setFestivals([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchFestivals();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleOpenFestival = (fest: FestivalItem) => {
    const targetSlug = fest.slug || fest.id;
    if (typeof window !== "undefined") {
      sessionStorage.setItem("home_restore_section", "upcoming-festivals");
      if (fest.id) {
        const lower = String(targetSlug).toLowerCase();
        localStorage.setItem(`slug_to_id_${lower}`, String(fest.id));
        sessionStorage.setItem(`slug_to_id_${lower}`, String(fest.id));
        localStorage.setItem("last_service_id", String(fest.id));
        sessionStorage.setItem("last_service_id", String(fest.id));
      }
    }
    const targetUrl = isCustomerLoggedIn()
      ? `/customer/services/${targetSlug}`
      : `/services/${targetSlug}`;
    router.push(targetUrl);
  };

  return (
    <Box component="section" id="upcoming-festivals" sx={{ px: 2, pt: 4 }}>
      <MobileSectionHeader
        eyebrow="FESTIVAL SPECIALS"
        title="Upcoming Festivals & Offers"
      />

      {loading ? (
        <Skeleton
          variant="rounded"
          height={210}
          sx={{ borderRadius: "20px" }}
        />
      ) : festivals.length === 0 ? (
        <EmptyStateCard
          icon={<EventAvailableOutlinedIcon sx={{ fontSize: 32 }} />}
          title="No Upcoming Festivals Currently"
          description="Explore our regular pooja packages or check back soon!"
          actionText="Explore All Pooja's"
          actionHref="/services"
        />
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {festivals.map((fest) => (
            <Box
              key={fest.id}
              onClick={() => handleOpenFestival(fest)}
              sx={{
                position: "relative",
                borderRadius: "20px",
                minHeight: "205px",
                overflow: "hidden",
                cursor: "pointer",
                backgroundImage: `url(${fest.image})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                p: 2.25,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(90deg, rgba(38,21,0,0.92) 0%, rgba(38,21,0,0.68) 65%, rgba(38,21,0,0.28) 100%)",
                  zIndex: 1,
                },
              }}
            >
              <Box sx={{ position: "relative", zIndex: 2 }}>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "12px",
                    fontWeight: 600,
                    fontStyle: "italic",
                    color: "#FFB300",
                    mb: 0.35,
                  }}
                >
                  {fest.date}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 800,
                    fontSize: "20px",
                    color: COLORS.WHITE,
                    lineHeight: 1.25,
                  }}
                >
                  {fest.title}
                </Typography>
              </Box>

              <Box sx={{ position: "relative", zIndex: 2, mt: 1.5 }}>
                {fest.description && (
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: "13px",
                      color: "rgba(255,255,255,0.88)",
                      lineHeight: 1.45,
                      mb: 1.5,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {fest.description}
                  </Typography>
                )}

                <Button
                  variant="contained"
                  disableElevation
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenFestival(fest);
                  }}
                  sx={{
                    bgcolor: COLORS.PRIMARY,
                    color: COLORS.WHITE,
                    borderRadius: "24px",
                    px: 2.5,
                    py: 0.75,
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 700,
                    fontSize: "13px",
                    textTransform: "none",
                    "&:hover": { bgcolor: COLORS.PRIMARY_HOVER },
                  }}
                >
                  Book Now
                </Button>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default React.memo(MobileUpcomingFestivals);
