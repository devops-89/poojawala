"use client";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import { Button, CircularProgress } from "@mui/material";
import { FONTS } from "@/utils/fonts";

interface AddressLocationButtonProps {
  isFetchingLocation: boolean;
  onFetchLocation: () => void;
  size?: "small" | "medium";
  sx?: any;
}

export default function AddressLocationButton({
  isFetchingLocation,
  onFetchLocation,
  size = "medium",
  sx = {},
}: AddressLocationButtonProps) {
  const isSmall = size === "small";

  return (
    <Button
      onClick={onFetchLocation}
      disabled={isFetchingLocation}
      startIcon={
        isFetchingLocation ? (
          <CircularProgress
            size={isSmall ? 12 : 14}
            sx={{ color: "#1f8a3b" }}
          />
        ) : (
          <MyLocationIcon
            sx={{ color: "#1f8a3b", fontSize: isSmall ? 13 : { xs: 15, sm: 17 } }}
          />
        )
      }
      sx={{
        height: isSmall ? 28 : { xs: 32, sm: 36 },
        py: 0,
        px: isSmall ? 1.2 : { xs: 1.5, sm: 2 },
        width: "fit-content",
        bgcolor: "#e4f5e8",
        color: "#1f8a3b",
        border: "1px solid #bfe3c8",
        borderRadius: "20px",
        fontWeight: 600,
        fontSize: isSmall ? "11px" : { xs: "12px", sm: "13px" },
        textTransform: "none",
        fontFamily: FONTS.OUTFIT,
        boxShadow: "0 1px 3px rgba(31, 138, 59, 0.08)",
        whiteSpace: "nowrap",
        flexShrink: 0,
        transition: "all 0.2s ease",
        "&:hover": {
          bgcolor: "#d7efdd",
          borderColor: "#a5d6a7",
          boxShadow: "0 2px 6px rgba(31, 138, 59, 0.12)",
        },
        ...sx,
      }}
    >
      {isFetchingLocation
        ? isSmall
          ? "Locating..."
          : "Getting location..."
        : "Use Current Location"}
    </Button>
  );
}

