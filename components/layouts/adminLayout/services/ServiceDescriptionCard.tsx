"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import { Box, Divider, Paper, Typography } from "@mui/material";
import React from "react";

export interface ServiceDescriptionCardProps {
  description?: string;
  benefitsList: any[];
}

export default function ServiceDescriptionCard({
  description,
  benefitsList,
}: ServiceDescriptionCardProps) {
  if (!description && benefitsList.length === 0) return null;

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
      {/* Description Section */}
      {description && (
        <Box sx={{ mb: benefitsList.length > 0 ? { xs: 2.5, sm: 3.5 } : 0 }}>
          <Typography
            variant="h5"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#1e293b",
              fontSize: { xs: "1.05rem", sm: "1.2rem" },
              mb: { xs: 1.25, sm: 1.75 },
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
            Description
          </Typography>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              color: "#475569",
              fontSize: { xs: "0.9rem", sm: "0.98rem" },
              lineHeight: 1.65,
            }}
          >
            {description}
          </Typography>
        </Box>
      )}

      {description && benefitsList.length > 0 && (
        <Divider sx={{ my: { xs: 2.25, sm: 3 }, borderColor: "#F1F5F9" }} />
      )}

      {/* Benefits Points Section */}
      {benefitsList.length > 0 && (
        <Box>
          <Typography
            variant="h5"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#1e293b",
              fontSize: { xs: "1.05rem", sm: "1.2rem" },
              mb: { xs: 1.5, sm: 2 },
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
            Benefits
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.25, sm: 1.75 } }}>
            {benefitsList.map((benefit: any, index: number) => (
              <Box
                key={`benefit-point-${index}`}
                sx={{ display: "flex", alignItems: "flex-start", gap: { xs: 1.1, sm: 1.5 } }}
              >
                <Box
                  sx={{
                    color: COLORS.PRIMARY,
                    mt: "2px",
                    display: "flex",
                    alignItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <CheckCircleOutlinedIcon sx={{ fontSize: { xs: 18, sm: 20 } }} />
                </Box>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    color: "#334155",
                    fontSize: { xs: "0.88rem", sm: "0.95rem" },
                    lineHeight: 1.55,
                  }}
                >
                  {benefit.title && (
                    <Box
                      component="span"
                      sx={{ fontWeight: 700, color: "#1e293b", mr: 1 }}
                    >
                      {benefit.title}:
                    </Box>
                  )}
                  {benefit.description || ""}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Paper>
  );
}
