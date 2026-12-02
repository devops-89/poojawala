"use client";
import React from "react";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import {
  Box,
  Button,
  Divider,
  IconButton,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import moment from "moment";
import { inputSx, labelSx } from "@/utils/templeFormUtils";

const parseTimeValue = (val?: string) => {
  if (!val) return null;
  const parsed = moment(
    val.trim(),
    ["HH:mm:ss", "HH:mm", "H:mm:ss", "H:mm", "hh:mm A", "h:mm A"],
    true
  );
  return parsed.isValid() ? parsed : null;
};

const getTimePickerFieldSx = (compact = false) => ({
  width: "100%",
  "& .MuiOutlinedInput-root, & .MuiPickersOutlinedInput-root": {
    borderRadius: "10px",
    bgcolor: "#FFFFFF",
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "13px", sm: "14px" },
    minHeight: compact ? { xs: "38px", sm: "40px" } : { xs: "40px", sm: "44px" },
    height: compact ? { xs: "38px", sm: "40px" } : { xs: "40px", sm: "44px" },
    "& fieldset, & .MuiPickersOutlinedInput-notchedOutline": {
      borderColor: "#E2E8F0",
    },
    "&:hover fieldset, &:hover .MuiPickersOutlinedInput-notchedOutline": {
      borderColor: COLORS.PRIMARY,
    },
    "&.Mui-focused fieldset, &.Mui-focused .MuiPickersOutlinedInput-notchedOutline": {
      borderColor: COLORS.PRIMARY,
    },
  },
  "& .MuiPickersSectionList-root": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "13px", sm: "14px" },
    color: "#1E293B",
    py: "0 !important",
  },
  "& .MuiInputBase-input": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "13px", sm: "14px" },
    color: "#1E293B",
    py: compact ? { xs: "7.5px", sm: "8.5px" } : { xs: "9px", sm: "10.5px" },
  },
});

const getTimePickerSlotProps = (name?: string, onBlur?: any, compact = false) => ({
  textField: {
    name,
    fullWidth: true,
    size: compact ? "small" : "medium",
    variant: "outlined",
    onBlur,
    sx: getTimePickerFieldSx(compact),
  } as any,
  openPickerButton: {
    size: "small" as const,
    sx: {
      p: 0.5,
      color: "#64748B",
      "& .MuiSvgIcon-root": { fontSize: { xs: "18px", sm: "20px" } },
      "&:hover": { color: COLORS.PRIMARY, bgcolor: "#FFF7ED" },
    },
  },
  popper: {
    sx: {
      zIndex: 1400,
      "& .MuiPaper-root": {
        borderRadius: "14px",
        border: "1px solid #EFEAE3",
        boxShadow: "0 12px 30px rgba(44, 24, 16, 0.14)",
        fontFamily: FONTS.OUTFIT,
        "& .MuiMultiSectionDigitalClockSection-item.Mui-selected": {
          bgcolor: `${COLORS.PRIMARY} !important`,
          color: "#FFFFFF !important",
          borderRadius: "8px",
        },
        "& .MuiButton-root": {
          color: COLORS.PRIMARY,
          fontFamily: FONTS.OUTFIT,
          fontWeight: 700,
          textTransform: "none",
        },
      },
    },
  },
  dialog: {
    sx: {
      "& .MuiDialog-paper": {
        borderRadius: "16px",
        border: "1px solid #EFEAE3",
        overflow: "hidden",
        outline: "none !important",
        "&:focus, &:focus-visible": { outline: "none !important" },
      },
      "& .MuiClock-pin, & .MuiClockPointer-root": {
        bgcolor: COLORS.PRIMARY,
      },
      "& .MuiClockPointer-thumb": {
        bgcolor: COLORS.PRIMARY,
        borderColor: COLORS.PRIMARY,
      },
      "& .MuiPickersToolbar-root .Mui-selected": {
        color: COLORS.PRIMARY,
      },
      "& .MuiDialogActions-root .MuiButton-root": {
        color: COLORS.PRIMARY,
        fontFamily: FONTS.OUTFIT,
        fontWeight: 700,
        textTransform: "none",
      },
    },
  },
});

export interface AartiItem {
  id?: number | string;
  name: string;
  time: string;
  description?: string;
  isDeleted?: boolean;
}

interface TempleTimingsSectionProps {
  formik: any;
  aartis: AartiItem[];
  onAddAarti: () => void;
  onRemoveAarti: (index: number) => void;
  onAartiChange: (index: number, field: keyof AartiItem, value: string) => void;
}

