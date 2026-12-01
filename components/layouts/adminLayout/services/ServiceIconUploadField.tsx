"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CloseIcon from "@mui/icons-material/Close";
import { Box, IconButton, Typography } from "@mui/material";
import Image from "next/image";
import React from "react";

interface ServiceIconUploadFieldProps {
  iconPreview: string | null;
  onIconChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveIcon?: () => void;
  error?: boolean;
  helperText?: string;
}

export default function ServiceIconUploadField({
  iconPreview,
  onIconChange,
  onRemoveIcon,
  error,
  helperText,
}: ServiceIconUploadFieldProps) {
  return (
    <Box>
      <Typography
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 700,
          fontSize: { xs: "0.88rem", sm: "0.95rem" },
          mb: 1,
          color: "#1e293b",
        }}
      >
        Service Icon *
      </Typography>

      {iconPreview ? (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            p: 1.8,
            border: "1px solid #fed7aa",
            borderRadius: "12px",
            bgcolor: "#fffbf5",
            position: "relative",
          }}
        >
          <Box
            sx={{
              position: "relative",
              width: 56,
              height: 56,
              borderRadius: "10px",
              overflow: "hidden",
              border: "1.5px solid #FF6200",
              flexShrink: 0,
            }}
          >
            <Image
              src={iconPreview}
              alt="Service Icon Preview"
              fill
              style={{ objectFit: "cover" }}
              unoptimized
            />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 600,
                fontSize: { xs: "13px", sm: "14px" },
                color: "#1e293b",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              Image Selected
            </Typography>
            <Typography
              component="label"
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12px",
                color: COLORS.PRIMARY,
                fontWeight: 600,
                cursor: "pointer",
                display: "inline-block",
                mt: 0.3,
                "&:hover": { textDecoration: "underline" },
              }}
            >
              Click to change image
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={onIconChange}
              />
            </Typography>
          </Box>
          {onRemoveIcon && (
            <IconButton
              size="small"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onRemoveIcon();
              }}
              sx={{
                color: "#ef4444",
                p: 0.8,
                bgcolor: "#fee2e2",
                "&:hover": { bgcolor: "#fecaca" },
              }}
            >
              <CloseIcon sx={{ fontSize: 16 }} />
            </IconButton>
          )}
        </Box>
      ) : (
        <Box
          component="label"
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 1,
            py: { xs: 2.5, sm: 3 },
            px: 2,
            border: error ? "2px dashed #ef4444" : "2px dashed #fed7aa",
            borderRadius: "12px",
            bgcolor: error ? "#fef2f2" : "#fffaf5",
            cursor: "pointer",
            transition: "all 0.2s ease-in-out",
            "&:hover": {
              bgcolor: error ? "#fef2f2" : "#fff0e6",
              borderColor: error ? "#ef4444" : COLORS.PRIMARY,
            },
          }}
        >
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={onIconChange}
          />
          <Box
            sx={{
              width: { xs: 40, sm: 44 },
              height: { xs: 40, sm: 44 },
              borderRadius: "50%",
              bgcolor: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 6px rgba(234, 88, 12, 0.15)",
            }}
          >
            <CloudUploadIcon sx={{ color: COLORS.PRIMARY, fontSize: { xs: 22, sm: 24 } }} />
          </Box>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 600,
              fontSize: { xs: "13px", sm: "14px" },
              color: "#1e293b",
            }}
          >
            Click to upload image
          </Typography>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: "11px", sm: "12px" },
              color: "#94a3b8",
            }}
          >
            PNG, JPG, WEBP, SVG (Max 5MB)
          </Typography>
        </Box>
      )}

      {error && helperText && (
        <Typography
          sx={{
            color: "#d32f2f",
            fontSize: "11px",
            fontFamily: FONTS.OUTFIT,
            mt: 0.5,
            ml: 0.5,
          }}
        >
          {helperText}
        </Typography>
      )}
    </Box>
  );
}
