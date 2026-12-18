"use client";
import { getServicesAPI } from "@/api/serviceControllers";
import EmptyStateCard from "@/components/widgets/EmptyStateCard";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Typography,
} from "@mui/material";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { stripHtml, isCustomerLoggedIn, normalizePoojaText } from "@/utils/helpers";

export default function UpcomingFestivals() {
  const router = useRouter();
  const [festivalsData, setFestivalsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
        const rawItems =
          response?.data?.data && Array.isArray(response.data.data)
            ? response.data.data
            : response?.data && Array.isArray(response.data)
            ? response.data
            : response?.data?.data?.data && Array.isArray(response.data.data.data)
            ? response.data.data.data
            : [];

        if (rawItems.length > 0) {
          const apiFestivals = rawItems
            .slice(0, 2)
            .map((item: any) => {
              const startDate = item.festivalStartDate
                ? new Date(item.festivalStartDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })
                : "";
              const endDate = item.festivalEndDate
                ? new Date(item.festivalEndDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })
                : "";
              const dateString =
                startDate && endDate
                  ? `${startDate} - ${endDate}`
                  : startDate || "Upcoming";

              if (typeof window !== "undefined" && item.id) {
                if (item.slug) {
                  const s = String(item.slug).toLowerCase();
                  localStorage.setItem(`slug_to_id_${s}`, String(item.id));
                  sessionStorage.setItem(`slug_to_id_${s}`, String(item.id));
                }
              }

              return {
                id: item.id,
                slug: item.slug,
                title: normalizePoojaText(item.name || ""),
                date: dateString,
                description: normalizePoojaText(item.description || ""),
                image:
                  item.iconDownloadurl ||
                  item.iconUrl ||
                  "/images/home/navratri.webp",
              };
            });
          setFestivalsData(apiFestivals);
        } else {
          setFestivalsData([]);
        }
      } catch (error) {
        console.error("Failed to fetch upcoming festivals:", error);
        setFestivalsData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFestivals();
  }, []);

  return (
    <Box
      id="upcoming-festivals"
      sx={{ position: "relative", py: { xs: 5, md: 9 }, bgcolor: "#fff", overflow: "hidden", scrollMarginTop: "90px" }}
    >
      {/* Left Chakra Decoration */}
      <Box
        sx={{
          position: "absolute",
          left: 0,
          top: "55%",
          transform: "translateY(-50%)",
          width: "559px",
          height: "559px",
          backgroundImage: "url(/images/home/chakra.webp)",
          backgroundSize: "contain",
          backgroundRepeat: "no-repeat",
          zIndex: 0,
          display: { xs: "none", md: "block" },
        }}
      />

      {/* Right Chakra Decoration */}
      <Box
        sx={{
          position: "absolute",
          right: 0,
          top: "55%",
          transform: "translateY(-50%)",
          width: "559px",
          height: "559px",
          backgroundImage: "url(/images/home/chakraright.webp)",
          backgroundSize: "contain",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right center",
          zIndex: 0,
          display: { xs: "none", md: "block" },
        }}
      />

      <Container maxWidth="xl" sx={{ position: "relative", zIndex: 1 }}>
        {/* Header Section */}
        <Box sx={{ textAlign: "center", mb: { xs: 4, md: 6 } }}>
          <Typography
            variant="h2"
            component="h2"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: { xs: "28px", sm: "36px", md: "44px" },
              lineHeight: 1.25,
              color: "#1A1A1A",
              mb: 1.5,
            }}
          >
            Upcoming Festivals and Offers
          </Typography>
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <Image
              src="/images/home/poojaPackages/dhanush.svg"
              alt="Decorative Arch"
              width={750}
              height={47}
              loading="lazy"
              style={{
                width: "100%",
                maxWidth: "750px",
                height: "auto",
                objectFit: "contain",
              }}
            />
          </Box>
        </Box>

        {/* Cards Section */}
        {loading ? (
          <Box sx={{ display: "flex", gap: 3, justifyContent: "center" }}>
            <Box sx={{ bgcolor: "#FBF7F0", borderRadius: "20px", height: "260px", flex: 1, maxWidth: "550px", border: "1px solid #E5E7EB" }} />
            <Box sx={{ bgcolor: "#FBF7F0", borderRadius: "20px", height: "260px", flex: 1, maxWidth: "550px", border: "1px solid #E5E7EB", display: { xs: "none", md: "block" } }} />
          </Box>
        ) : festivalsData.length === 0 ? (
          <EmptyStateCard
            icon={<EventAvailableOutlinedIcon sx={{ fontSize: 32 }} />}
            title="No Upcoming Festivals Currently"
            description="Currently, there are no upcoming festival packages listed. Explore our regular pooja packages or check back soon!"
            actionText="Explore All Pooja's"
            actionHref="/services"
          />
        ) : (
          <Box
            sx={{
              maxWidth: "1158px",
              margin: "0 auto",
              display: "flex",
              gap: { xs: "20px", md: "42px" },
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {festivalsData.map((fest) => (
              <Box
                key={fest.id}
                onClick={() => {
                  if (typeof window !== "undefined") {
                    sessionStorage.setItem("home_restore_section", "upcoming-festivals");
                  }
                  const isCustomer = isCustomerLoggedIn();
                  const targetSlug = fest.slug || fest.id;
                  if (fest.id && typeof window !== "undefined") {
                    const lower = String(targetSlug).toLowerCase();
                    localStorage.setItem(`slug_to_id_${lower}`, String(fest.id));
                    sessionStorage.setItem(`slug_to_id_${lower}`, String(fest.id));
                    localStorage.setItem("last_service_id", String(fest.id));
                    sessionStorage.setItem("last_service_id", String(fest.id));
                  }
                  const targetUrl = isCustomer ? `/customer/services/${targetSlug}` : `/services/${targetSlug}`;
                  router.push(targetUrl);
                }}
                sx={{
                  cursor: "pointer",
                  width: { xs: "100%", md: "calc(50% - 21px)" },
                  maxWidth: "558px",
                  height: { xs: "auto", sm: "322px" },
                  minHeight: { xs: "260px", sm: "322px" },
                  borderRadius: { xs: "24px", md: "42px" },
                  backgroundImage: `url(${fest.image})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  border: "1.35px solid rgba(20,20,20,0.15)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  padding: { xs: "30px 20px 24px", md: "48px 26px 36px 26px" },
                  boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
                  position: "relative",
                  overflow: "hidden",
                  transition: "transform 0.25s ease, box-shadow 0.25s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "0 16px 36px rgba(0,0,0,0.12)",
                  },
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background:
                      "linear-gradient(90deg, #261500 0%, rgba(38,21,0,0.6) 55%, transparent 100%)",
                    zIndex: 1,
                    borderRadius: { xs: "24px", md: "42px" },
                  },
                }}
              >
                <Box sx={{ position: "relative", zIndex: 2 }}>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: { xs: "22px", sm: "26px", md: "28px", lg: "32px" },
                      lineHeight: "130.6%",
                      color: "#fff",
                      mb: "6px",
                    }}
                  >
                    {fest.title}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 500,
                      fontSize: { xs: "14px", sm: "16px", md: "17px", lg: "19px" },
                      lineHeight: "130.6%",
                      color: "rgba(255,255,255,0.85)",
                      mb: "15px",
                    }}
                  >
                    {fest.date}
                  </Typography>
                  <Box
                    component="img"
                    src="/images/home/cardline.webp"
                    alt="divider line"
                    sx={{ display: "block", width: "139px", height: "12px" }}
                  />
                </Box>

                <Box
                  sx={{
                    position: "relative",
                    zIndex: 2,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 400,
                      fontSize: { xs: "13.5px", sm: "14.5px", md: "15.5px", lg: "18px" },
                      lineHeight: "140%",
                      color: "rgba(255,255,255,0.9)",
                      mb: "16px",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {stripHtml(fest.description)}
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (typeof window !== "undefined") {
                        sessionStorage.setItem("home_restore_section", "upcoming-festivals");
                      }
                      const isCustomer = isCustomerLoggedIn();
                      const targetSlug = fest.slug || fest.id;
                      if (fest.id && typeof window !== "undefined") {
                        const lower = String(targetSlug).toLowerCase();
                        localStorage.setItem(`slug_to_id_${lower}`, String(fest.id));
                        sessionStorage.setItem(`slug_to_id_${lower}`, String(fest.id));
                        localStorage.setItem("last_service_id", String(fest.id));
                        sessionStorage.setItem("last_service_id", String(fest.id));
                      }
                      const targetUrl = isCustomer ? `/customer/services/${targetSlug}` : `/services/${targetSlug}`;
                      router.push(targetUrl);
                    }}
                    sx={{
                      background: COLORS.PRIMARY,
                      color: "#FFFFFF",
                      width: "117.82px",
                      height: "34px",
                      borderRadius: "41.71px",
                      textTransform: "none",
                      fontWeight: 400,
                      fontSize: "14px",
                      letterSpacing: "-0.01em",
                      padding: "8px 26.91px",
                      transition: "all 0.3s ease",
                      boxShadow: "none",
                      "&:hover": {
                        background: COLORS.PRIMARY_DARK,
                        boxShadow: "none",
                      },
                    }}
                  >
                    Book Now
                  </Button>
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Container>
    </Box>
  );
}
