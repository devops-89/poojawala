"use client";

import React from "react";
import {
  Box,
  Button,
  IconButton,
  SxProps,
  Theme,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import AppBreadcrumbs, {
  BreadcrumbItem,
} from "@/components/widgets/AppBreadcrumbs";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";

export interface PortalPageHeaderProps {
  breadcrumbs?: BreadcrumbItem[];
  title: string;
  subtitle?: string;
  backLabel?: string;
  backHref?: string;
  fallbackHref?: string;
  onBack?: () => void;
  showBackButton?: boolean;
  showDesktopBackButton?: boolean;
  actionButton?: React.ReactNode;
  children?: React.ReactNode;
  sx?: SxProps<Theme>;
  titleSx?: SxProps<Theme>;
  subtitleSx?: SxProps<Theme>;
}

/**
 * Unified responsive portal page header: renders a compact inline `<-` icon button
 * left of the title on mobile (`xs`) and an aligned `Back to ...` button on desktop (`sm+`).
 */
export default function PortalPageHeader({
  breadcrumbs,
  title,
  subtitle,
  backLabel = "Back to Dashboard",
  backHref,
  fallbackHref = "/partner/dashboard",
  onBack,
  showBackButton = true,
  showDesktopBackButton = true,
  actionButton,
  children,
  sx,
  titleSx,
  subtitleSx,
}: PortalPageHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (backHref) {
      router.push(backHref);
      return;
    }
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  };

  return (
    <Box
      sx={[
        { display: "flex", flexDirection: "column", gap: 0.75, width: "100%" },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {breadcrumbs && breadcrumbs.length > 0 && (
        <AppBreadcrumbs items={breadcrumbs} sx={{ mb: 0 }} />
      )}

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: {
            xs: "flex-start",
            sm: children ? "flex-start" : "center",
          },
          gap: { xs: 1.25, sm: 2 },
          flexWrap: { xs: "wrap", sm: "nowrap" },
          width: "100%",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            gap: 1.25,
            minWidth: 0,
            flex: 1,
          }}
        >
          {showBackButton && (
            <IconButton
              component={backHref && !onBack ? NextLink : "button"}
              href={backHref && !onBack ? backHref : undefined}
              onClick={backHref && !onBack ? undefined : handleBack}
              aria-label={backLabel}
              size="small"
              sx={{
                display: { xs: "inline-flex", sm: "none" },
                width: 32,
                height: 32,
                mt: 0.15,
                flexShrink: 0,
                bgcolor: "#FFF4ED",
                color: COLORS.PRIMARY,
                border: "1px solid #FFE0CC",
                "&:hover": {
                  bgcolor: "#FFE8D9",
                  borderColor: COLORS.PRIMARY,
                },
              }}
            >
              <ArrowBackIcon sx={{ fontSize: 17 }} />
            </IconButton>
          )}

          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.25,
                flexWrap: "wrap",
              }}
            >
              <Typography
                variant="h4"
                sx={[
                  {
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 800,
                    color: "#1E293B",
                    fontSize: { xs: "21px", sm: "26px", md: "30px" },
                    lineHeight: 1.2,
                  },
                  ...(Array.isArray(titleSx)
                    ? titleSx
                    : titleSx
                      ? [titleSx]
                      : []),
                ]}
              >
                {title}
              </Typography>
              {children}
            </Box>

            {subtitle && (
              <Typography
                sx={[
                  {
                    fontFamily: FONTS.OUTFIT,
                    color: "#64748B",
                    fontSize: { xs: "13px", sm: "14.5px" },
                    mt: 0.4,
                    lineHeight: 1.45,
                  },
                  ...(Array.isArray(subtitleSx)
                    ? subtitleSx
                    : subtitleSx
                      ? [subtitleSx]
                      : []),
                ]}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>

        {((showBackButton && showDesktopBackButton) || actionButton) && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexShrink: 0,
            }}
          >
            {showBackButton && showDesktopBackButton && (
              <Button
                component={backHref && !onBack ? NextLink : "button"}
                href={backHref && !onBack ? backHref : undefined}
                onClick={backHref && !onBack ? undefined : handleBack}
                startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
                sx={{
                  display: { xs: "none", sm: "inline-flex" },
                  color: "#475569",
                  bgcolor: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  borderRadius: "24px",
                  px: 2,
                  py: 0.65,
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  fontSize: "13px",
                  textTransform: "none",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  transition: "all 0.2s ease",
                  "&:hover": {
                    bgcolor: "#FFF7F0",
                    borderColor: "#FFD4BC",
                    color: COLORS.PRIMARY,
                  },
                }}
              >
                {backLabel}
              </Button>
            )}
            {actionButton}
          </Box>
        )}
      </Box>
    </Box>
  );
}
