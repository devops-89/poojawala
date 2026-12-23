"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Button,
  Container,
  LinearProgress,
  Paper,
  Typography,
  Chip,
} from "@mui/material";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import SupportAgentRoundedIcon from "@mui/icons-material/SupportAgentRounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import MarkEmailReadRoundedIcon from "@mui/icons-material/MarkEmailReadRounded";
import HourglassTopRoundedIcon from "@mui/icons-material/HourglassTopRounded";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { useSnackbarStore } from "@/stores/snackbarStore";

type ThankYouType =
  | "contact"
  | "inquiry"
  | "registration"
  | "booking"
  | "order"
  | "default";

interface ThankYouConfig {
  badgeLabel: string;
  heading: string;
  subtitle: string;
  steps: string[];
  icon: React.ReactNode;
  secondaryLabel: string;
  secondaryHref: string;
  secondaryIcon: React.ReactNode;
}

const AUTO_REDIRECT_SECONDS = 6;

const getSafeRedirect = (rawRedirect: string | null): string => {
  if (!rawRedirect) return "/";
  const trimmed = rawRedirect.trim();
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/thank-you")
  ) {
    return trimmed;
  }
  return "/";
};

const getRedirectLabel = (
  path: string,
): { label: string; isDashboard: boolean } => {
  if (
    path.startsWith("/customer") ||
    path.startsWith("/partner") ||
    path.startsWith("/admin")
  ) {
    if (path.includes("services"))
      return { label: "Back to Services", isDashboard: true };
    if (path.includes("bookings"))
      return { label: "Back to Bookings", isDashboard: true };
    if (path.includes("orders"))
      return { label: "Back to Orders", isDashboard: true };
    return { label: "Back to Dashboard", isDashboard: true };
  }
  if (path.startsWith("/offline-services")) {
    return { label: "Back to Services", isDashboard: false };
  }
  if (path.startsWith("/online-services")) {
    return { label: "Back to Online Services", isDashboard: false };
  }
  if (path.startsWith("/contact")) {
    return { label: "Back to Contact Page", isDashboard: false };
  }
  return { label: "Back to Home", isDashboard: false };
};

