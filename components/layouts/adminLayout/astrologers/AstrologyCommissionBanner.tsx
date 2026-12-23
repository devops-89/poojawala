"use client";
import React, { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import PercentIcon from "@mui/icons-material/Percent";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import {
  getPlatformSettingsAPI,
  upsertPlatformSettingAPI,
} from "@/api/userControllers";
import { useSnackbarStore } from "@/stores/snackbarStore";

const modalFieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    bgcolor: "#FFFFFF",
    "& fieldset": { borderColor: "#EFE6D5" },
    "&:hover fieldset": { borderColor: "#FFD4BC" },
    "&.Mui-focused fieldset": { borderColor: COLORS.PRIMARY },
  },
  "& .MuiInputBase-input, & .MuiOutlinedInput-input": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    color: "#1E293B",
    fontWeight: 500,
  },
  "& .MuiInputLabel-root": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    color: "#64748B",
    "&.Mui-focused": { color: COLORS.PRIMARY },
    "&.MuiInputLabel-shrink": {
      fontSize: { xs: "11px", sm: "12px" },
    },
  },
  "& .MuiFormHelperText-root": {
    fontFamily: FONTS.OUTFIT,
    fontSize: "11px",
    color: "#8C7E74",
    mx: 0.5,
    mt: 0.4,
  },
};

export const parsePlatformSetting = (
  res: any,
  targetKey: string = "ASTROLOGY_COMMISSION_PERCENTAGE",
) => {
  if (!res) return { key: targetKey, value: "", description: "" };

  const findItem = (obj: any): any => {
    if (!obj) return null;
    if (Array.isArray(obj)) {
      for (const el of obj) {
        const found = findItem(el);
        if (found) return found;
      }
      return null;
    }
    if (typeof obj === "object") {
      if (
        obj.key === targetKey ||
        obj.settingKey === targetKey ||
        obj.name === targetKey ||
        obj.code === targetKey
      ) {
        return obj;
      }
      if (obj.data !== undefined) {
        const found = findItem(obj.data);
        if (found) return found;
      }
      if (obj[targetKey] !== undefined) {
        const val = obj[targetKey];
        if (typeof val === "object" && val !== null) {
          return {
            key: targetKey,
            value: val.value ?? val.settingValue ?? val.val ?? "",
            description: val.description ?? val.desc ?? "",
          };
        }
        return {
          key: targetKey,
          value: String(val),
          description: obj.description ?? "",
        };
      }
    }
    return null;
  };

  const item = findItem(res);
  if (item) {
    return {
      key: String(item.key ?? targetKey),
      value: String(item.value ?? item.settingValue ?? item.val ?? ""),
      description: String(item.description ?? item.desc ?? ""),
    };
  }

  return { key: targetKey, value: "", description: "" };
};

interface AstrologyCommissionBannerProps {
  onCommissionLoaded?: (value: string, description: string) => void;
  onCommissionUpdated?: (value: string, description: string) => void;
}

export const AstrologyCommissionBanner: React.FC<
  AstrologyCommissionBannerProps
