"use client";

import { Box, Container, Typography, useMediaQuery } from "@mui/material";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { LISTING_HERO_CONTAINER_SX } from "@/components/widgets/heroStyles";
import TempleGrid from "./TempleGrid";
import MobileTemplesLayout from "./mobile/MobileTemplesLayout";
import { FONTS } from "@/utils/fonts";

export default function TemplesLayout() {
  const searchParams = useSearchParams();
  const searchParam = searchParams.get("search");

  const [activeSearch, setActiveSearch] = useState(searchParam || "");

  useEffect(() => {
    if (searchParam !== null) {
      setActiveSearch(searchParam);
    }
  }, [searchParam]);

  // Sync active search to URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (activeSearch && activeSearch.trim()) {
      params.set("search", activeSearch.trim());
    } else {
      params.delete("search");
    }
    const queryStr = params.toString();
    const newUrl = queryStr
      ? `${window.location.pathname}?${queryStr}`
      : window.location.pathname;
    window.history.replaceState(null, "", newUrl);
  }, [activeSearch]);

  const handleClear = () => {
    setActiveSearch("");
  };

  const isMobile = useMediaQuery("(max-width:600px)");

  return (
    <Box
      sx={{
        bgcolor: "#FFFDF9",
        minHeight: "100vh",
        pb: 10,
        position: "relative",
      }}
    >
      {isMobile ? (
        <MobileTemplesLayout
          searchQuery={activeSearch}
          onSearchChange={setActiveSearch}
          onClearSearch={handleClear}
        />
      ) : (
        <>
          <Box
            sx={{
              ...LISTING_HERO_CONTAINER_SX,
              backgroundImage: {
                xs: "linear-gradient(180deg, rgba(12, 6, 2, 0.78) 0%, rgba(12, 6, 2, 0.52) 60%, rgba(12, 6, 2, 0.18) 100%), url(/images/home/hero/heroSectionHome-mobile.webp)",
                sm: "linear-gradient(90deg, rgba(12, 6, 2, 0.82) 0%, rgba(12, 6, 2, 0.55) 55%, rgba(12, 6, 2, 0.12) 80%, transparent 100%), url(/images/home/hero/heroSectionHome.webp)",
                md: "linear-gradient(90deg, rgba(12, 6, 2, 0.84) 0%, rgba(12, 6, 2, 0.55) 42%, rgba(12, 6, 2, 0.15) 68%, transparent 85%), url(/images/home/hero/heroSectionHome.webp)",
              },
            }}
          >
            <Container
              maxWidth="lg"
              sx={{
                flexGrow: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                position: "relative",
                zIndex: 1,
              }}
            >
              {/* Content */}
              <Box
                sx={{
                  maxWidth: { xs: "100%", md: "620px" },
                  mt: "auto",
                  mb: "auto",
                  position: "relative",
                  zIndex: 2,
                }}
              >
                <Typography
                  component="h1"
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 800,
                    color: "#FFFFFF",
                    mb: { xs: 1.5, md: 3 },
                    fontSize: { xs: "1.85rem", sm: "2.4rem", md: "48px" },
                    lineHeight: { xs: 1.2, md: 1.22 },
                    letterSpacing: "-0.03em",
                    textShadow:
                      "0 2px 10px rgba(0, 0, 0, 0.85), 0 4px 20px rgba(0, 0, 0, 0.7)",
                  }}
                >
                  Explore Sacred{" "}
                  <Box
                    component="span"
                    sx={{
                      display: { xs: "inline", sm: "block" },
                      fontWeight: 800,
                      color: "#FFB300",
                      textShadow:
                        "0 2px 10px rgba(0, 0, 0, 0.9), 0 0 25px rgba(255, 179, 0, 0.5)",
                    }}
                  >
                    Temples & Dhams
                  </Box>
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    color: "#F1F5F9",
                    fontWeight: 500,
                    fontSize: { xs: "14px", sm: "15px", md: "16px" },
                    lineHeight: 1.6,
                    maxWidth: "520px",
                    letterSpacing: "0em",
                    textShadow: "0 1px 4px rgba(0, 0, 0, 0.9)",
                  }}
                >
                  Connect with consecrated shrines and historic dhams across
                  India. Discover sacred legends, rich traditions, and book
                  verified temple poojas directly.
                </Typography>
              </Box>
            </Container>
          </Box>

          {/* Main Content: Temple Grid */}
          <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
            <TempleGrid
              searchQuery={activeSearch}
              onSearchChange={setActiveSearch}
              onClearSearch={handleClear}
            />
          </Container>
        </>
      )}
      {/* Hero Section matching Homepage & Services page */}
    </Box>
  );
}
