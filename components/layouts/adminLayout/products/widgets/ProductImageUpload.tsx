"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import { Box, Button, Typography } from "@mui/material";
import Image from "next/image";
import React from "react";

interface ProductImageUploadProps {
  imagePreview: string | null;
  imageFile: File | null;
  onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage?: () => void;
}

export default function ProductImageUpload({
  imagePreview,
  imageFile,
  onImageChange,
  onRemoveImage,
}: ProductImageUploadProps) {
  return (
    <Box>
      <Typography
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 700,
          fontSize: { xs: "13px", sm: "14px" },
          mb: 0.9,
          color: "#1e293b",
        }}
      >
        Product Image
      </Typography>
      {imagePreview ? (
        <Box
          sx={{
            width: "100%",
            minHeight: "68px",
            border: "1px solid #E2E8F0",
            borderRadius: "12px",
            bgcolor: "#F8FAFC",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            px: { xs: 1.5, sm: 2.25 },
            py: 1.25,
            gap: 1.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0, flex: "1 1 180px" }}>
            <Box
              sx={{
                width: 46,
                height: 46,
                position: "relative",
                borderRadius: "10px",
                overflow: "hidden",
                border: "1px solid #e2e8f0",
                flexShrink: 0,
                bgcolor: "#ffffff",
              }}
            >
              <Image
                src={imagePreview}
                alt="Product Preview"
                fill
                style={{ objectFit: "cover" }}
                unoptimized={true}
              />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                noWrap
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  color: "#1e293b",
                  fontSize: { xs: "13px", sm: "14px" },
                  fontWeight: 600,
                }}
              >
                {imageFile ? imageFile.name || "New Image Selected" : "Product Image"}
              </Typography>
              <Typography sx={{ fontFamily: FONTS.OUTFIT, color: "#64748b", fontSize: "12px" }}>
                Click Change to replace
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              width: { xs: "100%", sm: "auto" },
              justifyContent: { xs: "flex-end", sm: "flex-start" },
            }}
          >
            <Button
              component="label"
              variant="outlined"
              size="small"
              sx={{
                borderRadius: "8px",
                borderColor: "#CBD5E1",
                color: "#334155",
                bgcolor: "#FFFFFF",
                textTransform: "none",
                fontFamily: FONTS.OUTFIT,
                fontWeight: 600,
                fontSize: "12.5px",
                "&:hover": { borderColor: COLORS.PRIMARY, color: COLORS.PRIMARY },
              }}
            >
              Change
              <input type="file" hidden accept="image/*" onChange={onImageChange} />
            </Button>
            {onRemoveImage && (
              <Button
                variant="outlined"
                color="error"
                size="small"
                startIcon={<DeleteOutlineIcon sx={{ fontSize: "16px !important" }} />}
                onClick={onRemoveImage}
                sx={{
                  borderRadius: "8px",
                  bgcolor: "#FFFFFF",
                  textTransform: "none",
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  fontSize: "12.5px",
                }}
              >
                Remove
              </Button>
            )}
          </Box>
        </Box>
      ) : (
        <Box
          component="label"
          sx={{
            width: "100%",
            minHeight: { xs: "64px", sm: "72px" },
            border: "1.5px dashed #cbd5e1",
            borderRadius: "12px",
            bgcolor: "#F8FAFC",
            display: "flex",
            alignItems: "center",
            px: { xs: 1.75, sm: 2.5 },
            py: { xs: 1.5, sm: 1.75 },
            cursor: "pointer",
            transition: "all 0.2s",
            "&:hover": { borderColor: COLORS.PRIMARY, bgcolor: "#fff7ed" },
          }}
        >
          <input type="file" hidden accept="image/*" onChange={onImageChange} />
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, width: "100%" }}>
            <CloudUploadIcon sx={{ color: COLORS.PRIMARY, fontSize: { xs: 24, sm: 26 }, flexShrink: 0 }} />
            <Box>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  color: "#334155",
                  fontWeight: 600,
                  fontSize: { xs: "13px", sm: "14px" },
                }}
              >
                Click to upload product image
              </Typography>
              <Typography sx={{ fontFamily: FONTS.OUTFIT, color: "#94a3b8", fontSize: "12px" }}>
                PNG, JPG, or WebP format
              </Typography>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