export default function TempleTimingsSection({
  formik,
  aartis,
  onAddAarti,
  onRemoveAarti,
  onAartiChange,
}: TempleTimingsSectionProps) {
  return (
    <LocalizationProvider dateAdapter={AdapterMoment}>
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
            bgcolor: "#FFF7ED",
            color: "#EA580C",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <AccessTimeIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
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
          2. Timings & Seva Offerings
        </Typography>
      </Box>

      <Divider sx={{ my: { xs: 0, sm: 0.5 } }} />

      {/* Opening & Closing Times Container Box */}
      <Box
        sx={{
          p: { xs: 1.75, sm: 2.5 },
          borderRadius: "14px",
          border: "1px solid #FEF3C7",
          bgcolor: "#FFFDF6",
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          gap: { xs: 1.75, sm: 3 },
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography
            sx={{
              fontSize: "12px",
              fontWeight: 700,
              color: "#92400E",
              mb: 0.75,
            }}
          >
            Opening Time
          </Typography>
          <TimePicker
            ampm
            minutesStep={5}
            format="hh:mm A"
            value={parseTimeValue(formik.values.openingTime)}
            onChange={(newValue) => {
              const formatted =
                newValue && newValue.isValid() ? newValue.format("HH:mm") : "";
              formik.setFieldValue("openingTime", formatted);
            }}
            slotProps={getTimePickerSlotProps("openingTime", formik.handleBlur)}
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography
            sx={{
              fontSize: "12px",
              fontWeight: 700,
              color: "#92400E",
              mb: 0.75,
            }}
          >
            Closing Time
          </Typography>
          <TimePicker
            ampm
            minutesStep={5}
            format="hh:mm A"
            value={parseTimeValue(formik.values.closingTime)}
            onChange={(newValue) => {
              const formatted =
                newValue && newValue.isValid() ? newValue.format("HH:mm") : "";
              formik.setFieldValue("closingTime", formatted);
            }}
            slotProps={getTimePickerSlotProps("closingTime", formik.handleBlur)}
          />
        </Box>
      </Box>

      {/* Daily Aarti Schedule */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 1 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography sx={labelSx}>DAILY AARTI SCHEDULE</Typography>
          <Button
            startIcon={<AddIcon fontSize="small" />}
            onClick={onAddAarti}
            size="small"
            sx={{
              color: "#EA580C",
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              textTransform: "none",
              fontSize: "13px",
              "&:hover": { bgcolor: "#FFF7ED" },
            }}
          >
            Add Aarti
          </Button>
        </Box>

        {aartis.map((aarti, index) => (
          <Box
            key={index}
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: { xs: "stretch", sm: "center" },
              gap: { xs: 1.25, sm: 1.5 },
              p: { xs: 1.5, sm: 1.25 },
              borderRadius: "12px",
              border: "1px solid #E2E8F0",
              bgcolor: "#F8FAFC",
            }}
          >
            <Box
              sx={{
                display: { xs: "flex", sm: "none" },
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#64748B",
                }}
              >
                Aarti #{index + 1}
              </Typography>
              <IconButton
                size="small"
                onClick={() => onRemoveAarti(index)}
                disabled={aartis.length === 1 && !aarti.name && !aarti.time && !aarti.id}
                sx={{
                  color: "#94A3B8",
                  "&:hover": { color: "#DC2626", bgcolor: "#FEE2E2" },
                }}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Box>
            <TextField
              placeholder="Aarti Name, e.g. Mangala Aarti"
              value={aarti.name}
              onChange={(e) => onAartiChange(index, "name", e.target.value)}
              size="small"
              sx={{ flex: 2, width: { xs: "100%", sm: "auto" }, ...inputSx }}
            />
            <Box sx={{ flex: 1.4, width: { xs: "100%", sm: "auto" } }}>
              <TimePicker
                ampm
                minutesStep={5}
                format="hh:mm A"
                value={parseTimeValue(aarti.time)}
                onChange={(newValue) => {
                  const formatted =
                    newValue && newValue.isValid() ? newValue.format("HH:mm") : "";
                  onAartiChange(index, "time", formatted);
                }}
                slotProps={getTimePickerSlotProps(undefined, undefined, true)}
              />
            </Box>
            <TextField
              placeholder="Description (optional)"
              value={aarti.description || ""}
              onChange={(e) =>
                onAartiChange(index, "description", e.target.value)
              }
              size="small"
              sx={{ flex: 2, width: { xs: "100%", sm: "auto" }, ...inputSx }}
            />
            <IconButton
              size="small"
              onClick={() => onRemoveAarti(index)}
              disabled={aartis.length === 1 && !aarti.name && !aarti.time && !aarti.id}
              sx={{
                display: { xs: "none", sm: "inline-flex" },
                color: "#94A3B8",
                "&:hover": { color: "#DC2626", bgcolor: "#FEE2E2" },
              }}
            >
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </Box>
        ))}

        {aartis.length === 0 && (
          <Box
            sx={{
              p: 2.5,
              borderRadius: "12px",
              border: "1px dashed #E2E8F0",
              bgcolor: "#F8FAFC",
              textAlign: "center",
            }}
          >
            <Typography
              sx={{
                fontSize: "13px",
                fontFamily: FONTS.OUTFIT,
                color: "#94A3B8",
              }}
            >
              No aartis scheduled. Click &quot;+ Add Aarti&quot; above to add one.
            </Typography>
          </Box>
        )}
      </Box>
    </Paper>
    </LocalizationProvider>
  );
}
