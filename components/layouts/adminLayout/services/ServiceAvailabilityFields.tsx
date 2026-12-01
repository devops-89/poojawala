"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import {
  Box,
  Grid,
  Switch,
  Typography,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import moment from "moment";
import React from "react";
import { adminFieldSx } from "./ServiceBasicFields";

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

  const getToggleCardSx = (active: boolean) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 1,
    width: "100%",
    minWidth: 0,
    boxSizing: "border-box",
    px: { xs: 1.5, sm: 1.75 },
    py: { xs: 0.85, sm: 0.9 },
    borderRadius: "10px",
    bgcolor: active ? "#FFF7ED" : "#FFFFFF",
    border: active ? "1.5px solid #FF6200" : "1px solid #E2E8F0",
    cursor: "pointer",
    transition: "all 0.2s ease",
  });

  const switchSx = {
    "& .MuiSwitch-switchBase.Mui-checked": {
      color: COLORS.PRIMARY,
    },
    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
      backgroundColor: COLORS.PRIMARY,
    },
  };

  return (
    <Grid size={{ xs: 12 }}>
      <Box
        sx={{
          border: "1px solid #e2e8f0",
          borderRadius: { xs: "14px", sm: "16px" },
          p: { xs: 2.25, sm: 3 },
          bgcolor: "#f8fafc",
        }}
      >
        <Box sx={{ mb: { xs: 2, sm: 2.25 } }}>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              color: "#1e293b",
              fontSize: { xs: "1rem", sm: "1.05rem" },
              mb: 0.5,
            }}
          >
            Service Mode & Availability
          </Typography>
          <Typography sx={{ fontSize: { xs: "0.8rem", sm: "0.85rem" }, color: "#64748b", fontFamily: FONTS.OUTFIT, lineHeight: 1.45 }}>
            Select whether this ritual is conducted Online (virtual) or Offline (in-person).
          </Typography>
        </Box>

        {/* Note Callout */}
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            gap: 1.25,
            p: { xs: 1.35, sm: 1.5 },
            px: { xs: 1.6, sm: 2 },
            mb: { xs: 2.25, sm: 2.5 },
            bgcolor: "#fff7ed",
            border: "1px solid #ffedd5",
            borderRadius: "10px",
          }}
        >
          <InfoOutlinedIcon sx={{ fontSize: { xs: 18, sm: 19 }, color: "#ea580c", flexShrink: 0, mt: "1px" }} />
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: "0.8rem", sm: "0.85rem" },
              fontWeight: 600,
              color: "#9a3412",
              lineHeight: 1.45,
            }}
          >
            Note: You can select only one service mode — either Online Mode or Offline Mode.
          </Typography>
        </Box>

        {/* Mode & Availability Switches */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "repeat(2, minmax(0, 1fr))",
              md: "repeat(auto-fit, minmax(185px, max-content))",
            },
            gap: { xs: 1.15, sm: 1.5 },
            width: "100%",
          }}
        >
          <Box component="label" sx={getToggleCardSx(isOnline)}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "13px", sm: "14px" },
                fontWeight: isOnline ? 700 : 600,
                color: isOnline ? "#ea580c" : "#475569",
                minWidth: 0,
              }}
            >
              Online Mode
            </Typography>
            <Switch
              size="small"
              name="isOnline"
              checked={isOnline}
              onChange={() => handleSelectMode("online")}
              sx={switchSx}
            />
          </Box>

          <Box component="label" sx={getToggleCardSx(isOffline)}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "13px", sm: "14px" },
                fontWeight: isOffline ? 700 : 600,
                color: isOffline ? "#ea580c" : "#475569",
                minWidth: 0,
              }}
            >
              Offline Mode
            </Typography>
            <Switch
              size="small"
              name="isOffline"
              checked={isOffline}
              onChange={() => handleSelectMode("offline")}
              sx={switchSx}
            />
          </Box>

          {isOffline && (
            <Box component="label" sx={getToggleCardSx(Boolean(values.requiresVenue))}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "13px", sm: "14px" },
                  fontWeight: 600,
                  color: values.requiresVenue ? "#ea580c" : "#475569",
                  minWidth: 0,
                }}
              >
                Requires Venue
              </Typography>
              <Switch
                size="small"
                name="requiresVenue"
                checked={Boolean(values.requiresVenue)}
                onChange={handleChange}
                sx={switchSx}
              />
            </Box>
          )}

          <Box
            component="label"
            sx={getToggleCardSx(Boolean(values.isUpcomingFestival))}
          >
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "13px", sm: "14px" },
                fontWeight: 600,
                color: values.isUpcomingFestival ? "#ea580c" : "#475569",
                minWidth: 0,
              }}
            >
              Upcoming Festival
            </Typography>
            <Switch
              size="small"
              name="isUpcomingFestival"
              checked={Boolean(values.isUpcomingFestival)}
              onChange={(e) => {
                handleChange(e);
                if (!e.target.checked && setFieldValue) {
                  setFieldValue("festivalStartDate", "");
                  setFieldValue("festivalEndDate", "");
                }
              }}
              sx={switchSx}
            />
          </Box>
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
            <Grid container spacing={{ xs: 1.75, sm: 2 }} sx={{ mt: { xs: 1.75, sm: 2.25 } }}>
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
                      size: "small",
                      onBlur: handleBlur,
                      variant: "outlined",
                      error:
                        touched.festivalStartDate &&
                        Boolean(errors.festivalStartDate),
                      helperText:
                        touched.festivalStartDate && errors.festivalStartDate,
                      sx: adminFieldSx,
                    } as any,
                    openPickerButton: {
                      size: "small",
                      sx: {
                        p: 0.5,
                        color: "#64748b",
                        "& .MuiSvgIcon-root": { fontSize: "1.15rem" },
                      },
                    },
                    popper: {
                      sx: {
                        zIndex: 1400,
                        "& .MuiPaper-root": {
                          borderRadius: "14px",
                          border: "1px solid #EFEAE3",
                          boxShadow: "0 8px 24px rgba(44, 24, 16, 0.12)",
                          "& .MuiPickersDay-root.Mui-selected": {
                            bgcolor: `${COLORS.PRIMARY} !important`,
                          },
                        },
                      },
                    },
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
                      size: "small",
                      onBlur: handleBlur,
                      variant: "outlined",
                      error:
                        touched.festivalEndDate &&
                        Boolean(errors.festivalEndDate),
                      helperText:
                        touched.festivalEndDate && errors.festivalEndDate,
                      sx: adminFieldSx,
                    } as any,
                    openPickerButton: {
                      size: "small",
                      sx: {
                        p: 0.5,
                        color: "#64748b",
                        "& .MuiSvgIcon-root": { fontSize: "1.15rem" },
                      },
                    },
                    popper: {
                      sx: {
                        zIndex: 1400,
                        "& .MuiPaper-root": {
                          borderRadius: "14px",
                          border: "1px solid #EFEAE3",
                          boxShadow: "0 8px 24px rgba(44, 24, 16, 0.12)",
                          "& .MuiPickersDay-root.Mui-selected": {
                            bgcolor: `${COLORS.PRIMARY} !important`,
                          },
                        },
                      },
                    },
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
