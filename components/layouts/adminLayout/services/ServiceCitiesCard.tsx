"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import LocationOnIcon from "@mui/icons-material/LocationOn";
import { Box, Chip, Paper, Typography } from "@mui/material";
import React from "react";

export interface ServiceCitiesCardProps {
  citiesList: any[];
}

export default function ServiceCitiesCard({
  citiesList,
}: ServiceCitiesCardProps) {
  if (citiesList.length === 0) return null;

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 3, md: 3.5 },
        borderRadius: { xs: "16px", sm: "20px" },
        border: "1px solid #EFEAE3",
        boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
        bgcolor: "white",
      }}
    >
      <Typography
        variant="h5"
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 800,
          color: "#1e293b",
          fontSize: { xs: "1.05rem", sm: "1.2rem" },
          mb: { xs: 1.75, sm: 2.5 },
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Box
          component="span"
          sx={{
            width: 6,
            height: { xs: 18, sm: 22 },
            bgcolor: COLORS.PRIMARY,
            borderRadius: 4,
            display: "inline-block",
          }}
        />
        {citiesList.length === 1 ? "City" : "Cities"}
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: { xs: 1, sm: 1.5 } }}>
        {citiesList.map((city: any, idx: number) => {
          const label =
            typeof city === "string"
              ? city
              : `${city.name}${city.state ? `, ${city.state}` : ""}`;
          return (
            <Chip
              key={`city-chip-${idx}`}
              icon={
                <LocationOnIcon
                  style={{ color: COLORS.PRIMARY, fontSize: "1rem" }}
                />
              }
              label={label}
              sx={{
                bgcolor: "#FAF8F5",
                border: "1px solid #EFE6D5",
                borderRadius: "8px",
                fontWeight: 600,
                fontSize: { xs: "0.8rem", sm: "0.88rem" },
                color: "#334155",
                height: { xs: 30, sm: 34 },
                maxWidth: "100%",
                "& .MuiChip-label": {
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                },
                fontFamily: FONTS.OUTFIT,
              }}
            />
          );
        })}
      </Box>
    </Paper>
  );
}