> = ({ onCommissionLoaded, onCommissionUpdated }) => {
  const [platformCommission, setPlatformCommission] = useState<string>("");
  const [platformDescription, setPlatformDescription] = useState<string>("");
  const [loadingCommission, setLoadingCommission] = useState<boolean>(true);
  const [isCommissionModalOpen, setIsCommissionModalOpen] =
    useState<boolean>(false);
  const [inputCommissionValue, setInputCommissionValue] = useState<string>("");
  const [inputCommissionDesc, setInputCommissionDesc] = useState<string>("");
  const [isSavingCommission, setIsSavingCommission] = useState<boolean>(false);
  const { showSnackbar } = useSnackbarStore();

  const fetchPlatformCommission = useCallback(async () => {
    try {
      setLoadingCommission(true);
      const res = await getPlatformSettingsAPI();
      const parsed = parsePlatformSetting(
        res,
        "ASTROLOGY_COMMISSION_PERCENTAGE",
      );
      if (parsed.value !== "") {
        setPlatformCommission(parsed.value);
      }
      setPlatformDescription(parsed.description || "");
      if (onCommissionLoaded) {
        onCommissionLoaded(parsed.value, parsed.description || "");
      }
    } catch (error) {
      console.error("Failed to fetch platform setting:", error);
    } finally {
      setLoadingCommission(false);
    }
  }, [onCommissionLoaded]);

  useEffect(() => {
    fetchPlatformCommission();
  }, [fetchPlatformCommission]);

  const handleOpenCommissionModal = () => {
    setInputCommissionValue(platformCommission || "");
    setInputCommissionDesc(platformDescription || "");
    setIsCommissionModalOpen(true);
  };

  const handleSaveCommission = async () => {
    const trimmedVal = inputCommissionValue.trim();
    const numVal = Number(trimmedVal);
    if (!trimmedVal || isNaN(numVal) || numVal < 0 || numVal > 100) {
      showSnackbar(
        "Please enter a valid commission percentage between 0 and 100",
        "error",
      );
      return;
    }

    setIsSavingCommission(true);
    try {
      const payload = {
        key: "ASTROLOGY_COMMISSION_PERCENTAGE",
        value: trimmedVal,
        description: inputCommissionDesc.trim() || platformDescription || "",
      };

      await upsertPlatformSettingAPI(payload);
      showSnackbar(
        "Platform commission percentage updated successfully!",
        "success",
      );
      setPlatformCommission(payload.value);
      setPlatformDescription(payload.description);
      setIsCommissionModalOpen(false);

      if (onCommissionUpdated) {
        onCommissionUpdated(payload.value, payload.description);
      }

      await fetchPlatformCommission();
    } catch (error: any) {
      console.error("Failed to update platform setting:", error);
      showSnackbar(
        error?.response?.data?.message ||
          "Failed to update platform commission percentage",
        "error",
      );
    } finally {
      setIsSavingCommission(false);
    }
  };

  return (
    <>
      {/* Top Banner: Global Astrology Platform Commission */}
      <Box
        sx={{
          p: { xs: 2, sm: 2.5 },
          borderRadius: { xs: "14px", sm: "16px" },
          background: "linear-gradient(135deg, #ffffff 0%, #fff7ed 100%)",
          border: "1px solid #fed7aa",
          boxShadow: "0 2px 10px rgba(249, 115, 22, 0.05)",
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "space-between",
          gap: { xs: 2, sm: 2.5 },
        }}
      >
        {/* Left side: Icon + Title + Description */}
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            gap: 1.5,
            flex: 1,
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              width: { xs: 40, sm: 46 },
              height: { xs: 40, sm: 46 },
              borderRadius: "12px",
              background: `linear-gradient(135deg, ${COLORS.PRIMARY} 0%, #f97316 100%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              boxShadow: "0 3px 10px rgba(234, 88, 12, 0.22)",
              flexShrink: 0,
              mt: 0.2,
            }}
          >
            <PercentIcon sx={{ fontSize: { xs: 20, sm: 22 } }} />
          </Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 0.3,
              minWidth: 0,
            }}
          >
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: { xs: "1rem", sm: "1.15rem" },
                color: "#0f172a",
              }}
            >
              Platform Commission Setting
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "0.8rem", sm: "0.86rem" },
                color: "#475569",
                lineHeight: 1.45,
                wordBreak: "break-word",
              }}
            >
              {loadingCommission ? (
                <CircularProgress size={14} sx={{ color: COLORS.PRIMARY }} />
              ) : (
                platformDescription ||
                "Astrology platform commission percentage"
              )}
            </Typography>
          </Box>
        </Box>

        {/* Right side: Clean Commission Percentage Label & Value + Update Button */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: { xs: 2, sm: 2.5 },
            flexShrink: 0,
            alignSelf: { xs: "stretch", sm: "auto" },
            justifyContent: { xs: "space-between", sm: "flex-end" },
          }}
        >
          <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "0.72rem",
                fontWeight: 700,
                color: "#64748b",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Commission
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                fontSize: { xs: "1.35rem", sm: "1.65rem" },
                color: COLORS.PRIMARY,
                lineHeight: 1.1,
              }}
            >
              {loadingCommission ? (
                <CircularProgress size={18} sx={{ color: COLORS.PRIMARY }} />
              ) : (
                `${platformCommission || "0"}%`
              )}
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<EditIcon sx={{ fontSize: "16px !important" }} />}
            onClick={handleOpenCommissionModal}
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 600,
              fontSize: { xs: "12px", sm: "13px" },
              textTransform: "none",
              borderRadius: "8px",
              height: { xs: "34px", sm: "36px" },
              px: { xs: 2, sm: 2.5 },
              bgcolor: COLORS.PRIMARY,
              boxShadow: "none",
              whiteSpace: "nowrap",
              "&:hover": {
                bgcolor: "#e05600",
                boxShadow: "none",
              },
            }}
          >
            Update Commission
          </Button>
        </Box>
      </Box>

      {/* Modal Dialog for updating commission */}
      <Dialog
        open={isCommissionModalOpen}
        onClose={() => !isSavingCommission && setIsCommissionModalOpen(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              borderRadius: "16px",
              border: "1px solid #EFE6D5",
              overflow: "hidden",
              m: { xs: 2, sm: "auto" },
              width: { xs: "calc(100% - 32px)", sm: "100%" },
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: "#FAF4EE",
            px: { xs: 2.5, sm: 3 },
            py: { xs: 1.8, sm: 2 },
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #EFE6D5",
          }}
        >
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#2C1810",
              fontSize: { xs: "15px", sm: "17px" },
            }}
          >
            Update Astrology Commission
          </Typography>
          <IconButton
            onClick={() => setIsCommissionModalOpen(false)}
            size="small"
            disabled={isSavingCommission}
            sx={{
              color: "#8C7E74",
              "&:hover": { bgcolor: "#EFE6D5", color: "#2C1810" },
            }}
          >
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </DialogTitle>

        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
            px: { xs: 2.5, sm: 3 },
            pt: { xs: "22px !important", sm: "26px !important" },
            pb: { xs: "20px !important", sm: "24px !important" },
          }}
        >
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: "12.5px", sm: "13px" },
              color: "#64748B",
              lineHeight: 1.5,
              mb: 0.5,
            }}
          >
            Configure the platform commission percentage deducted for astrology
            consultations.
          </Typography>

          <TextField
            size="small"
            fullWidth
            label="Commission Percentage (%) *"
            value={inputCommissionValue}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === "") {
                setInputCommissionValue("");
                return;
              }
              const sanitized = raw.replace(/[^0-9.]/g, "");
              const parts = sanitized.split(".");
              if (parts.length > 2) return;
              const num = Number(sanitized);
              if (isNaN(num) || num > 100 || num < 0) return;
              setInputCommissionValue(sanitized);
            }}
            onKeyDown={(e) => {
              if (
                e.key === "-" ||
                e.key === "e" ||
                e.key === "E" ||
                e.key === "+"
              ) {
                e.preventDefault();
              }
            }}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <PercentIcon sx={{ color: COLORS.PRIMARY, fontSize: 18 }} />
                  </InputAdornment>
                ),
              },
            }}
            placeholder="e.g. 25"
            helperText="Enter commission percentage (0 - 100%)"
            sx={modalFieldSx}
          />

          <TextField
            size="small"
            fullWidth
            label="Description"
            multiline
            rows={2.5}
            value={inputCommissionDesc}
            onChange={(e) => setInputCommissionDesc(e.target.value)}
            placeholder="e.g. Astrology platform commission percentage"
            helperText="Brief note explaining this commission setting"
            sx={modalFieldSx}
          />
        </DialogContent>

        <DialogActions
          sx={{
            px: { xs: 2.5, sm: 3 },
            py: { xs: 1.8, sm: 2 },
            borderTop: "1px solid #EFE6D5",
            bgcolor: "#FAF4EE",
            gap: 1.5,
          }}
        >
          <Button
            onClick={() => setIsCommissionModalOpen(false)}
            disabled={isSavingCommission}
            sx={{
              fontFamily: FONTS.OUTFIT,
              textTransform: "none",
              color: "#64748B",
              fontSize: { xs: "12.5px", sm: "13px" },
              fontWeight: 600,
              border: "1px solid #CBD5E1",
              borderRadius: "8px",
              height: "36px",
              px: 2.5,
              "&:hover": { bgcolor: "#F1F5F9", borderColor: "#94A3B8" },
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveCommission}
            disabled={isSavingCommission || !inputCommissionValue.trim()}
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: { xs: "12.5px", sm: "13px" },
              textTransform: "none",
              borderRadius: "8px",
              height: "36px",
              px: 3,
              bgcolor: COLORS.PRIMARY,
              boxShadow: "none",
              "&:hover": { bgcolor: "#E05600", boxShadow: "none" },
            }}
          >
            {isSavingCommission ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              "Save Changes"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
