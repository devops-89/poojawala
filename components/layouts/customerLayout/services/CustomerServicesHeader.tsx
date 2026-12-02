"use client";
import { FONTS } from "@/utils/fonts";
import CustomerBackButton from "@/components/widgets/CustomerBackButton";
import { Box, Typography } from "@mui/material";

interface Props {
  isOffline?: boolean;
  isOnline?: boolean;
}

export default function CustomerServicesHeader({ isOffline, isOnline }: Props) {
  const title = isOffline
    ? "Offline Pooja Services"
    : isOnline
    ? "Online Pooja Services"
    : "Explore Pooja Services";

  const subtitle = isOffline
    ? "Browse and book verified Vedic purohits for authentic in-person poojas at your home, office, or venue."
    : isOnline
    ? "Experience authentic sacred rituals performed live via interactive digital video by experienced Purohits."
    : "Browse and book verified Vedic purohits for your sacred ceremonies.";

  return (
    <Box sx={{ mb: { xs: 2.5, md: 3.5 } }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1.25,
          mb: 0.8,
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            color: "#2C1810",
            fontSize: { xs: "22px", sm: "28px", md: "32px" },
          }}
        >
          {title}
        </Typography>

        <CustomerBackButton />
      </Box>

      <Typography
        sx={{
          fontFamily: FONTS.OUTFIT,
          color: "#7C6A60",
          fontSize: { xs: "13.5px", sm: "15px" },
          lineHeight: 1.5,
          maxWidth: "750px",
        }}
      >
        {subtitle}
      </Typography>
    </Box>
  );
}
