"use client";

import React from "react";
import { Box, Typography } from "@mui/material";
import { StatusMessage } from "@/utils/types";
import { FONTS } from "@/utils/fonts";

interface AddressMapPreviewProps {
  mapContainerRef: React.RefObject<HTMLDivElement | null>;
  statusMessage?: StatusMessage;
  isSearchingGeo?: boolean;
  onFindLocation?: () => void;
  height?: any;
}

export default function AddressMapPreview({
  mapContainerRef,
  statusMessage,
  height,
}: AddressMapPreviewProps) {
  return (
    <Box sx={{ width: "100%" }}>
      <Box
        ref={mapContainerRef}
        sx={{
          width: "100%",
          height: height || { xs: 200, sm: 230 },
          borderRadius: "14px",
          overflow: "hidden",
          border: "1px solid #EFE6D5",
          bgcolor: "#F8F5F0",
          position: "relative",
          zIndex: 1,
          "& .leaflet-control-attribution": {
            fontSize: "10px",
            bgcolor: "rgba(255,255,255,0.75)",
            px: 0.6,
          },
          "& .poojawala-leaflet-pin": {
            background: "transparent",
            border: "none",
          },
        }}
      />
      <Typography
        sx={{
          mt: 0.75,
          fontFamily: FONTS.OUTFIT,
          fontSize: { xs: "11px", sm: "11.5px" },
          color:
            statusMessage?.type === "error"
              ? "#D32F2F"
              : statusMessage?.type === "success"
                ? "#16A34A"
                : "#7A685D",
        }}
      >
        {statusMessage?.text ||
          "Tap anywhere on the map or drag the pin to set your exact location."}
      </Typography>
    </Box>
  );
}
