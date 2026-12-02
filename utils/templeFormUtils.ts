import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";

export const labelSx = {
  fontSize: { xs: "11px", sm: "11.5px" },
  fontWeight: 700,
  letterSpacing: "0.4px",
  color: "#334155",
  textTransform: "uppercase" as const,
  mb: 0.6,
  display: "flex",
  alignItems: "center",
  gap: 0.5,
};

export const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    bgcolor: "#FFFFFF",
    fontSize: { xs: "13px", sm: "14px" },
    fontFamily: FONTS.OUTFIT,
    "&:not(.MuiInputBase-multiline)": {
      minHeight: { xs: "40px", sm: "44px" },
    },
    "&.MuiInputBase-sizeSmall:not(.MuiInputBase-multiline)": {
      minHeight: { xs: "38px", sm: "40px" },
    },
    "&.MuiInputBase-multiline": {
      py: { xs: 1.1, sm: 1.25 },
      px: { xs: 1.5, sm: 1.75 },
    },
    "&.MuiAutocomplete-inputRoot": {
      py: { xs: "3px !important", sm: "4px !important" },
      px: { xs: "10px !important", sm: "12px !important" },
      minHeight: { xs: "40px", sm: "44px" },
    },
    "&.MuiInputBase-sizeSmall.MuiAutocomplete-inputRoot": {
      minHeight: { xs: "38px", sm: "40px" },
      py: "2.5px !important",
      px: { xs: "9px !important", sm: "10px !important" },
    },
    "& .MuiSelect-select": {
      fontFamily: FONTS.OUTFIT,
      fontSize: { xs: "13px", sm: "14px" },
      color: "#1E293B",
      display: "flex",
      alignItems: "center",
      py: { xs: "8px !important", sm: "8.5px !important" },
      px: { xs: "11px !important", sm: "12px !important" },
    },
    "& fieldset": { borderColor: "#E2E8F0" },
    "&:hover fieldset": { borderColor: COLORS.PRIMARY },
    "&.Mui-focused fieldset": { borderColor: COLORS.PRIMARY },
  },
  "& .MuiInputBase-input:not(textarea):not(.MuiAutocomplete-input)": {
    py: { xs: "9px", sm: "10.5px" },
    px: { xs: "12px", sm: "14px" },
    fontSize: { xs: "13px", sm: "14px" },
    lineHeight: 1.35,
    color: "#1E293B",
    "&::placeholder": { color: "#94A3B8", opacity: 1 },
  },
  "& .MuiInputBase-sizeSmall .MuiInputBase-input:not(textarea):not(.MuiAutocomplete-input)": {
    py: { xs: "7.5px", sm: "8.5px" },
    px: { xs: "11px", sm: "12px" },
  },
  "& .MuiAutocomplete-input": {
    py: "5px !important",
    px: "4px !important",
    fontSize: { xs: "13px", sm: "14px" },
    color: "#1E293B",
    "&::placeholder": { color: "#94A3B8", opacity: 1 },
  },
  "& textarea.MuiInputBase-input": {
    p: 0,
    fontSize: { xs: "13px", sm: "14px" },
    lineHeight: 1.5,
    color: "#1E293B",
    "&::placeholder": { color: "#94A3B8", opacity: 1 },
  },
};

// Helper: formats "06:00" to "06:00:00" for backend
export const formatTimeToSeconds = (timeStr?: string): string => {
  if (!timeStr) return "";
  const trimmed = timeStr.trim();
  if (/^\d{2}:\d{2}:\d{2}$/.test(trimmed)) return trimmed;
  if (/^\d{2}:\d{2}$/.test(trimmed)) return `${trimmed}:00`;
  return trimmed;
};

// Helper: formats "06:00:00" to "06:00" for HTML <input type="time" />
export const formatSecondsToTimeInput = (timeStr?: string): string => {
  if (!timeStr) return "";
  const trimmed = timeStr.trim();
  if (/^\d{2}:\d{2}:\d{2}$/.test(trimmed)) return trimmed.slice(0, 5);
  return trimmed;
};
