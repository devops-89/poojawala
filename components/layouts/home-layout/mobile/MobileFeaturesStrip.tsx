import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import GppGoodOutlinedIcon from "@mui/icons-material/GppGoodOutlined";
import HeadsetMicOutlinedIcon from "@mui/icons-material/HeadsetMicOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { Box, Typography } from "@mui/material";
import React from "react";

const FEATURES = [
  {
    icon: GppGoodOutlinedIcon,
    title: "Trusted Purohit",
    subtitle: "Verified",
  },
  {
    icon: LockOutlinedIcon,
    title: "Secure Booking",
    subtitle: "Safe & Reliable",
  },
  {
    icon: HeadsetMicOutlinedIcon,
    title: "24/7 Support",
    subtitle: "Here For You",
  },
];

const MobileFeaturesStrip = () => (
  <Box component="section" sx={{ px: 2, pt: 2.25 }}>
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: 1,
        p: 1.25,
        borderRadius: "18px",
        bgcolor: COLORS.CREAM_LIGHT,
        border: `1px solid ${COLORS.BORDER_LIGHT}`,
      }}
    >
      {FEATURES.map((item) => {
        const IconComp = item.icon;
        return (
          <Box
            key={item.title}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 0.4,
            }}
          >
            <IconComp sx={{ fontSize: 22, color: COLORS.PRIMARY }} />
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "11.5px",
                color: COLORS.TEXT_DARK,
                lineHeight: 1.2,
              }}
            >
              {item.title}
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "10.5px",
                color: COLORS.TEXT_MUTED,
                lineHeight: 1.2,
              }}
            >
              {item.subtitle}
            </Typography>
          </Box>
        );
      })}
    </Box>
  </Box>
);

export default React.memo(MobileFeaturesStrip);
