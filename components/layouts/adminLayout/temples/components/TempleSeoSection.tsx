"use client";
import React from "react";
import { FONTS } from "@/utils/fonts";
import LanguageIcon from "@mui/icons-material/Language";
import { Box, Divider, Grid, Paper, TextField, Typography } from "@mui/material";
import { inputSx, labelSx } from "@/utils/templeFormUtils";

interface TempleSeoSectionProps {
  formik: any;
}

export default function TempleSeoSection({ formik }: TempleSeoSectionProps) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 3, md: 3.5 },
        borderRadius: { xs: "14px", sm: "18px" },
        border: "1px solid #E2E8F0",
        bgcolor: "#FFFFFF",
        boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
        display: "flex",
        flexDirection: "column",
        gap: { xs: 2, sm: 2.5 },
      }}
    >
      {/* Section Header */}
      <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1.25, sm: 1.5 } }}>
        <Box
          sx={{
            p: { xs: 0.85, sm: 1 },
            borderRadius: "10px",
            bgcolor: "#F1F5F9",
            color: "#475569",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <LanguageIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
        </Box>
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 700,
            fontSize: { xs: "1rem", sm: "1.15rem" },
            color: "#1E293B",
            lineHeight: 1.3,
          }}
        >
          5. SEO / Search Engine Optimization
        </Typography>
      </Box>

      <Divider sx={{ my: { xs: 0, sm: 0.5 } }} />

      <Grid container spacing={{ xs: 2, sm: 2.5 }}>
        <Grid size={{ xs: 12 }}>
          <Typography sx={labelSx}>META TITLE (SEO)</Typography>
          <TextField
            fullWidth
            name="metaTitle"
            placeholder="e.g., Shri Kashi Vishwanath Temple – Darshan, Aarti and Timings"
            value={formik.values.metaTitle}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            sx={inputSx}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Typography sx={labelSx}>META DESCRIPTION (SEO)</Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            name="metaDescription"
            placeholder="e.g., Explore Shri Kashi Vishwanath Temple in Varanasi, including temple details, darshan information and daily aarti timings."
            value={formik.values.metaDescription}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            sx={inputSx}
          />
        </Grid>
      </Grid>
    </Paper>
  );
}
