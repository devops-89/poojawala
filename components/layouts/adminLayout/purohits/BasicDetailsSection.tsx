"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { allowOnlyEmailCharsOnKeyDown, sanitizeEmailInput } from "@/utils/helpers";

import React from "react";
import { Avatar, Box, Grid, TextField, Typography } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import { MuiTelInput } from "@/components/widgets/MuiTelInput";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import moment from "moment";

const today = new Date();
const twentyYearsAgo = new Date(
  today.getFullYear() - 20,
  today.getMonth(),
  today.getDate()
);
const maxDobDate = `${twentyYearsAgo.getFullYear()}-${String(
  twentyYearsAgo.getMonth() + 1
).padStart(2, "0")}-${String(twentyYearsAgo.getDate()).padStart(2, "0")}`;

const basicFieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    bgcolor: "#FFFFFF",
    minHeight: { xs: "42px", sm: "44px" },
    "& fieldset": { borderColor: "#EFE6D5" },
    "&:hover fieldset": { borderColor: "#FFD4BC" },
    "&.Mui-focused fieldset": { borderColor: COLORS.PRIMARY },
  },
  "& .MuiInputBase-input, & .MuiOutlinedInput-input": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    py: { xs: "8px", sm: "10px" },
  },
  "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus, & input:-webkit-autofill:active": {
    WebkitBoxShadow: "0 0 0 1000px #FFFFFF inset !important",
    WebkitTextFillColor: "#1e293b !important",
    caretColor: "#1e293b",
    transition: "background-color 50000s ease-in-out 0s",
  },
  "& .MuiInputLabel-root": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    "&.Mui-focused": { color: COLORS.PRIMARY },
    "&.MuiInputLabel-shrink": {
      fontSize: { xs: "11px", sm: "12px" },
    },
  },
  "& .MuiFormHelperText-root": {
    fontFamily: FONTS.OUTFIT,
    fontSize: "11px",
    mx: 0.5,
    mt: 0.3,
  },
};

interface BasicDetailsSectionProps {
  values: any;
  errors: any;
  touched: any;
  handleChange: (e: React.ChangeEvent<any>) => void;
  handleBlur: (e: React.FocusEvent<any>) => void;
  setFieldValue: (field: string, value: any, shouldValidate?: boolean) => void;
}

export const BasicDetailsSection: React.FC<BasicDetailsSectionProps> = ({
  values,
  errors,
  touched,
  handleChange,
  handleBlur,
  setFieldValue,
}) => {
  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2.5 }}>
        <Avatar
          src={values.profilePhotoUrl}
          alt={values.fullName}
          sx={{
            width: { xs: 36, sm: 40 },
            height: { xs: 36, sm: 40 },
            bgcolor: "#fff7ed",
            color: COLORS.PRIMARY,
          }}
        >
          <PersonIcon sx={{ fontSize: { xs: 20, sm: 22 } }} />
        </Avatar>
        <Typography
          variant="h6"
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 700,
            color: "#1e293b",
            fontSize: { xs: "17px", sm: "19px", md: "20px" },
          }}
        >
          1. Basic Details
        </Typography>
      </Box>
      <Grid container spacing={{ xs: 2, sm: 2.5 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth
            size="small"
            name="fullName"
            label="Full Name *"
            variant="outlined"
            value={values.fullName}
            onChange={(e) => {
              const val = e.target.value.replace(/[^a-zA-Z\s]/g, "");
              setFieldValue("fullName", val);
            }}
            onBlur={handleBlur}
            error={
              Boolean(errors.fullName) &&
              (touched.fullName || Boolean(values.fullName))
            }
            helperText={
              (touched.fullName || Boolean(values.fullName))
                ? (errors.fullName as string)
                : undefined
            }
            sx={basicFieldSx}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth
            size="small"
            name="email"
            label="Email Address *"
            type="email"
            variant="outlined"
            value={values.email}
            onKeyDown={allowOnlyEmailCharsOnKeyDown}
            onChange={(e) => {
              setFieldValue("email", sanitizeEmailInput(e.target.value));
            }}
            onBlur={handleBlur}
            error={
              Boolean(errors.email) &&
              (touched.email || Boolean(values.email))
            }
            helperText={
              (touched.email || Boolean(values.email))
                ? (errors.email as string)
                : undefined
            }
            sx={basicFieldSx}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <MuiTelInput
            fullWidth
            size="small"
            name="phone"
            label="Mobile Number *"
            variant="outlined"
            defaultCountry="IN"
            disableDropdown
            value={
              values.countryCode
                ? values.countryCode + values.phone
                : `+91${values.phone}`
            }
            onChange={(newValue, info) => {
              const natNum = (info.nationalNumber || "")
                .replace(/\D/g, "")
                .slice(0, 10);
              setFieldValue("phone", natNum);
              setFieldValue(
                "countryCode",
                info.countryCallingCode
                  ? `+${info.countryCallingCode}`
                  : "+91"
              );
            }}
            error={
              (touched.phone || Boolean(values.phone)) &&
              (Boolean(errors.phone) ||
                (values.phone && values.phone.length > 0 && !/^[6-9]/.test(values.phone)))
            }
            helperText={
              values.phone && values.phone.length > 0 && !/^[6-9]/.test(values.phone)
                ? "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9"
                : touched.phone
                ? (errors.phone as string)
                : undefined
            }
            sx={basicFieldSx}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <LocalizationProvider dateAdapter={AdapterMoment}>
            <DatePicker
              label="Date of Birth *"
              format="DD/MM/YYYY"
              value={values.dob ? moment(values.dob, "YYYY-MM-DD") : null}
              maxDate={maxDobDate ? moment(maxDobDate) : undefined}
              onChange={(newValue) => {
                if (newValue && newValue.isValid()) {
                  setFieldValue("dob", newValue.format("YYYY-MM-DD"));
                } else {
                  setFieldValue("dob", "");
                }
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  size: "small",
                  name: "dob",
                  onBlur: handleBlur,
                  error: touched.dob && Boolean(errors.dob),
                  helperText: touched.dob && (errors.dob as string),
                  sx: basicFieldSx,
                },
                openPickerButton: {
                  size: "small",
                  sx: {
                    color: COLORS.PRIMARY,
                    p: 0.5,
                    mr: 0.5,
                  },
                },
                popper: {
                  sx: {
                    zIndex: 1400,
                    "& .MuiPaper-root": {
                      borderRadius: "14px",
                      border: "1px solid #EFEAE3",
                      boxShadow: "0 8px 24px rgba(44, 24, 16, 0.12)",
                      "& .MuiPickersCalendarHeader-label": {
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "14px",
                        fontWeight: 600,
                      },
                      "& .MuiDayCalendar-weekDayLabel": {
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "12px",
                      },
                      "& .MuiPickersDay-root": {
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "12.5px",
                        "&.Mui-selected": {
                          bgcolor: `${COLORS.PRIMARY} !important`,
                        },
                      },
                    },
                  },
                },
              }}
            />
          </LocalizationProvider>
        </Grid>
      </Grid>
    </Box>
  );
};