const getConfig = (
  type: ThankYouType,
  customName?: string | null,
): ThankYouConfig => {
  switch (type) {
    case "contact":
      return {
        badgeLabel: "Enquiry Submitted",
        heading: "Thank You for Reaching Out!",
        subtitle:
          "Our devotee care team has received your message and will get back to you as soon as possible.",
        steps: [
          "Our support team reviews your message within a few hours.",
          "You will receive a reply on your registered email or phone.",
          "For urgent assistance, feel free to call our helpline directly.",
        ],
        icon: (
          <MarkEmailReadRoundedIcon
            sx={{ fontSize: { xs: 34, sm: 40 }, color: "#FFFFFF" }}
          />
        ),
        secondaryLabel: "Explore Services",
        secondaryHref: "/offline-services",
        secondaryIcon: <ExploreOutlinedIcon sx={{ fontSize: 18 }} />,
      };
    case "inquiry":
      return {
        badgeLabel: "Inquiry Received",
        heading: "We've Received Your Request!",
        subtitle: customName
          ? `Thank you for your interest in ${customName}. Our dedicated Vedic coordinator will reach out shortly.`
          : "Our dedicated Vedic coordinator will call you within 2 hours to confirm availability and details.",
        steps: [
          "Our coordinator verifies Pandit availability in your preferred area.",
          "You'll receive a confirmation call with exact timings & pricing.",
          "Once confirmed, your booking details will be shared instantly.",
        ],
        icon: (
          <SupportAgentRoundedIcon
            sx={{ fontSize: { xs: 34, sm: 40 }, color: "#FFFFFF" }}
          />
        ),
        secondaryLabel: "Explore More Services",
        secondaryHref: "/offline-services",
        secondaryIcon: <ExploreOutlinedIcon sx={{ fontSize: 18 }} />,
      };
    case "registration":
      return {
        badgeLabel: "Under Review",
        heading: "Registration Submitted!",
        subtitle:
          "Thank you for joining 1Pooja as a partner. Your profile is currently under verification by our team.",
        steps: [
          "Our team reviews your profile and uploaded documents.",
          "Verification usually completes within 24–48 business hours.",
          "You will be notified once your account is approved.",
        ],
        icon: (
          <HourglassTopRoundedIcon
            sx={{ fontSize: { xs: 34, sm: 40 }, color: "#FFFFFF" }}
          />
        ),
        secondaryLabel: "Contact Support",
        secondaryHref: "/contact",
        secondaryIcon: <SupportAgentRoundedIcon sx={{ fontSize: 18 }} />,
      };
    case "booking":
      return {
        badgeLabel: "Booking Confirmed",
        heading: "Your Pooja Booking is Confirmed!",
        subtitle: customName
          ? `Thank you for booking ${customName} with 1Pooja. May this sacred ritual bring peace and prosperity.`
          : "Thank you for booking with 1Pooja. We have sent your confirmation details.",
        steps: [
          "A verified Purohit/Astrologer will be assigned to your booking.",
          "You will receive schedule updates and reminders on time.",
          "Track or manage your booking anytime from your dashboard.",
        ],
        icon: (
          <EventAvailableRoundedIcon
            sx={{ fontSize: { xs: 34, sm: 40 }, color: "#FFFFFF" }}
          />
        ),
        secondaryLabel: "View My Bookings",
        secondaryHref: "/customer/bookings",
        secondaryIcon: <EventAvailableRoundedIcon sx={{ fontSize: 18 }} />,
      };
    case "order":
      return {
        badgeLabel: "Order Placed",
        heading: "Order Placed Successfully!",
        subtitle:
          "Thank you for shopping sacred samagri and essentials with 1Pooja.",
        steps: [
          "Your order is being carefully packed at our facility.",
          "Dispatch and tracking details will be shared via notification.",
          "View order status and invoice anytime in your dashboard.",
        ],
        icon: (
          <LocalShippingRoundedIcon
            sx={{ fontSize: { xs: 34, sm: 40 }, color: "#FFFFFF" }}
          />
        ),
        secondaryLabel: "View My Orders",
        secondaryHref: "/customer/orders",
        secondaryIcon: <LocalShippingRoundedIcon sx={{ fontSize: 18 }} />,
      };
    default:
      return {
        badgeLabel: "Success",
        heading: "Thank You!",
        subtitle:
          "Your submission has been received successfully. Our team will follow up if any action is needed.",
        steps: [
          "Your request has been securely recorded.",
          "Our team will review and reach out shortly if required.",
          "You can continue exploring 1Pooja services anytime.",
        ],
        icon: (
          <CheckRoundedIcon
            sx={{ fontSize: { xs: 38, sm: 44 }, color: "#FFFFFF" }}
          />
        ),
        secondaryLabel: "Explore Services",
        secondaryHref: "/offline-services",
        secondaryIcon: <ExploreOutlinedIcon sx={{ fontSize: 18 }} />,
      };
  }
};

