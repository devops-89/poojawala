import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Box, Button, Typography } from "@mui/material";
import React from "react";

interface MobileSectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const MobileSectionHeader = ({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  onAction,
}: MobileSectionHeaderProps) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "space-between",
      gap: 1.5,
      mb: 2,
    }}
  >
    <Box sx={{ minWidth: 0 }}>
      {eyebrow && (
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontSize: "10.5px",
            fontWeight: 700,
            letterSpacing: "0.1em",
            color: COLORS.GOLD_DARK,
            textTransform: "uppercase",
            mb: 0.35,
          }}
        >
          {eyebrow}
        </Typography>
      )}
      <Typography
        component="h2"
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 800,
          fontSize: "20px",
          lineHeight: 1.25,
          color: COLORS.TEXT_DARK,
        }}
      >
        {title}
      </Typography>
      {subtitle && (
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontSize: "12.5px",
            color: COLORS.TEXT_MUTED,
            mt: 0.35,
            lineHeight: 1.4,
          }}
        >
          {subtitle}
        </Typography>
      )}
    </Box>

    {actionLabel && onAction && (
      <Button
        size="small"
        endIcon={<ArrowForwardIcon sx={{ fontSize: "14px !important" }} />}
        onClick={onAction}
        sx={{
          flexShrink: 0,
          color: COLORS.PRIMARY,
          fontFamily: FONTS.OUTFIT,
          fontWeight: 700,
          fontSize: "12.5px",
          textTransform: "none",
          px: 1,
          py: 0.4,
          minWidth: "auto",
          "&:hover": { bgcolor: COLORS.LIGHT_BG_HOVER },
        }}
      >
        {actionLabel}
      </Button>
    )}
  </Box>
);

export default React.memo(MobileSectionHeader);
