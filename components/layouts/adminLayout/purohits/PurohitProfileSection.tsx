"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import React from "react";
import {
  Autocomplete,
  AutocompleteRenderValueGetItemProps,
  Box,
  Chip,
  createFilterOptions,
  FormControlLabel,
  Grid,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import BadgesIcon from "@mui/icons-material/AssignmentInd";
import {
  LANGUAGES,
  QUALIFICATIONS,
  SPECIALIZATIONS,
  getSpecializationCategory,
} from "@/components/layouts/portalLayout/register/constants";
import { renderSpecializationGroup } from "@/components/layouts/portalLayout/register/components/renderSpecializationGroup";
import { cleanItem } from "@/components/layouts/adminLayout/astrologers/EditAstrologerForm";

const filter = createFilterOptions<string>();

const popperSlotProps = {
  popper: {
    sx: {
      zIndex: 1400,
      "& .MuiPaper-root": {
        borderRadius: "12px",
        border: "1px solid #EFEAE3",
        boxShadow: "0 8px 24px rgba(44, 24, 16, 0.1)",
        mt: 0.5,
        "& .MuiAutocomplete-listbox": {
          py: 0.5,
          maxHeight: "260px",
          "& .MuiAutocomplete-option": {
            fontFamily: `${FONTS.OUTFIT} !important`,
            fontSize: { xs: "12.5px", sm: "13px" },
            fontWeight: 500,
            py: { xs: 0.8, sm: 0.9 },
            px: { xs: 1.2, sm: 1.5 },
            minHeight: { xs: "34px", sm: "36px" },
            color: "#1e293b",
            borderRadius: "8px",
            mx: 0.5,
            my: 0.2,
            transition: "all 0.15s ease",
            "&:hover, &.Mui-focused": {
              bgcolor: "#FAF4EE !important",
              color: `${COLORS.PRIMARY} !important`,
            },
            '&[aria-selected="true"], &[aria-selected="true"].Mui-focused': {
              bgcolor: "#FFF0E6 !important",
              color: `${COLORS.PRIMARY} !important`,
              fontWeight: 600,
            },
          },
        },
      },
    },
  },
};

const profileFieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    bgcolor: "#FFFFFF",
    minHeight: { xs: "42px", sm: "44px" },
    "& fieldset": { borderColor: "#EFE6D5" },
    "&:hover fieldset": { borderColor: "#FFD4BC" },
    "&.Mui-focused fieldset": { borderColor: COLORS.PRIMARY },
    "&.MuiInputBase-sizeSmall": {
      py: "4px",
      px: "8px",
    },
  },
  "& .MuiInputBase-input, & .MuiOutlinedInput-input": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "12.5px", sm: "13.5px" },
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

interface PurohitProfileSectionProps {
  values: any;
  errors: any;
  touched: any;
  handleChange: (e: React.ChangeEvent<any>) => void;
  handleBlur: (e: React.FocusEvent<any>) => void;
  setFieldValue: (field: string, value: any, shouldValidate?: boolean) => void;
  stateOptions: string[];
  cityOptions: string[];
}

