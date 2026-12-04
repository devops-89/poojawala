"use client";

import React, { useState } from "react";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import { IconButton, InputAdornment, Popover, SxProps, TextField, Theme } from "@mui/material";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import moment from "moment";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";

interface ManualDateFieldProps {
  label: string;
  value: string; // YYYY-MM-DD or ""
  onChange: (nextIsoDate: string) => void;
  maxDate?: string; // YYYY-MM-DD
  sx?: SxProps<Theme>;
}

const formatIsoToDisplay = (isoDate: string): string => {
  if (!isoDate) return "";
  const m = moment(isoDate, "YYYY-MM-DD", true);
  return m.isValid() ? m.format("DD/MM/YYYY") : "";
};

const autoFormatDateDigits = (rawValue: string): string => {
  const digits = rawValue.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

/**
 * Date input supporting both direct manual keyboard entry (DD/MM/YYYY) and calendar popup selection.
 */
export default function ManualDateField({
  label,
  value,
  onChange,
  maxDate,
  sx,
}: ManualDateFieldProps) {
  // Tie draft text/error to the last synced prop value so external prop updates reset cleanly without an effect.
  const [draftState, setDraftState] = useState<{
    syncedValue: string;
    text: string;
    error: string;
  }>(() => ({
    syncedValue: value,
    text: formatIsoToDisplay(value),
    error: "",
  }));
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const isSynced = draftState.syncedValue === value;
  const inputValue = isSynced ? draftState.text : formatIsoToDisplay(value);
  const errorMsg = isSynced ? draftState.error : "";

  const maxMoment = maxDate ? moment(maxDate, "YYYY-MM-DD", true) : undefined;

  const validateAndSync = (nextText: string) => {
    if (!nextText.trim()) {
      setDraftState({ syncedValue: "", text: nextText, error: "" });
      onChange("");
      return;
    }

    if (nextText.length < 10) {
      setDraftState({ syncedValue: value, text: nextText, error: "" });
      return;
    }

    const parsed = moment(nextText, "DD/MM/YYYY", true);
    if (!parsed.isValid()) {
      setDraftState({
        syncedValue: value,
        text: nextText,
        error: "Enter a valid date in DD/MM/YYYY format",
      });
      return;
    }

    if (maxMoment?.isValid() && parsed.isAfter(maxMoment, "day")) {
      setDraftState({
        syncedValue: value,
        text: nextText,
        error: `Date cannot be after ${maxMoment.format("DD/MM/YYYY")}`,
      });
      return;
    }

    const nextIso = parsed.format("YYYY-MM-DD");
    setDraftState({ syncedValue: nextIso, text: nextText, error: "" });
    onChange(nextIso);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Allow users to clear/backspace slash smoothly without getting stuck
    const nextFormatted =
      raw.length < inputValue.length && inputValue.endsWith("/")
        ? raw.replace(/\/$/, "")
        : autoFormatDateDigits(raw);

    validateAndSync(nextFormatted);
  };

  const handleBlur = () => {
    if (!inputValue.trim()) {
      setDraftState({ syncedValue: "", text: "", error: "" });
      onChange("");
      return;
    }
    if (inputValue.length < 10) {
      setDraftState({
        syncedValue: value,
        text: inputValue,
        error: "Enter complete date in DD/MM/YYYY format",
      });
    }
  };

  const handleCalendarChange = (newValue: moment.Moment | null) => {
    if (newValue && newValue.isValid()) {
      const nextIso = newValue.format("YYYY-MM-DD");
      setDraftState({
        syncedValue: nextIso,
        text: newValue.format("DD/MM/YYYY"),
        error: "",
      });
      onChange(nextIso);
      setAnchorEl(null);
    }
  };

  const pickerValue = value ? moment(value, "YYYY-MM-DD", true) : null;

  return (
    <>
      <TextField
        fullWidth
        label={label}
        placeholder="DD/MM/YYYY"
        value={inputValue}
        onChange={handleTextChange}
        onBlur={handleBlur}
        error={Boolean(errorMsg)}
        helperText={errorMsg || undefined}
        sx={sx}
        slotProps={{
          htmlInput: {
            maxLength: 10,
            inputMode: "numeric",
          },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  aria-label="Open calendar"
                  onClick={(e) => setAnchorEl(e.currentTarget)}
                  edge="end"
                  sx={{ color: "#64748B", "&:hover": { color: COLORS.PRIMARY } }}
                >
                  <CalendarTodayOutlinedIcon sx={{ fontSize: 19 }} />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.75,
              borderRadius: "16px",
              border: "1px solid #EFE6D5",
              boxShadow: "0 12px 32px rgba(44, 24, 16, 0.14)",
              fontFamily: FONTS.OUTFIT,
            },
          },
        }}
      >
        <LocalizationProvider dateAdapter={AdapterMoment}>
          <DateCalendar
            value={pickerValue && pickerValue.isValid() ? pickerValue : null}
            maxDate={maxMoment?.isValid() ? maxMoment : undefined}
            onChange={handleCalendarChange}
            sx={{
              "& .MuiPickersDay-root.Mui-selected": {
                bgcolor: COLORS.PRIMARY,
                "&:hover": { bgcolor: COLORS.PRIMARY_DARK },
              },
            }}
          />
        </LocalizationProvider>
      </Popover>
    </>
  );
}
