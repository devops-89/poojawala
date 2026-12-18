"use client";

import { Box, Button, Container, Grid, Typography } from "@mui/material";
import NextLink from "next/link";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

export default function BlogCtaBanner() {
  return (
    <Box
      sx={{
        width: "100%",
        background: "linear-gradient(135deg, #1E1711 0%, #2A1F16 100%)",
        color: "white",
        py: { xs: 3.5, sm: 5, md: 6 },
        px: { xs: 0.5, sm: 1.5 },
        mt: { xs: 4, md: 6 },
        mb: 0,
      }}
    >
      <Container maxWidth="lg">
        <Grid
          container
          spacing={{ xs: 2.5, md: 4 }}
          sx={{ alignItems: "center" }}
        >
          {/* Left Text Column */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Typography
              variant="h3"
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                color: "white",
                fontSize: { xs: "1.3rem", sm: "1.85rem", md: "2.25rem" },
                lineHeight: 1.28,
                mb: { xs: 1, sm: 1.5 },
                letterSpacing: "-0.015em",
              }}
            >
              Your{" "}
              <span style={{ color: COLORS.PRIMARY }}>
                home&apos;s blessings
              </span>{" "}
              are one booking away.
            </Typography>

            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "0.85rem", sm: "0.975rem" },
                color: "#D1C7BD",
                lineHeight: 1.6,
                maxWidth: "600px",
              }}
            >
              1Pooja connects you with verified, experienced purohits for every
              ceremony &mdash; from Griha Pravesh to Satyanarayan Katha.
            </Typography>
          </Grid>

          {/* Right Button Column */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: { xs: "stretch", sm: "flex-start", md: "flex-end" },
                justifyContent: "center",
              }}
            >
              <Button
                component={NextLink}
                href="/services"
                variant="contained"
                sx={{
                  bgcolor: COLORS.PRIMARY,
                  color: "white",
                  borderRadius: "12px",
                  px: { xs: 3, sm: 4 },
                  py: { xs: 1.15, sm: 1.35 },
                  width: { xs: "100%", sm: "auto" },
                  fontSize: { xs: "0.9rem", sm: "0.975rem" },
                  fontWeight: 700,
                  fontFamily: FONTS.OUTFIT,
                  textTransform: "none",
                  boxShadow: "0 4px 14px rgba(255, 98, 0, 0.35)",
                  transition: "all 0.25s ease",
                  "&:hover": {
                    bgcolor: COLORS.PRIMARY_HOVER,
                    boxShadow: "0 6px 20px rgba(255, 98, 0, 0.45)",
                    transform: "translateY(-1px)",
                  },
                }}
              >
                Book a Purohit Now
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
