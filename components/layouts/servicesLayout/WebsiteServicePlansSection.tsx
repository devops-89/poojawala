"use client";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CheckIcon from "@mui/icons-material/Check";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { Box, Button, Checkbox, Chip, Grid, Paper, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { normalizePoojaText } from "@/utils/helpers";
import OfflineServiceLocationModal from "./OfflineServiceLocationModal";

interface WebsiteServicePlansSectionProps {
  service: any;
}

export default function WebsiteServicePlansSection({
  service,
}: WebsiteServicePlansSectionProps) {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<string>("standard");
  const [selectedFeatureIds, setSelectedFeatureIds] = useState<number[]>([]);
  const [locationModalOpen, setLocationModalOpen] = useState<boolean>(false);
  const [bookingPlanName, setBookingPlanName] = useState<string>("standard");

  const isOnlineService = Boolean(service?.isOnline);
  const plans = service?.plans || {};
  const basicPlan = plans?.basic || null;
  const standardPlan =
    !isOnlineService && plans?.standard && Number(plans?.standard?.price || 0) > 0
      ? plans.standard
      : null;
  const isSinglePlan = isOnlineService || !standardPlan;

  // Format camelCase key to Title Case (e.g. "kalashSthapana" -> "Kalash Sthapana")
  const formatKeyName = (key: string) => {
    if (!key) return "";
    const formatMap: Record<string, string> = {
      kalashSthapana: "Kalash Sthapana",
      durgaSaptashatiPath: "Durga Saptashati Path",
      decorativeKalash: "Decorative Kalash",
      specialNaivedyam: "Special Naivedyam",
      additionalMantraChanting: "Additional Mantra Chanting",
      fruits: "Fruits",
      flowers: "Flowers",
      prasad: "Prasad",
      havan: "Havan",
      aarti: "Aarti",
      durgaPuja: "Durga Pooja",
      abhishekam: "Abhishekam",
      pujaSamagri: "Pooja Samagri",
      durationMinutes: "Duration",
      numberOfPurohits: "Number of Purohits",
    };
    if (formatMap[key]) return formatMap[key];
    if (key.includes(" ")) return key;
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  // Helper to extract dynamic features directly from plan object keys or plan.features
  const getDynamicPlanFeatures = (plan: any, planKey?: string) => {
    if (!plan || typeof plan !== "object") return [];

    const rawFeatures =
      plan.features ||
      (planKey && service?.serviceFeatures
        ? service.serviceFeatures.filter(
            (sf: any) => sf.plan === planKey.toUpperCase(),
          )
        : null);

    if (Array.isArray(rawFeatures)) {
      return rawFeatures
        .filter(
          (f: any) =>
            f &&
            f.isActive !== false &&
            f.type !== "PRICE" &&
            !f.key?.toLowerCase().includes("duration") &&
            !f.title?.toLowerCase().includes("duration") &&
            !f.name?.toLowerCase().includes("duration"),
        )
        .map((f: any) => {
          const title = f.title || f.name || f.key || "";
          return normalizePoojaText(formatKeyName(title));
        })
        .filter(Boolean);
    }

    const targetObj =
      plan.features && typeof plan.features === "object"
        ? plan.features
        : plan;

    const result: string[] = [];

    Object.entries(targetObj).forEach(([key, val]) => {
      const lowerKey = key.toLowerCase();
      if (
        lowerKey === "price" ||
        lowerKey === "tokenamount" ||
        lowerKey.includes("payout") ||
        lowerKey === "features" ||
        lowerKey.includes("duration")
      ) {
        return;
      }

      const valStr = String(val).trim();
      if (valStr === "false" || val === false) return;

      const formattedKey = formatKeyName(key);

      if (valStr === "true" || val === true) {
        result.push(normalizePoojaText(formattedKey));
      }
    });

    return result;
  };

  const basicFeatures = getDynamicPlanFeatures(basicPlan, "basic");
  const standardFeatures = getDynamicPlanFeatures(standardPlan, "standard");

  const getPlanPriceAddons = (plan: any, planKey: string) => {
    const rawFeatures =
      plan?.features ||
      (service?.serviceFeatures
        ? service.serviceFeatures.filter(
            (sf: any) => sf.plan === planKey.toUpperCase(),
          )
        : null);
    if (!Array.isArray(rawFeatures)) return [];
    return rawFeatures
      .filter(
        (f: any) =>
          f &&
          f.isActive !== false &&
          f.type === "PRICE" &&
          f.id != null,
      )
      .map((f: any) => ({
        id: Number(f.id),
        title: normalizePoojaText(formatKeyName(f.title || f.name || f.key || "")),
        price: Number(f.value || 0),
      }))
      .filter((f) => f.title && !isNaN(f.id));
  };

  const basicAddons = getPlanPriceAddons(basicPlan, "basic");
  const standardAddons = getPlanPriceAddons(standardPlan, "standard");

  const toggleFeatureId = (
    id: number,
    planKey: string,
    e?: React.MouseEvent | React.ChangeEvent,
  ) => {
    if (e && "stopPropagation" in e) e.stopPropagation();
    setSelectedPlan(planKey);
    setSelectedFeatureIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const basicAddonTotal = basicAddons
    .filter((a) => selectedFeatureIds.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const standardAddonTotal = standardAddons
    .filter((a) => selectedFeatureIds.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);

  const basicTotalPrice = Number(basicPlan?.price || 0) + basicAddonTotal;
  const standardTotalPrice = Number(standardPlan?.price || 0) + standardAddonTotal;

  const renderPlanAddons = (
    addons: { id: number; title: string; price: number }[],
    planKey: string,
  ) => {
    if (addons.length === 0) return null;
    return (
      <Box
        onClick={(e) => e.stopPropagation()}
        sx={{
          mt: 2,
          pt: 1.75,
          borderTop: "1px dashed #EADCCF",
        }}
      >
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontSize: "11.5px",
            fontWeight: 700,
            color: "#8C7A6B",
            textTransform: "uppercase",
            letterSpacing: "0.7px",
            mb: 1,
          }}
        >
          Optional Add-ons
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
          {addons.map((addon) => {
            const isChecked = selectedFeatureIds.includes(addon.id);
            return (
              <Box
                key={addon.id}
                onClick={(e) => toggleFeatureId(addon.id, planKey, e)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                  px: 1.25,
                  py: 0.75,
                  borderRadius: "10px",
                  border: isChecked
                    ? `1px solid ${COLORS.PRIMARY}`
                    : "1px solid #EFE4D8",
                  bgcolor: isChecked ? "#FFF8F2" : "#FDFBF8",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    borderColor: COLORS.PRIMARY,
                  },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0 }}>
                  <Checkbox
                    size="small"
                    checked={isChecked}
                    onChange={(e) => toggleFeatureId(addon.id, planKey, e)}
                    onClick={(e) => e.stopPropagation()}
                    sx={{
                      p: 0.25,
                      color: "#C4B1A0",
                      "&.Mui-checked": { color: COLORS.PRIMARY },
                    }}
                  />
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: { xs: "13px", sm: "14px" },
                      fontWeight: isChecked ? 700 : 500,
                      color: "#3D2B22",
                    }}
                  >
                    {addon.title}
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: { xs: "13px", sm: "14px" },
                    fontWeight: 700,
                    color: COLORS.PRIMARY,
                    flexShrink: 0,
                  }}
                >
                  +₹{addon.price.toLocaleString("en-IN")}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    );
  };

  const handleBookPlan = (planName: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBookingPlanName(planName || "standard");
    setLocationModalOpen(true);
  };

  // If no plans exist in API, don't render section
  if (!basicPlan && !standardPlan) return null;

  return (
    <Box id="puja-plans-section" sx={{ py: { xs: 3.5, sm: 5, md: 6 }, borderTop: "1px solid #F3E8DB" }}>
      {isSinglePlan ? (
        /* Single Plan Horizontal Card (Matching Customer Layout for Online / Single-Plan Services) */
        <Box sx={{ maxWidth: "900px", mx: "auto" }}>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "1.2px",
              color: COLORS.PRIMARY,
              textTransform: "uppercase",
              textAlign: { xs: "left", md: "center" },
              mb: 2,
            }}
          >
            CHOOSE YOUR PLAN
          </Typography>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.25, sm: 3.5, md: 4 },
              borderRadius: { xs: "16px", sm: "18px" },
              border: "1px solid #EADCCF",
              bgcolor: "#FFFFFF",
              boxShadow: "0 2px 14px rgba(44, 24, 16, 0.05)",
            }}
          >
            {/* Header with Title and Price */}
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
                gap: 2,
                pb: 2.5,
                borderBottom: "1px solid #F1E5D8",
              }}
            >
              <Box>
                <Typography
                  sx={{
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "1px",
                    color: COLORS.PRIMARY,
                    textTransform: "uppercase",
                    mb: 0.5,
                  }}
                >
                  {isOnlineService ? "Online Pooja Package" : "Pooja Package"}
                </Typography>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 700,
                    color: "#2C1810",
                    fontSize: { xs: "20px", sm: "24px" },
                  }}
                >
                  Package Inclusions & Features
                </Typography>
              </Box>

              <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
                <Typography
                  sx={{
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#8C7A6B",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  Pooja Offering
                </Typography>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 800,
                    color: COLORS.PRIMARY,
                    fontSize: { xs: "28px", sm: "32px" },
                    lineHeight: 1.15,
                    my: 0.3,
                  }}
                >
                  ₹{(Number(basicPlan?.price || service?.minPrice || 0) + basicAddonTotal).toLocaleString("en-IN")}
                </Typography>
              </Box>
            </Box>

            {/* Feature Points Grid */}
            {(basicFeatures.length > 0 || basicAddons.length > 0) && (
              <Box sx={{ pt: 3 }}>
                {basicFeatures.length > 0 && (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 2,
                  }}
                >
                  {basicFeatures.map((feat, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 1.25,
                      }}
                    >
                      <CheckCircleIcon
                        sx={{
                          color: COLORS.PRIMARY,
                          fontSize: 18,
                          flexShrink: 0,
                          mt: 0.2,
                        }}
                      />
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: { xs: "13.5px", sm: "14px" },
                          color: "#3D2B22",
                          fontWeight: 500,
                          lineHeight: 1.5,
                        }}
                      >
                        {feat}
                      </Typography>
                    </Box>
                  ))}
                </Box>
                )}
                {renderPlanAddons(basicAddons, "basic")}
              </Box>
            )}

            {/* Book Now Button */}
            <Box
              sx={{
                mt: 3.5,
                pt: 2.5,
                borderTop: "1px solid #F1E5D8",
                display: "flex",
                justifyContent: { xs: "stretch", sm: "flex-end" },
              }}
            >
              <Button
                variant="contained"
                onClick={(e) => handleBookPlan("basic", e)}
                sx={{
                  bgcolor: COLORS.PRIMARY,
                  color: "#FFFFFF",
                  width: { xs: "100%", sm: "auto" },
                  px: 4.5,
                  py: 1.3,
                  borderRadius: "10px",
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  fontSize: "15px",
                  textTransform: "none",
                  boxShadow: "0 4px 15px rgba(255, 98, 0, 0.25)",
                  transition: "all 0.25s ease",
                  "&:hover": {
                    bgcolor: "#e05600",
                    transform: "translateY(-1px)",
                    boxShadow: "0 6px 20px rgba(255, 98, 0, 0.35)",
                  },
                }}
              >
                {isOnlineService ? "Book Online Pooja Package" : "Book This Package"}
              </Button>
            </Box>
          </Paper>
        </Box>
      ) : (
        /* Two Plans Comparison (For Offline Services with Multiple Plans) */
        <>
          <Box
            sx={{
              textAlign: { xs: "left", md: "center" },
              maxWidth: "620px",
              mx: { md: "auto" },
              mb: { xs: 3, sm: 4.5 },
            }}
          >
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "1.2px",
                color: COLORS.PRIMARY,
                textTransform: "uppercase",
                mb: 1,
              }}
            >
              CHOOSE YOUR PLAN
            </Typography>

            <Typography
              variant="h3"
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                fontSize: { xs: "24px", sm: "32px", md: "38px" },
                color: "#2C1810",
                lineHeight: 1.2,
                mb: 1.25,
              }}
            >
              Pooja Packages
            </Typography>

            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "14px", md: "15.5px" },
                color: "#5C4A40",
                lineHeight: 1.6,
              }}
            >
              Both plans include a verified Vedic Pandit — choose the level of samagri and ceremony detail that suits your pooja completion.
            </Typography>
          </Box>

          <Grid
            container
            spacing={{ xs: 2.5, sm: 3, md: 4 }}
            sx={{ justifyContent: "center", alignItems: "stretch" }}
          >
            {/* Basic Plan Card */}
            {basicPlan && (
              <Grid size={{ xs: 12, md: 6, lg: 5 }}>
                <Paper
                  elevation={0}
                  onClick={() => setSelectedPlan("basic")}
                  sx={{
                    p: { xs: 2.25, sm: 3, md: 3.5, lg: 4.5 },
                    borderRadius: { xs: "18px", sm: "24px" },
                    border:
                      selectedPlan === "basic"
                        ? "2px solid #FF6200"
                        : "1.5px solid #F3E4D8",
                    bgcolor: selectedPlan === "basic" ? "#FFFDF9" : "#FFFFFF",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    position: "relative",
                    cursor: "pointer",
                    boxShadow:
                      selectedPlan === "basic"
                        ? "0 14px 40px rgba(255, 98, 0, 0.14)"
                        : "0 4px 16px rgba(0, 0, 0, 0.02)",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      borderColor: COLORS.PRIMARY,
                      transform: "translateY(-4px)",
                      boxShadow: "0 14px 40px rgba(255, 98, 0, 0.14)",
                    },
                  }}
                >
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 2,
                        flexWrap: "wrap",
                        gap: 1,
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                        <Box
                          sx={{
                            width: 20,
                            height: 20,
                            borderRadius: "50%",
                            border:
                              selectedPlan === "basic"
                                ? `2px solid ${COLORS.PRIMARY}`
                                : "2px solid #D8C7B8",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          {selectedPlan === "basic" && (
                            <Box
                              sx={{
                                width: 9,
                                height: 9,
                                borderRadius: "50%",
                                bgcolor: COLORS.PRIMARY,
                              }}
                            />
                          )}
                        </Box>
                        <Typography
                          sx={{
                            fontFamily: FONTS.OUTFIT,
                            fontWeight: 800,
                            fontSize: { xs: "20px", sm: "24px" },
                            color: "#1A0B05",
                          }}
                        >
                          Basic
                        </Typography>
                      </Box>

                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontWeight: 800,
                          fontSize: { xs: "22px", sm: "28px", md: "30px", lg: "36px" },
                          color: selectedPlan === "basic" ? COLORS.PRIMARY : "#1A0B05",
                          lineHeight: 1.1,
                        }}
                      >
                        ₹{basicTotalPrice.toLocaleString("en-IN")}
                      </Typography>
                    </Box>

                    <Box sx={{ borderTop: "1px solid #F3E8DB", pt: { xs: 2, sm: 2.5 }, mb: { xs: 2.5, sm: 3.5 } }}>
                      <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.35, sm: 1.75 } }}>
                        {basicFeatures.map((feat, idx) => (
                          <Box
                            key={idx}
                            sx={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 1.5,
                            }}
                          >
                            <CheckIcon
                              sx={{
                                fontSize: 18,
                                color: COLORS.PRIMARY,
                                mt: 0.2,
                                flexShrink: 0,
                              }}
                            />
                            <Typography
                              sx={{
                                fontFamily: FONTS.OUTFIT,
                                fontSize: { xs: "13.5px", sm: "14.5px" },
                                color: "#3D2B22",
                                lineHeight: 1.5,
                                fontWeight: 500,
                              }}
                            >
                              {feat}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                      {renderPlanAddons(basicAddons, "basic")}
                    </Box>
                  </Box>

                  <Button
                    variant={selectedPlan === "basic" ? "contained" : "outlined"}
                    onClick={(e) => handleBookPlan("basic", e)}
                    sx={{
                      bgcolor: selectedPlan === "basic" ? COLORS.PRIMARY : "transparent",
                      borderColor: COLORS.PRIMARY,
                      borderWidth: "1.5px",
                      color: selectedPlan === "basic" ? "#FFFFFF" : COLORS.PRIMARY,
                      width: "100%",
                      py: { xs: 1.15, sm: 1.3 },
                      borderRadius: "12px",
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: { xs: "14px", sm: "15px" },
                      textTransform: "none",
                      boxShadow:
                        selectedPlan === "basic"
                          ? "0 6px 20px rgba(255, 98, 0, 0.3)"
                          : "none",
                      transition: "all 0.25s ease",
                      "&:hover": {
                        bgcolor: COLORS.PRIMARY_DARK,
                        borderColor: COLORS.PRIMARY_DARK,
                        borderWidth: "1.5px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    Book Basic Plan
                  </Button>
                </Paper>
              </Grid>
            )}

            {/* Standard Plan Card */}
            {standardPlan && (
              <Grid size={{ xs: 12, md: 6, lg: 5 }}>
                <Paper
                  elevation={0}
                  onClick={() => setSelectedPlan("standard")}
                  sx={{
                    p: { xs: 2.25, sm: 3, md: 3.5, lg: 4.5 },
                    borderRadius: { xs: "18px", sm: "24px" },
                    border:
                      selectedPlan === "standard"
                        ? "2px solid #FF6200"
                        : "1.5px solid #F3E4D8",
                    bgcolor: selectedPlan === "standard" ? "#FFFDF9" : "#FFFFFF",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    position: "relative",
                    cursor: "pointer",
                    boxShadow:
                      selectedPlan === "standard"
                        ? "0 14px 40px rgba(255, 98, 0, 0.16)"
                        : "0 4px 16px rgba(0, 0, 0, 0.02)",
                    overflow: "hidden",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      borderColor: COLORS.PRIMARY,
                      transform: "translateY(-4px)",
                      boxShadow: "0 18px 45px rgba(255, 98, 0, 0.2)",
                    },
                  }}
                >
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 2,
                        flexWrap: "wrap",
                        gap: 1,
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                        <Box
                          sx={{
                            width: 20,
                            height: 20,
                            borderRadius: "50%",
                            border:
                              selectedPlan === "standard"
                                ? `2px solid ${COLORS.PRIMARY}`
                                : "2px solid #D8C7B8",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          {selectedPlan === "standard" && (
                            <Box
                              sx={{
                                width: 9,
                                height: 9,
                                borderRadius: "50%",
                                bgcolor: COLORS.PRIMARY,
                              }}
                            />
                          )}
                        </Box>
                        <Typography
                          sx={{
                            fontFamily: FONTS.OUTFIT,
                            fontWeight: 800,
                            fontSize: { xs: "20px", sm: "24px" },
                            color: "#1A0B05",
                          }}
                        >
                          Standard
                        </Typography>
                        <Chip
                          label="Most Popular"
                          size="small"
                          sx={{
                            bgcolor: COLORS.PRIMARY,
                            color: "white",
                            fontWeight: 700,
                            fontSize: "10px",
                            height: "20px",
                            borderRadius: "10px",
                          }}
                        />
                      </Box>

                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontWeight: 800,
                          fontSize: { xs: "22px", sm: "28px", md: "30px", lg: "36px" },
                          color: selectedPlan === "standard" ? COLORS.PRIMARY : "#1A0B05",
                          lineHeight: 1.1,
                        }}
                      >
                        ₹{standardTotalPrice.toLocaleString("en-IN")}
                      </Typography>
                    </Box>

                    <Box sx={{ borderTop: "1px solid #F3E8DB", pt: { xs: 2, sm: 2.5 }, mb: { xs: 2.5, sm: 3.5 } }}>
                      <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.35, sm: 1.75 } }}>
                        {standardFeatures.map((feat, idx) => (
                          <Box
                            key={idx}
                            sx={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 1.5,
                            }}
                          >
                            <CheckIcon
                              sx={{
                                fontSize: 18,
                                color: COLORS.PRIMARY,
                                mt: 0.2,
                                flexShrink: 0,
                              }}
                            />
                            <Typography
                              sx={{
                                fontFamily: FONTS.OUTFIT,
                                fontSize: { xs: "13.5px", sm: "14.5px" },
                                color: "#3D2B22",
                                lineHeight: 1.5,
                                fontWeight: 500,
                              }}
                            >
                              {feat}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                      {renderPlanAddons(standardAddons, "standard")}
                    </Box>
                  </Box>

                  <Button
                    variant={selectedPlan === "standard" ? "contained" : "outlined"}
                    onClick={(e) => handleBookPlan("standard", e)}
                    sx={{
                      bgcolor:
                        selectedPlan === "standard" ? COLORS.PRIMARY : "transparent",
                      borderColor: COLORS.PRIMARY,
                      borderWidth: "1.5px",
                      color: selectedPlan === "standard" ? "#FFFFFF" : COLORS.PRIMARY,
                      width: "100%",
                      py: { xs: 1.15, sm: 1.3 },
                      borderRadius: "12px",
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: { xs: "14px", sm: "15px" },
                      textTransform: "none",
                      boxShadow:
                        selectedPlan === "standard"
                          ? "0 6px 20px rgba(255, 98, 0, 0.3)"
                          : "none",
                      transition: "all 0.25s ease",
                      "&:hover": {
                        bgcolor: COLORS.PRIMARY_DARK,
                        borderColor: COLORS.PRIMARY_DARK,
                        borderWidth: "1.5px",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    Book Standard Plan
                  </Button>
                </Paper>
              </Grid>
            )}
          </Grid>
        </>
      )}

      {/* Offline Service Location & Booking Popup Modal */}
      <OfflineServiceLocationModal
        open={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        service={service}
        initialPlan={bookingPlanName}
        initialFeatureIds={selectedFeatureIds}
      />

      {/* MOBILE STICKY BOTTOM ACTION BAR (Matching Prototype) */}
      <Box
        sx={{
          display: { xs: "block", md: "none" },
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1100,
          bgcolor: "#FFFFFF",
          borderTop: "1px solid #EFE6D5",
          boxShadow: "0 -4px 20px rgba(44, 24, 16, 0.08)",
          px: { xs: 1.5, sm: 2.5 },
          py: { xs: 1.1, sm: 1.35 },
        }}
      >
        <Box
          sx={{
            maxWidth: 600,
            mx: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: { xs: 1, sm: 2 },
          }}
        >
          {/* Price display */}
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  fontSize: { xs: "16px", sm: "18px" },
                  color: "#1A0B05",
                  lineHeight: 1.2,
                }}
              >
                ₹
                {(selectedPlan === "standard" && standardPlan?.price
                  ? standardTotalPrice
                  : Number(basicPlan?.price || service?.minPrice || 0) + basicAddonTotal
                ).toLocaleString("en-IN")}
              </Typography>
              <Box
                sx={{
                  bgcolor: "#EDFDF2",
                  border: "1px solid #C6F6D5",
                  borderRadius: "6px",
                  px: 0.8,
                  py: 0.2,
                }}
              >
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "10px",
                    fontWeight: 700,
                    color: "#22543D",
                  }}
                >
                  {selectedPlan === "standard" ? "Standard" : "Basic"}
                </Typography>
              </Box>
            </Box>
            <Typography
              noWrap
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "10.5px", sm: "11px" },
                color: "#8C7A6B",
                fontWeight: 500,
                mt: 0.2,
              }}
            >
              100% Verified Vedic Pandit
            </Typography>
          </Box>

          {/* Booking CTA Button */}
          <Button
            type="button"
            onClick={(e) => handleBookPlan(selectedPlan, e)}
            startIcon={<CalendarMonthIcon sx={{ fontSize: "16px !important" }} />}
            sx={{
              flexShrink: 0,
              background: "linear-gradient(135deg, #FF6200 0%, #E64A00 100%)",
              color: "white",
              py: { xs: 1, sm: 1.25 },
              px: { xs: 1.75, sm: 2.5 },
              borderRadius: "10px",
              fontWeight: 700,
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: "13px", sm: "14px" },
              textTransform: "none",
              boxShadow: "0 4px 14px rgba(255, 98, 0, 0.3)",
              whiteSpace: "nowrap",
              "&:hover": {
                background: "linear-gradient(135deg, #E65500 0%, #CC3E00 100%)",
              },
            }}
          >
            Book This Pooja
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
