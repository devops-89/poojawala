"use client";
import { FONTS } from "@/utils/fonts";

import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import {
  Autocomplete,
  Avatar,
  Box,
  Card,
  Chip,
  TextField,
  Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import React from "react";

interface AddBookingAstrologerSectionProps {
  astrologers: any[];
  values: any;
  errors: any;
  touched: any;
  handleBlur: any;
  setFieldValue: any;
  setAstrologerSearchText: (text: string) => void;
  scheduleComponent?: React.ReactNode;
}

export default function AddBookingAstrologerSection({
  astrologers,
  values,
  errors,
  touched,
  handleBlur,
  setFieldValue,
  setAstrologerSearchText,
  scheduleComponent,
}: AddBookingAstrologerSectionProps) {
  const selectedAstrologer =
    astrologers.find((a) => a.id === Number(values.astrologerId)) || null;

  const astrologerOptions =
    selectedAstrologer &&
    !astrologers.some((a) => a.id === selectedAstrologer.id)
      ? [selectedAstrologer, ...astrologers]
      : astrologers;

  return (
    <>
      {/* Select Astrologer */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 700,
            fontSize: { xs: "12.5px", sm: "13px" },
            mb: 0.5,
            color: "#1e293b",
          }}
        >
          Select Astrologer *
        </Typography>
        <Autocomplete
          options={astrologerOptions}
          filterOptions={(x) => x}
          isOptionEqualToValue={(option: any, val: any) =>
            Number(option?.id) === Number(val?.id)
          }
          getOptionLabel={(option: any) => {
            if (!option) return "";
            const fName = option.firstName || option.user?.firstName || "";
            const lName = option.lastName || option.user?.lastName || "";
            const fullName =
              `${fName} ${lName}`.trim() || option.username || "";
            const contact = option.phone || option.email || "";
            return fullName ? `${fullName} (${contact})` : contact;
          }}
          value={selectedAstrologer}
          onChange={(_, newValue: any) => {
            setFieldValue("astrologerId", newValue ? String(newValue.id) : "");
          }}
          onInputChange={(_, newInputValue, reason) => {
            if (reason === "input" || reason === "clear") {
              setAstrologerSearchText(newInputValue);
            }
          }}
          slotProps={{
            popper: {
              sx: {
                zIndex: 1300,
              },
              modifiers: [
                {
                  name: "preventOverflow",
                  options: {
                    padding: 8,
                  },
                },
              ],
            },
            paper: {
              sx: {
                borderRadius: "12px",
                mt: 0.5,
                boxShadow: "0 8px 24px rgba(44, 24, 16, 0.08)",
                border: "1px solid #EFEAE3",
                width: "100%",
                maxWidth: "100%",
                boxSizing: "border-box",
                overflow: "hidden",
                "& .MuiAutocomplete-noOptions": {
                  fontSize: { xs: "12.5px", sm: "13px" },
                  fontFamily: FONTS.OUTFIT,
                  color: "#64748B",
                  py: 1.5,
                  px: 2,
                },
                "& .MuiAutocomplete-loading": {
                  fontSize: { xs: "12.5px", sm: "13px" },
                  fontFamily: FONTS.OUTFIT,
                  color: "#64748B",
                  py: 1.5,
                  px: 2,
                },
                "& .MuiAutocomplete-listbox": {
                  p: 0.8,
                  "& .MuiAutocomplete-option": {
                    p: "0 !important",
                    my: "4px !important",
                    borderRadius: "8px !important",
                  },
                },
              },
            },
          }}
          renderOption={(props, option: any) => {
            const { key, ...optionProps } = props;
            const fullName =
              `${option.firstName || ""} ${option.lastName || ""}`.trim() ||
              option.username;
            const profile = option.astrologerProfile;
            const specializations = Array.isArray(profile?.specializations)
              ? profile.specializations.slice(0, 2).join(", ")
              : "";
            const rawRate = profile?.astrologyPrice || profile?.ratePerMinute;
            const rate = rawRate ? Math.round(Number(rawRate)) : null;

            return (
              <Box
                key={key || option.id}
                component="li"
                {...optionProps}
                sx={{
                  display: "flex !important",
                  alignItems: "center",
                  gap: 1.5,
                  py: "10px !important",
                  px: "14px !important",
                  borderRadius: "8px !important",
                  cursor: "pointer",
                  transition: "background-color 0.15s ease",
                  "&:hover": { bgcolor: "#FAF5FF !important" },
                  "&[aria-selected='true']": { bgcolor: "#F3E8FF !important" },
                  "&[data-focus='true']": { bgcolor: "#FAF5FF !important" },
                }}
              >
                <Avatar
                  src={option.profileImage}
                  sx={{
                    width: 34,
                    height: 34,
                    bgcolor: "#f3e8ff",
                    color: "#9333ea",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    fontFamily: FONTS.OUTFIT,
                    flexShrink: 0,
                  }}
                >
                  {fullName.charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                      mb: 0.3,
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 600,
                        color: "#1e293b",
                        fontFamily: FONTS.OUTFIT,
                        fontSize: { xs: "13px", sm: "13.5px" },
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {fullName}
                    </Typography>
                    {rate && (
                      <Chip
                        size="small"
                        label={`₹${rate}`}
                        sx={{
                          height: 20,
                          fontSize: "11px",
                          bgcolor: "#ecfdf5",
                          color: "#059669",
                          fontWeight: 700,
                          fontFamily: FONTS.OUTFIT,
                          flexShrink: 0,
                        }}
                      />
                    )}
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#64748b",
                      display: "block",
                      fontSize: { xs: "11.5px", sm: "12px" },
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {option.phone ? `${option.phone} • ` : ""}
                    {option.email}
                  </Typography>
                  {specializations && (
                    <Typography
                      variant="caption"
                      sx={{
                        color: "#9333ea",
                        fontWeight: 500,
                        fontSize: "11px",
                        display: "block",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {specializations}
                    </Typography>
                  )}
                </Box>
              </Box>
            );
          }}
          renderInput={(params) => {
            if (params.slotProps?.htmlInput) {
              params.slotProps.htmlInput.autoComplete = "new-password";
            }
            return (
              <TextField
                {...params}
                size="small"
                name="search_astrologer_input"
                onBlur={handleBlur}
                placeholder="Search astrologer by name, phone..."
                error={touched.astrologerId && Boolean(errors.astrologerId)}
                helperText={
                  touched.astrologerId
                    ? (errors.astrologerId as string)
                    : undefined
                }
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                    height: { xs: "40px", sm: "42px" },
                    fontSize: { xs: "13px", sm: "13.5px" },
                    fontFamily: FONTS.OUTFIT,
                    "& input": { py: 0 },
                  },
                }}
              />
            );
          }}
        />
      </Grid>

      {/* Schedule Section Component (rendered side-by-side on tablet/desktop) */}
      {scheduleComponent}

      {/* Astrologer Details Preview Card */}
      {selectedAstrologer && (
        <Grid size={{ xs: 12 }}>
          <Card
            elevation={0}
            sx={{
              p: { xs: 2, sm: 2.5 },
              borderRadius: "14px",
              border: "1px solid #E9D5FF",
              bgcolor: "#FAF5FF",
              display: "flex",
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              flexDirection: { xs: "column", sm: "row" },
              gap: 2,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: { xs: 1.5, sm: 2 },
                minWidth: 0,
                flex: 1,
              }}
            >
              <Avatar
                src={selectedAstrologer.profileImage}
                sx={{
                  width: { xs: 46, sm: 54 },
                  height: { xs: 46, sm: 54 },
                  bgcolor: "#9333ea",
                  color: "white",
                  fontWeight: 700,
                  fontSize: { xs: "1.1rem", sm: "1.25rem" },
                  flexShrink: 0,
                }}
              >
                {(
                  selectedAstrologer.firstName ||
                  selectedAstrologer.username ||
                  "A"
                )
                  .charAt(0)
                  .toUpperCase()}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    flexWrap: "wrap",
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 700,
                      color: "#1e293b",
                      fontFamily: FONTS.OUTFIT,
                      fontSize: { xs: "14px", sm: "15px" },
                    }}
                  >
                    {selectedAstrologer.firstName}{" "}
                    {selectedAstrologer.lastName || ""}
                  </Typography>
                  <Chip
                    size="small"
                    icon={
                      <WorkspacePremiumIcon
                        sx={{ fontSize: "14px !important" }}
                      />
                    }
                    label="Verified Astrologer"
                    sx={{
                      bgcolor: "#f3e8ff",
                      color: "#7e22ce",
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      height: 22,
                    }}
                  />
                </Box>
                <Typography
                  variant="body2"
                  sx={{
                    color: "#64748b",
                    fontSize: { xs: "12px", sm: "13px" },
                    mt: 0.3,
                  }}
                >
                  {selectedAstrologer.phone} • {selectedAstrologer.email}
                </Typography>
                {selectedAstrologer.astrologerProfile?.city && (
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#64748b",
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      mt: 0.4,
                      fontSize: "11.5px",
                    }}
                  >
                    <LocationOnIcon sx={{ fontSize: 13, color: "#9333ea" }} />
                    {selectedAstrologer.astrologerProfile.city}
                  </Typography>
                )}
              </Box>
            </Box>

            {selectedAstrologer.astrologerProfile && (
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  width: { xs: "100%", sm: "auto" },
                  justifyContent: { xs: "flex-start", sm: "flex-end" },
                  pt: { xs: 1.5, sm: 0 },
                  borderTop: { xs: "1px dashed #E9D5FF", sm: "none" },
                }}
              >
                {(selectedAstrologer.astrologerProfile.astrologyPrice ||
                  selectedAstrologer.astrologerProfile.ratePerMinute) && (
                  <Box sx={{ textAlign: { xs: "left", sm: "center" } }}>
                    <Typography
                      variant="caption"
                      sx={{ color: "#64748b", fontSize: "11.5px" }}
                    >
                      Consultation Fee
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 800,
                        color: "#16a34a",
                        fontFamily: FONTS.OUTFIT,
                        fontSize: { xs: "15px", sm: "16px" },
                      }}
                    >
                      ₹
                      {selectedAstrologer.astrologerProfile.astrologyPrice ||
                        selectedAstrologer.astrologerProfile.ratePerMinute}
                    </Typography>
                  </Box>
                )}
                {selectedAstrologer.astrologerProfile.experienceYears && (
                  <Box
                    sx={{
                      textAlign: { xs: "left", sm: "center" },
                      pl: { xs: 2, sm: 0 },
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{ color: "#64748b", fontSize: "11.5px" }}
                    >
                      Experience
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 800,
                        color: "#0f172a",
                        fontFamily: FONTS.OUTFIT,
                        fontSize: { xs: "15px", sm: "16px" },
                      }}
                    >
                      {selectedAstrologer.astrologerProfile.experienceYears} yrs
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </Card>
        </Grid>
      )}
    </>
  );
}
