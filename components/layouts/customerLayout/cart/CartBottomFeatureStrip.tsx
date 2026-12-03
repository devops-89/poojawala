"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import SecurityIcon from "@mui/icons-material/Security";
import { Box, Typography } from "@mui/material";

export default function CartBottomFeatureStrip() {
  return (
    <Box
      sx={{
        mt: { xs: 4, md: 6 },
        width: "100%",
        borderRadius: "18px",
        bgcolor: COLORS.PRIMARY,
        color: "white",
        py: { xs: 2.25, sm: 2.75 },
        px: { xs: 2.25, sm: 4 },
        boxSizing: "border-box",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: { xs: "flex-start", sm: "space-between" },
          alignItems: "center",
          flexWrap: "wrap",
          gap: { xs: 1.75, sm: 2.5 },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
          <SecurityIcon sx={{ fontSize: 22 }} />
          <Typography
            sx={{
              fontFamily: FONTS.PRIMARY,
              fontWeight: 700,
              fontSize: "14px",
            }}
          >
            100% Secure Payment
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
          <AccessTimeIcon sx={{ fontSize: 22 }} />
          <Typography
            sx={{
              fontFamily: FONTS.PRIMARY,
              fontWeight: 700,
              fontSize: "14px",
            }}
          >
            Easy 7-Day Returns
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
          <LocalShippingOutlinedIcon sx={{ fontSize: 22 }} />
          <Typography
            sx={{
              fontFamily: FONTS.PRIMARY,
              fontWeight: 700,
              fontSize: "14px",
            }}
          >
            Free Delivery over ₹499
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