export default function ThankYouContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showSnackbar } = useSnackbarStore();

  const rawType = (
    searchParams?.get("type") || "default"
  ).toLowerCase() as ThankYouType;
  const type: ThankYouType = [
    "contact",
    "inquiry",
    "registration",
    "booking",
    "order",
  ].includes(rawType)
    ? rawType
    : "default";
  const refId = searchParams?.get("ref")?.trim() || "";
  const customName = searchParams?.get("name")?.trim() || null;
  const redirectPath = useMemo(
    () => getSafeRedirect(searchParams?.get("redirect")),
    [searchParams],
  );
  const redirectInfo = useMemo(
    () => getRedirectLabel(redirectPath),
    [redirectPath],
  );
  const config = useMemo(() => getConfig(type, customName), [type, customName]);

  const [secondsLeft, setSecondsLeft] = useState(AUTO_REDIRECT_SECONDS);
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (secondsLeft <= 0) {
      router.replace(redirectPath);
      return;
    }
    const timer = setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [paused, secondsLeft, redirectPath, router]);

  const handleCopyRef = async () => {
    if (!refId) return;
    try {
      await navigator.clipboard.writeText(refId);
      setCopied(true);
      showSnackbar(`Copied: ${refId}`, "success");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showSnackbar("Failed to copy reference ID", "error");
    }
  };

  const progress = Math.max(
    0,
    Math.min(
      100,
      ((AUTO_REDIRECT_SECONDS - secondsLeft) / AUTO_REDIRECT_SECONDS) * 100,
    ),
  );

  return (
    <Box
      sx={{
        minHeight: { xs: "calc(100vh - 120px)", md: "calc(100vh - 140px)" },
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#FAF8F5",
        backgroundImage:
          "radial-gradient(circle at 15% 15%, rgba(255, 98, 0, 0.06) 0%, transparent 40%), radial-gradient(circle at 85% 85%, rgba(16, 185, 129, 0.06) 0%, transparent 40%)",
        py: { xs: 5, sm: 7, md: 9 },
        px: { xs: 2, sm: 3 },
      }}
    >
      <Container maxWidth="sm" disableGutters>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4.5, md: 5 },
            borderRadius: { xs: "20px", sm: "24px" },
            border: "1px solid #EFE6D5",
            bgcolor: "#FFFFFF",
            boxShadow: "0 16px 50px rgba(44, 24, 16, 0.07)",
            textAlign: "center",
            overflow: "hidden",
            position: "relative",
          }}
        >
          {/* Animated Success Icon Circle */}
          <Box
            sx={{
              mx: "auto",
              mb: 2.5,
              width: { xs: 78, sm: 88 },
              height: { xs: 78, sm: 88 },
              borderRadius: "50%",
              bgcolor: "#FFF4EC",
              border: "1px solid #FFE1CC",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              animation: "tyPop 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
              "@keyframes tyPop": {
                "0%": { transform: "scale(0.6)", opacity: 0 },
                "70%": { transform: "scale(1.06)", opacity: 1 },
                "100%": { transform: "scale(1)", opacity: 1 },
              },
            }}
          >
            <Box
              sx={{
                width: { xs: 58, sm: 66 },
                height: { xs: 58, sm: 66 },
                borderRadius: "50%",
                background: `linear-gradient(135deg, ${COLORS.PRIMARY} 0%, #FF8A3D 100%)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 8px 20px rgba(255, 98, 0, 0.28)",
              }}
            >
              {config.icon}
            </Box>
          </Box>

          <Chip
            label={config.badgeLabel}
            size="small"
            sx={{
              mb: 1.5,
              px: 1,
              height: 24,
              bgcolor: "#ECFDF5",
              color: "#059669",
              border: "1px solid #A7F3D0",
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "12px",
            }}
          />

          <Typography
            component="h1"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              fontSize: { xs: "24px", sm: "28px", md: "30px" },
              color: "#1E293B",
              lineHeight: 1.25,
              mb: 1.25,
            }}
          >
            {config.heading}
          </Typography>

          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: "14px", sm: "15px" },
              color: "#64748B",
              lineHeight: 1.6,
              maxWidth: 440,
              mx: "auto",
              mb: refId ? 2.5 : 3,
            }}
          >
            {config.subtitle}
          </Typography>

          {/* Optional Copyable Reference ID */}
          {refId && (
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                px: 1.75,
                py: 0.75,
                mb: 3,
                borderRadius: "10px",
                bgcolor: "#FAF8F5",
                border: "1px dashed #E2D9CC",
              }}
            >
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "12.5px",
                  color: "#64748B",
                  fontWeight: 600,
                }}
              >
                Ref ID:
              </Typography>
              <Typography
                sx={{
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#1E293B",
                }}
              >
                {refId}
              </Typography>
              <Box
                component="button"
                type="button"
                onClick={handleCopyRef}
                aria-label="Copy Reference ID"
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "none",
                  bgcolor: "transparent",
                  cursor: "pointer",
                  p: 0.35,
                  borderRadius: "6px",
                  color: copied ? "#059669" : COLORS.PRIMARY,
                  "&:hover": { bgcolor: "#FFF0E6" },
                }}
              >
                {copied ? (
                  <CheckIcon sx={{ fontSize: 16 }} />
                ) : (
                  <ContentCopyIcon sx={{ fontSize: 15 }} />
                )}
              </Box>
            </Box>
          )}

          {/* What Happens Next */}
          <Box
            sx={{
              textAlign: "left",
              p: { xs: 2, sm: 2.5 },
              mb: 3,
              borderRadius: "14px",
              bgcolor: "#FFFBF5",
              border: "1px solid #F3E8D8",
            }}
          >
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "13px",
                color: "#9A3412",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                mb: 1.5,
              }}
            >
              What happens next?
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
              {config.steps.map((stepText, idx) => (
                <Box
                  key={idx}
                  sx={{ display: "flex", alignItems: "flex-start", gap: 1.25 }}
                >
                  <Box
                    sx={{
                      width: 22,
                      height: 22,
                      minWidth: 22,
                      borderRadius: "50%",
                      bgcolor: "#FFEDD5",
                      color: COLORS.PRIMARY,
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: "12px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mt: 0.1,
                    }}
                  >
                    {idx + 1}
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: { xs: "13px", sm: "13.5px" },
                      color: "#475569",
                      lineHeight: 1.45,
                    }}
                  >
                    {stepText}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* Primary & Secondary Action Buttons */}
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: 1.25,
              justifyContent: "center",
              mb: 2.75,
            }}
          >
            <Button
              variant="contained"
              fullWidth
              startIcon={
                redirectInfo.isDashboard ? (
                  <DashboardRoundedIcon sx={{ fontSize: 18 }} />
                ) : (
                  <HomeRoundedIcon sx={{ fontSize: 18 }} />
                )
              }
              onClick={() => router.push(redirectPath)}
              sx={{
                bgcolor: COLORS.PRIMARY,
                color: "#FFFFFF",
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "14px",
                textTransform: "none",
                borderRadius: "12px",
                py: 1.25,
                boxShadow: "0 4px 14px rgba(255, 98, 0, 0.25)",
                "&:hover": {
                  bgcolor: COLORS.PRIMARY_DARK,
                  boxShadow: "0 6px 18px rgba(255, 98, 0, 0.32)",
                },
              }}
            >
              {redirectInfo.label}
            </Button>

            {config.secondaryHref !== redirectPath && (
              <Button
                variant="outlined"
                fullWidth
                startIcon={config.secondaryIcon}
                onClick={() => router.push(config.secondaryHref)}
                sx={{
                  borderColor: "#E2D9CC",
                  color: "#334155",
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  fontSize: "14px",
                  textTransform: "none",
                  borderRadius: "12px",
                  py: 1.25,
                  "&:hover": {
                    borderColor: COLORS.PRIMARY,
                    bgcolor: "#FFF7ED",
                    color: COLORS.PRIMARY,
                  },
                }}
              >
                {config.secondaryLabel}
              </Button>
            )}
          </Box>

          {/* Auto-redirect countdown */}
          {!paused ? (
            <Box sx={{ maxWidth: 320, mx: "auto" }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1,
                  mb: 0.75,
                }}
              >
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "12.5px",
                    color: "#64748B",
                  }}
                >
                  Redirecting in{" "}
                  <Box
                    component="span"
                    sx={{ fontWeight: 700, color: COLORS.PRIMARY }}
                  >
                    {secondsLeft}s
                  </Box>
                </Typography>
                <Typography
                  component="button"
                  type="button"
                  onClick={() => setPaused(true)}
                  sx={{
                    border: "none",
                    bgcolor: "transparent",
                    p: 0,
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "12.5px",
                    fontWeight: 700,
                    color: "#475569",
                    textDecoration: "underline",
                    cursor: "pointer",
                    "&:hover": { color: COLORS.PRIMARY },
                  }}
                >
                  Stay here
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={progress}
                sx={{
                  height: 4,
                  borderRadius: 4,
                  bgcolor: "#F1F5F9",
                  "& .MuiLinearProgress-bar": {
                    bgcolor: COLORS.PRIMARY,
                    borderRadius: 4,
                    transition: "transform 1s linear",
                  },
                }}
              />
            </Box>
          ) : (
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#94A3B8",
              }}
            >
              Auto-redirect paused. Use the buttons above whenever you&apos;re
              ready.
            </Typography>
          )}
        </Paper>
      </Container>
    </Box>
  );
}
