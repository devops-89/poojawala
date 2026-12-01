"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import {
  Box,
  FormControlLabel,
  Grid,
  Switch,
  Typography,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import moment from "moment";
import React from "react";

interface ServiceAvailabilityFieldsProps {
  values: {
    requiresVenue: boolean;
    isActive?: boolean;
    isUpcomingFestival: boolean;
    festivalStartDate: string;
    festivalEndDate: string;
    isOnline?: boolean;
    isOffline?: boolean;
  };
  errors: Record<string, any>;
  touched: Record<string, any>;
  handleChange: React.ChangeEventHandler<HTMLInputElement>;
  handleBlur: React.FocusEventHandler<HTMLInputElement>;
  setFieldValue?: (field: string, value: any, shouldValidate?: boolean) => void;
  showStatusSwitch?: boolean;
}

export default function ServiceAvailabilityFields({
  values,
  errors,
  touched,
  handleChange,
  handleBlur,
  setFieldValue,
}: ServiceAvailabilityFieldsProps) {
  const isOnline = Boolean(values.isOnline);
  const isOffline = Boolean(values.isOffline);
  const hasModeError = (!isOnline && !isOffline) || (isOnline && isOffline);

  const handleSelectMode = (mode: "online" | "offline") => {
    if (setFieldValue) {
      if (mode === "online") {
        setFieldValue("isOnline", true, true);
        setFieldValue("isOffline", false, true);
        setFieldValue("requiresVenue", false, false);
      } else {
        setFieldValue("isOnline", false, true);
        setFieldValue("isOffline", true, true);
      }
    }
  };

  return (
    <Grid size={{ xs: 12 }}>
      <Box
        sx={{
          border: "1px solid #e2e8f0",
          borderRadius: { xs: "12px", sm: "16px" },
          p: { xs: 2, sm: 3 },
          bgcolor: "#f8fafc",
        }}
      >
        <Box sx={{ mb: 2 }}>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              color: "#1e293b",
              fontSize: { xs: "0.98rem", sm: "1.05rem" },
              mb: 0.5,
            }}
          >
            Service Mode & Availability
          </Typography>
          <Typography sx={{ fontSize: { xs: "0.8rem", sm: "0.85rem" }, color: "#64748b" }}>
            Select whether this ritual is conducted Online (virtual) or Offline (in-person).
          </Typography>
        </Box>

        {/* Note Callout */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            p: { xs: 1.2, sm: 1.5 },
            px: { xs: 1.5, sm: 2 },
            mb: 2.5,
            bgcolor: "#fff7ed",
            border: "1px solid #ffedd5",
            borderRadius: "10px",
          }}
        >
          <InfoOutlinedIcon sx={{ fontSize: 19, color: "#ea580c", flexShrink: 0 }} />
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: "0.8rem", sm: "0.86rem" },
              fontWeight: 600,
              color: "#9a3412",
            }}
          >
            Note: You can select only one service mode — either Online Mode or Offline Mode.
          </Typography>
        </Box>

        {/* Mode & Availability Switches */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: { xs: 1.5, sm: 3 }, alignItems: "center" }}>
          <FormControlLabel
            control={
              <Switch
                name="isOnline"
                checked={isOnline}
                onChange={() => handleSelectMode("online")}
                sx={{
                  "& .MuiSwitch-switchBase.Mui-checked": {
                    color: COLORS.PRIMARY,
                  },
                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                    backgroundColor: COLORS.PRIMARY,
                  },
                }}
              />
            }
            label={
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: isOnline ? 700 : 500,
                  color: isOnline ? "#ea580c" : "#475569",
                }}
              >
                Online Mode
              </Typography>
            }
          />

          <FormControlLabel
            control={
              <Switch
                name="isOffline"
                checked={isOffline}
                onChange={() => handleSelectMode("offline")}
                sx={{
                  "& .MuiSwitch-switchBase.Mui-checked": {
                    color: COLORS.PRIMARY,
                  },
                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                    backgroundColor: COLORS.PRIMARY,
                  },
                }}
              />
            }
            label={
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: isOffline ? 700 : 500,
                  color: isOffline ? "#ea580c" : "#475569",
                }}
              >
                Offline Mode
              </Typography>
            }
          />

          {isOffline && (
            <FormControlLabel
              control={
                <Switch
                  name="requiresVenue"
                  checked={Boolean(values.requiresVenue)}
                  onChange={handleChange}
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": {
                      color: COLORS.PRIMARY,
                    },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                      backgroundColor: COLORS.PRIMARY,
                    },
                  }}
                />
              }
              label={
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 600,
                    color: "#475569",
                  }}
                >
                  Requires Venue
                </Typography>
              }
            />
          )}

          <FormControlLabel
            control={
              <Switch
                name="isUpcomingFestival"
                checked={Boolean(values.isUpcomingFestival)}
                onChange={(e) => {
                  handleChange(e);
                  if (!e.target.checked && setFieldValue) {
                    setFieldValue("festivalStartDate", "");
                    setFieldValue("festivalEndDate", "");
                  }
                }}
                sx={{
                  "& .MuiSwitch-switchBase.Mui-checked": {
                    color: COLORS.PRIMARY,
                  },
                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                    backgroundColor: COLORS.PRIMARY,
                  },
                }}
              />
            }
            label={
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  color: "#475569",
                }}
              >
                Upcoming Festival
              </Typography>
            }
          />
        </Box>

        {/* Mode validation error */}
        {hasModeError && (touched.isOnline || touched.isOffline) && (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              color: "#d32f2f",
              fontSize: "0.82rem",
              fontWeight: 600,
              mt: 1.5,
            }}
          >
            {errors.isOnline ||
              errors.isOffline ||
              "Please select exactly one service mode: Online or Offline."}
          </Typography>
        )}

        {values.isUpcomingFestival && (
          <LocalizationProvider dateAdapter={AdapterMoment}>
            <Grid container spacing={3} sx={{ mt: 2 }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <DateTimePicker
                  label="Festival Start Date *"
                  format="DD/MM/YYYY hh:mm A"
                  value={
                    values.festivalStartDate && moment(values.festivalStartDate).isValid()
                      ? moment(values.festivalStartDate)
                      : null
                  }
                  disablePast
                  minDateTime={moment()}
                  onChange={(newValue: any) => {
                    if (setFieldValue) {
                      const startIso = newValue && newValue.isValid() ? newValue.toISOString() : "";
                      setFieldValue("festivalStartDate", startIso, true);
                      if (values.festivalEndDate) {
                        setFieldValue("festivalEndDate", values.festivalEndDate, true);
                      }
                    }
                  }}
                  slotProps={{
                    textField: {
                      name: "festivalStartDate",
                      fullWidth: true,
                      onBlur: handleBlur,
                      variant: "outlined",
                      error:
                        touched.festivalStartDate &&
                        Boolean(errors.festivalStartDate),
                      helperText:
                        touched.festivalStartDate && errors.festivalStartDate,
                      sx: {
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "12px",
                          bgcolor: "white",
                        },
                      },
                    } as any,
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <DateTimePicker
                  label="Festival End Date *"
                  format="DD/MM/YYYY hh:mm A"
                  value={
                    values.festivalEndDate && moment(values.festivalEndDate).isValid()
                      ? moment(values.festivalEndDate)
                      : null
                  }
                  disablePast
                  minDateTime={
                    values.festivalStartDate && moment(values.festivalStartDate).isValid()
                      ? moment(values.festivalStartDate).clone().add(1, "minute")
                      : moment().clone().add(1, "minute")
                  }
                  onChange={(newValue: any) => {
                    if (setFieldValue) {
                      setFieldValue(
                        "festivalEndDate",
                        newValue && newValue.isValid() ? newValue.toISOString() : "",
                        true
                      );
                    }
                  }}
                  slotProps={{
                    textField: {
                      name: "festivalEndDate",
                      fullWidth: true,
                      onBlur: handleBlur,
                      variant: "outlined",
                      error:
                        touched.festivalEndDate &&
                        Boolean(errors.festivalEndDate),
                      helperText:
                        touched.festivalEndDate && errors.festivalEndDate,
                      sx: {
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "12px",
                          bgcolor: "white",
                        },
                      },
                    } as any,
                  }}
                />
              </Grid>
            </Grid>
          </LocalizationProvider>
        )}
      </Box>
    </Grid>
  );
}