export const PurohitProfileSection: React.FC<PurohitProfileSectionProps> = ({
  values,
  errors,
  touched,
  handleChange,
  handleBlur,
  setFieldValue,
  stateOptions,
  cityOptions,
}) => {
  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2.5 }}>
        <BadgesIcon sx={{ color: COLORS.PRIMARY, fontSize: { xs: 22, sm: 26 } }} />
        <Typography
          variant="h6"
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 700,
            color: "#1e293b",
            fontSize: { xs: "17px", sm: "19px", md: "20px" },
          }}
        >
          2. Purohit Profile & Credentials
        </Typography>
      </Box>
      <Grid container spacing={{ xs: 2, sm: 2.5 }}>
        {/* State */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Autocomplete
            size="small"
            freeSolo
            forcePopupIcon
            slotProps={popperSlotProps}
            options={stateOptions}
            value={values.state || ""}
            onChange={(_, newValue) => {
              const val = (newValue || "").replace(/[^a-zA-Z\s.-]/g, "");
              setFieldValue("state", val, true);
              setFieldValue("city", "");
            }}
            onInputChange={(_, newInputValue, reason) => {
              if (reason === "input") {
                const val = (newInputValue || "").replace(/[^a-zA-Z\s.-]/g, "");
                setFieldValue("state", val, true);
              } else if (reason === "clear") {
                setFieldValue("state", "");
                setFieldValue("city", "");
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                fullWidth
                size="small"
                name="state"
                label="State *"
                variant="outlined"
                error={Boolean(touched.state && errors.state && !values.state?.trim())}
                helperText={touched.state && errors.state && !values.state?.trim() ? (errors.state as string) : undefined}
                sx={profileFieldSx}
              />
            )}
          />
        </Grid>

        {/* City */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Autocomplete
            size="small"
            freeSolo
            forcePopupIcon
            disabled={!values.state}
            slotProps={popperSlotProps}
            options={cityOptions}
            value={values.city || ""}
            onChange={(_, newValue) => {
              const val = (newValue || "").replace(/[^a-zA-Z\s.-]/g, "");
              setFieldValue("city", val, true);
            }}
            onInputChange={(_, newInputValue, reason) => {
              if (reason === "input") {
                const val = (newInputValue || "").replace(/[^a-zA-Z\s.-]/g, "");
                setFieldValue("city", val, true);
              } else if (reason === "clear") {
                setFieldValue("city", "");
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                fullWidth
                size="small"
                name="city"
                label="City *"
                placeholder={
                  !values.state
                    ? "Select State first"
                    : "Select or type City"
                }
                variant="outlined"
                error={Boolean(touched.city && errors.city && !values.city?.trim())}
                helperText={
                  touched.city && errors.city && !values.city?.trim()
                    ? (errors.city as string)
                    : !values.state
                    ? "Select state to enable city selection"
                    : undefined
                }
                sx={profileFieldSx}
              />
            )}
          />
        </Grid>

        {/* Aadhaar Number Field */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth
            size="small"
            name="aadhaarNumber"
            label="Aadhaar Number *"
            variant="outlined"
            value={values.aadhaarNumber || ""}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "").slice(0, 12);
              setFieldValue("aadhaarNumber", val);
            }}
            slotProps={{
              htmlInput: { maxLength: 12, inputMode: "numeric" },
            }}
            error={
              Boolean(errors.aadhaarNumber) &&
              (touched.aadhaarNumber || Boolean(values.aadhaarNumber))
            }
            helperText={
              (touched.aadhaarNumber || Boolean(values.aadhaarNumber))
                ? (errors.aadhaarNumber as string)
                : undefined
            }
            sx={profileFieldSx}
          />
        </Grid>

        {/* Qualification Dropdown */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Autocomplete
            size="small"
            freeSolo
            autoHighlight
            forcePopupIcon
            slotProps={popperSlotProps}
            options={QUALIFICATIONS}
            value={values.qualification || ""}
            filterOptions={(options, params) => {
              const filtered = filter(options, params);
              const { inputValue } = params;
              const trimmed = cleanItem(inputValue);
              const isExisting = options.some(
                (opt) => opt.toLowerCase() === trimmed.toLowerCase()
              );
              if (trimmed !== "" && !isExisting) {
                filtered.push(trimmed);
              }
              return filtered;
            }}
            onChange={(_, newValue) => {
              const val = cleanItem(
                typeof newValue === "string" ? newValue : newValue || ""
              );
              setFieldValue("qualification", val);
            }}
            onInputChange={(_, newInputValue, reason) => {
              if (reason === "input") {
                setFieldValue("qualification", cleanItem(newInputValue));
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                fullWidth
                size="small"
                name="qualification"
                label="Qualification *"
                placeholder="Select or type qualification and press Enter"
                variant="outlined"
                error={touched.qualification && Boolean(errors.qualification)}
                helperText={
                  touched.qualification && (errors.qualification as string)
                }
                sx={profileFieldSx}
              />
            )}
          />
        </Grid>

        {/* Experience (Years) */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth
            size="small"
            name="experienceYears"
            label="Experience (Years) *"
            variant="outlined"
            value={values.experienceYears || ""}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "").slice(0, 2);
              setFieldValue("experienceYears", val);
            }}
            error={touched.experienceYears && Boolean(errors.experienceYears)}
            helperText={
              touched.experienceYears && (errors.experienceYears as string)
            }
            sx={profileFieldSx}
          />
        </Grid>

        {/* Languages Multi-Select Dropdown */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Autocomplete<string, true, false, true>
            size="small"
            multiple
            freeSolo
            autoHighlight
            forcePopupIcon
            slotProps={popperSlotProps}
            options={LANGUAGES}
            value={values.languages || []}
            filterOptions={(options, params) => {
              const filtered = filter(options, params);
              const { inputValue } = params;
              const trimmed = cleanItem(inputValue);
              const isExisting = options.some(
                (opt) => opt.toLowerCase() === trimmed.toLowerCase()
              );
              const isAlreadySelected = (values.languages || []).some(
                (val: string) => val.toLowerCase() === trimmed.toLowerCase()
              );
              if (trimmed !== "" && !isExisting && !isAlreadySelected) {
                filtered.push(trimmed);
              }
              return filtered;
            }}
            onChange={(_, newValue) => {
              const cleaned = Array.from(
                new Set(
                  (newValue || [])
                    .map((item: any) =>
                      cleanItem(
                        typeof item === "string"
                          ? item
                          : item?.value || item?.inputValue || String(item)
                      )
                    )
                    .filter(Boolean)
                )
              );
              setFieldValue("languages", cleaned);
            }}
            renderValue={(
              value: readonly string[],
              getItemProps: AutocompleteRenderValueGetItemProps<true>
            ) =>
              value.map((option: string, index: number) => {
                const { key, ...tagProps } = getItemProps({ index });
                return (
                  <Chip
                    key={key}
                    label={cleanItem(option)}
                    size="small"
                    sx={{
                      borderRadius: "6px",
                      bgcolor: "#FFF0E6",
                      border: "1px solid #FFD4BC",
                      color: COLORS.PRIMARY,
                      fontWeight: 600,
                      fontSize: { xs: "11.5px", sm: "12px" },
                      height: { xs: "24px", sm: "26px" },
                      "& .MuiChip-deleteIcon": {
                        color: `${COLORS.PRIMARY} !important`,
                        fontSize: "15px",
                        "&:hover": {
                          color: `${COLORS.PRIMARY_DARK} !important`,
                        },
                      },
                    }}
                    {...tagProps}
                  />
                );
              })
            }
            renderInput={(params) => (
              <TextField
                {...params}
                fullWidth
                size="small"
                name="languages"
                label="Languages Spoken *"
                variant="outlined"
                placeholder={
                  values.languages?.length
                    ? ""
                    : "Select or type language and press Enter"
                }
                error={touched.languages && Boolean(errors.languages)}
                helperText={touched.languages && (errors.languages as string)}
                sx={profileFieldSx}
              />
            )}
          />
        </Grid>

        {/* Specializations Multi-Select Dropdown */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Autocomplete<string, true, false, true>
            size="small"
            multiple
            freeSolo
            autoHighlight
            forcePopupIcon
            slotProps={popperSlotProps}
            options={SPECIALIZATIONS}
            groupBy={(option) => getSpecializationCategory(option, false)}
            renderGroup={renderSpecializationGroup}
            value={values.specializations || []}
            filterOptions={(options, params) => {
              const filtered = filter(options, params);
              const { inputValue } = params;
              const trimmed = cleanItem(inputValue);
              const isExisting = options.some(
                (opt) => opt.toLowerCase() === trimmed.toLowerCase()
              );
              const isAlreadySelected = (values.specializations || []).some(
                (val: string) => val.toLowerCase() === trimmed.toLowerCase()
              );
              if (trimmed !== "" && !isExisting && !isAlreadySelected) {
                filtered.push(trimmed);
              }
              return filtered;
            }}
            onChange={(_, newValue) => {
              const cleaned = Array.from(
                new Set(
                  (newValue || [])
                    .map((item: any) =>
                      cleanItem(
                        typeof item === "string"
                          ? item
                          : item?.value || item?.inputValue || String(item)
                      )
                    )
                    .filter(Boolean)
                )
              );
              setFieldValue("specializations", cleaned);
            }}
            renderValue={(
              value: readonly string[],
              getItemProps: AutocompleteRenderValueGetItemProps<true>
            ) =>
              value.map((option: string, index: number) => {
                const { key, ...tagProps } = getItemProps({ index });
                return (
                  <Chip
                    key={key}
                    label={cleanItem(option)}
                    size="small"
                    sx={{
                      borderRadius: "6px",
                      bgcolor: "#FFF0E6",
                      border: "1px solid #FFD4BC",
                      color: COLORS.PRIMARY,
                      fontWeight: 600,
                      fontSize: { xs: "11.5px", sm: "12px" },
                      height: { xs: "24px", sm: "26px" },
                      "& .MuiChip-deleteIcon": {
                        color: `${COLORS.PRIMARY} !important`,
                        fontSize: "15px",
                        "&:hover": {
                          color: `${COLORS.PRIMARY_DARK} !important`,
                        },
                      },
                    }}
                    {...tagProps}
                  />
                );
              })
            }
            renderInput={(params) => (
              <TextField
                {...params}
                fullWidth
                size="small"
                name="specializations"
                label="Specializations *"
                variant="outlined"
                placeholder={
                  values.specializations?.length
                    ? ""
                    : "Select or type specialization and press Enter"
                }
                error={
                  touched.specializations && Boolean(errors.specializations)
                }
                helperText={
                  touched.specializations && (errors.specializations as string)
                }
                sx={profileFieldSx}
              />
            )}
          />
        </Grid>

        {/* Bio */}
        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            multiline
            rows={3}
            size="small"
            name="bio"
            label="Short Bio *"
            variant="outlined"
            value={values.bio || ""}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Write a brief introduction about yourself and your experience..."
            error={
              Boolean(errors.bio) &&
              (touched.bio || Boolean(values.bio))
            }
            helperText={
              (touched.bio || Boolean(values.bio))
                ? (errors.bio as string)
                : undefined
            }
            sx={{
              ...profileFieldSx,
              "& .MuiOutlinedInput-root": {
                ...profileFieldSx["& .MuiOutlinedInput-root"],
                minHeight: "unset",
              },
            }}
          />
        </Grid>

        {/* Availability Switches */}
        <Grid size={{ xs: 12 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: { xs: 1.5, sm: 3 },
              alignItems: { xs: "flex-start", sm: "center" },
              bgcolor: "#FFFDF9",
              p: { xs: 1.5, sm: 2 },
              borderRadius: "12px",
              border: "1px solid #EFEAE3",
            }}
          >
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={values.isOnlineAvailable}
                  onChange={(e) =>
                    setFieldValue("isOnlineAvailable", e.target.checked)
                  }
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": { color: COLORS.PRIMARY },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: COLORS.PRIMARY },
                  }}
                />
              }
              label={
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 600,
                    fontSize: { xs: "13px", sm: "13.5px" },
                    color: "#1e293b",
                  }}
                >
                  Online Pooja Available
                </Typography>
              }
            />
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={values.isOfflineAvailable}
                  onChange={(e) =>
                    setFieldValue("isOfflineAvailable", e.target.checked)
                  }
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": { color: COLORS.PRIMARY },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: COLORS.PRIMARY },
                  }}
                />
              }
              label={
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 600,
                    fontSize: { xs: "13px", sm: "13.5px" },
                    color: "#1e293b",
                  }}
                >
                  Offline Pooja Available
                </Typography>
              }
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};
