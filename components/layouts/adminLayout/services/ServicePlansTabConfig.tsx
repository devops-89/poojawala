"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import InventoryIcon from "@mui/icons-material/Inventory";
import VideocamIcon from "@mui/icons-material/Videocam";
import {
  Box,
  Button,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { FieldArray, useFormikContext } from "formik";
import React, { useState } from "react";
import {
  allowOnlyTitleCharsOnKeyDown,
  sanitizeTitleInput,
} from "@/utils/helpers";
import { adminFieldSx } from "./ServiceBasicFields";

export interface PlanFeatureItem {
  title?: string;
  type?: "NORMAL" | "PRICE" | string;
  value?: string | number;
  [key: string]: any;
}

interface ServicePlansTabConfigProps {
  values: {
    isOnline?: boolean;
    isOffline?: boolean;
    basicPrice: string | number;
    basicFeatures: Array<PlanFeatureItem | any>;
    basicPurohitCarryItems?: string[];

    standardPrice: string | number;
    standardFeatures: Array<PlanFeatureItem | any>;
    standardPurohitCarryItems?: string[];
  };
  errors: Record<string, any>;
  touched: Record<string, any>;
  handleChange: React.ChangeEventHandler<HTMLInputElement>;
  handleBlur: React.FocusEventHandler<HTMLInputElement>;
}

export default function ServicePlansTabConfig({
  values,
  errors,
  touched,
  handleChange,
  handleBlur,
}: ServicePlansTabConfigProps) {
  const isOnlineOnly = Boolean(values.isOnline && !values.isOffline);
  const [selectedPlanTab, setSelectedPlanTab] = useState<"basic" | "standard">(
    "basic",
  );
  const formik = useFormikContext<any>();

  React.useEffect(() => {
    if (isOnlineOnly && selectedPlanTab !== "basic") {
      setSelectedPlanTab("basic");
    }
  }, [isOnlineOnly, selectedPlanTab]);

  const hasBasicError = Boolean(touched.basicPrice && errors.basicPrice);
  const hasStandardError = Boolean(touched.standardPrice && errors.standardPrice);

  const renderPlanPanel = (planKey: "basic" | "standard") => {
    const isBasic = planKey === "basic";
    const accentColor = isBasic ? COLORS.PRIMARY : "#16a34a";
    const accentDark = isBasic ? COLORS.PRIMARY_DARK : "#15803d";
    const hoverBg = isBasic ? "#fff7ed" : "#f0fdf4";

    const priceFieldName = isBasic ? "basicPrice" : "standardPrice";
    const priceValue = isBasic ? values.basicPrice : values.standardPrice;
    const priceError = isBasic ? errors.basicPrice : errors.standardPrice;
    const priceTouched = isBasic ? touched.basicPrice : touched.standardPrice;
    const priceLabel = isBasic
      ? isOnlineOnly
        ? "Online Pooja Price (₹) *"
        : "Basic Plan Price (₹) *"
      : "Standard Plan Price (₹) *";
    const pricePlaceholder = isBasic
      ? isOnlineOnly
        ? "e.g. 2100"
        : "e.g. 5100"
      : "e.g. 8100";

    const featuresFieldName = isBasic ? "basicFeatures" : "standardFeatures";
    const featuresList = isBasic ? values.basicFeatures : values.standardFeatures;
    const featuresTitle = isBasic
      ? isOnlineOnly
        ? "Online Pooja Features & Inclusions"
        : "Basic Plan Features"
      : "Standard Plan Features";
    const featureTitlePlaceholder = isBasic
      ? isOnlineOnly
        ? "Feature Title (e.g. Live Sankalp via Video Call)"
        : "Feature Title (e.g. 1 Vedic Purohit)"
      : "Feature Title (e.g. 2 Senior Vedic Purohits)";
    const featurePricePlaceholder = isBasic
      ? "Price (₹) e.g. 500"
      : "Price (₹) e.g. 800";

    const carryFieldName = isBasic
      ? "basicPurohitCarryItems"
      : "standardPurohitCarryItems";
    const carryList = isBasic
      ? values.basicPurohitCarryItems
      : values.standardPurohitCarryItems;
    const carryTitle = isBasic
      ? "Purohit Carry Items"
      : "Purohit Carry Items (Standard Plan)";
    const carryPlaceholder = isBasic
      ? "e.g. Ganapati Idol, Pooja Thali, Kalash"
      : "e.g. Ganapati Idol, Premium Pooja Aasan, Navagraha Items";

    const showCarryItems = isBasic ? !isOnlineOnly : true;

    return (
      <Box
        sx={{
          p: { xs: 2, sm: 3 },
          bgcolor: isBasic ? "#fffbf7" : "#f0fdf4",
          border: `1px solid ${isBasic ? "#fed7aa" : "#bbf7d0"}`,
          borderRadius: { xs: "14px", sm: "16px" },
        }}
      >
        <Typography
          sx={{
            fontWeight: 800,
            fontSize: { xs: "0.98rem", sm: "1.05rem" },
            color: isBasic ? "#c2410c" : "#15803d",
            mb: { xs: 1.75, sm: 2.25 },
            fontFamily: FONTS.OUTFIT,
          }}
        >
          {isBasic
            ? isOnlineOnly
              ? "Online Pooja Package Configuration"
              : "Basic Plan Configuration"
            : "Standard Plan Configuration"}
        </Typography>

        <Grid container spacing={{ xs: 2, sm: 2.5 }}>
          {/* Pricing Details */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size="small"
              name={priceFieldName}
              label={priceLabel}
              placeholder={pricePlaceholder}
              variant="outlined"
              type="number"
              value={priceValue}
              onChange={(e: any) => handleChange(e as any)}
              onKeyDown={(e) => {
                if (["-", "+", "e", "E"].includes(e.key)) e.preventDefault();
              }}
              onWheel={(e: any) => e.target.blur()}
              onBlur={handleBlur}
              error={Boolean(priceTouched && priceError)}
              helperText={priceTouched && priceError}
              slotProps={{ htmlInput: { min: 1, max: 1000000 } }}
              sx={adminFieldSx}
            />
          </Grid>

          {/* Plan Features */}
          <Grid size={{ xs: 12 }}>
            <Divider sx={{ my: 0.75, borderColor: isBasic ? "#ffedd5" : "#dcfce7" }} />
            <FieldArray name={featuresFieldName}>
              {({ push, remove }) => (
                <Box sx={{ mt: 1.5 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      width: "100%",
                      gap: 1.25,
                      flexWrap: "wrap",
                      mb: { xs: 1.5, sm: 2 },
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 700,
                        fontSize: { xs: "0.92rem", sm: "1rem" },
                        color: "#1e293b",
                      }}
                    >
                      {featuresTitle}
                    </Typography>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<AddIcon sx={{ fontSize: { xs: 16, sm: 18 } }} />}
                      onClick={() =>
                        push({ title: "", type: "NORMAL", value: "true" })
                      }
                      sx={{
                        ml: "auto",
                        borderColor: accentColor,
                        color: accentColor,
                        bgcolor: "white",
                        textTransform: "none",
                        borderRadius: "8px",
                        fontWeight: 600,
                        fontFamily: FONTS.OUTFIT,
                        fontSize: { xs: "12px", sm: "13px" },
                        px: { xs: 1.4, sm: 2 },
                        height: { xs: "32px", sm: "34px" },
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        "&:hover": {
                          borderColor: accentDark,
                          bgcolor: hoverBg,
                        },
                      }}
                    >
                      Add Feature
                    </Button>
                  </Box>

                  {(featuresList || []).map((item: any, index: number) => {
                    const featTitle =
                      item?.title ??
                      (typeof item === "string" ? item : item?.key ?? "");
                    const featType = item?.type || "NORMAL";
                    const featValue =
                      item?.value !== undefined ? item.value : "";

                    return (
                      <Box
                        key={`${planKey}-feat-${index}`}
                        sx={{
                          display: "flex",
                          flexDirection: { xs: "column", sm: "row" },
                          gap: { xs: 1.25, sm: 1.5 },
                          alignItems: { xs: "stretch", sm: "center" },
                          mb: 1.5,
                          p: { xs: 1.5, sm: 0 },
                          bgcolor: { xs: "#FFFFFF", sm: "transparent" },
                          border: { xs: "1px solid #EFEAE3", sm: "none" },
                          borderRadius: "12px",
                        }}
                      >
                        <TextField
                          size="small"
                          name={`${featuresFieldName}.${index}.title`}
                          placeholder={featureTitlePlaceholder}
                          value={featTitle}
                          onKeyDown={allowOnlyTitleCharsOnKeyDown}
                          onChange={(e) => {
                            const sanitized = sanitizeTitleInput(e.target.value);
                            if (formik?.setFieldValue) {
                              formik.setFieldValue(
                                `${featuresFieldName}.${index}.title`,
                                sanitized,
                              );
                            } else {
                              handleChange(e as any);
                            }
                          }}
                          onBlur={handleBlur}
                          sx={{
                            ...adminFieldSx,
                            flex:
                              featType === "PRICE"
                                ? { xs: "none", sm: 3 }
                                : { xs: "none", sm: 4 },
                          }}
                        />

                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            flex:
                              featType === "PRICE"
                                ? { xs: "none", sm: 2.7 }
                                : { xs: "none", sm: 1.5 },
                          }}
                        >
                          <FormControl
                            size="small"
                            sx={{
                              ...adminFieldSx,
                              flex: 1,
                              minWidth: { xs: 0, sm: "115px" },
                            }}
                          >
                            <InputLabel id={`${planKey}-type-label-${index}`}>
                              Type
                            </InputLabel>
                            <Select
                              labelId={`${planKey}-type-label-${index}`}
                              label="Type"
                              name={`${featuresFieldName}.${index}.type`}
                              value={featType}
                              onChange={handleChange as any}
                              onBlur={handleBlur as any}
                            >
                              <MenuItem
                                value="NORMAL"
                                sx={{ fontFamily: FONTS.OUTFIT, fontSize: "13px" }}
                              >
                                NORMAL
                              </MenuItem>
                              <MenuItem
                                value="PRICE"
                                sx={{ fontFamily: FONTS.OUTFIT, fontSize: "13px" }}
                              >
                                PRICE
                              </MenuItem>
                            </Select>
                          </FormControl>

                          {featType === "PRICE" && (
                            <TextField
                              size="small"
                              name={`${featuresFieldName}.${index}.value`}
                              placeholder={featurePricePlaceholder}
                              type="number"
                              value={featValue === "true" ? "" : featValue}
                              onChange={(e: any) => handleChange(e)}
                              onKeyDown={(e) => {
                                if (e.key === "-" || e.key === "e")
                                  e.preventDefault();
                              }}
                              onWheel={(e: any) => e.target.blur()}
                              onBlur={handleBlur}
                              slotProps={{
                                htmlInput: isBasic
                                  ? { min: 1, max: 1000000 }
                                  : { min: 0 },
                              }}
                              sx={{
                                ...adminFieldSx,
                                flex: 1.25,
                              }}
                            />
                          )}

                          <IconButton
                            size="small"
                            onClick={() => remove(index)}
                            sx={{
                              color: "#ef4444",
                              bgcolor: "#fef2f2",
                              borderRadius: "10px",
                              width: { xs: "38px", sm: "40px" },
                              height: { xs: "38px", sm: "40px" },
                              flexShrink: 0,
                              "&:hover": { bgcolor: "#fee2e2" },
                            }}
                          >
                            <DeleteIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </FieldArray>
          </Grid>

          {/* Purohit Carry Items */}
          {showCarryItems && (
            <Grid size={{ xs: 12 }}>
              <Divider sx={{ my: 0.75, borderColor: isBasic ? "#ffedd5" : "#dcfce7" }} />
              <FieldArray name={carryFieldName}>
                {({ push, remove }) => (
                  <Box sx={{ mt: 1.5 }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        width: "100%",
                        gap: 1.25,
                        flexWrap: "wrap",
                        mb: { xs: 1.5, sm: 2 },
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.9 }}>
                        <InventoryIcon
                          sx={{ color: accentColor, fontSize: "1.15rem" }}
                        />
                        <Typography
                          sx={{
                            fontFamily: FONTS.OUTFIT,
                            fontWeight: 700,
                            fontSize: { xs: "0.92rem", sm: "1rem" },
                            color: "#1e293b",
                          }}
                        >
                          {carryTitle}
                        </Typography>
                      </Box>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<AddIcon sx={{ fontSize: { xs: 16, sm: 18 } }} />}
                        onClick={() => push("")}
                        sx={{
                          ml: "auto",
                          borderColor: accentColor,
                          color: accentColor,
                          bgcolor: "white",
                          textTransform: "none",
                          borderRadius: "8px",
                          fontWeight: 600,
                          fontFamily: FONTS.OUTFIT,
                          fontSize: { xs: "12px", sm: "13px" },
                          px: { xs: 1.4, sm: 2 },
                          height: { xs: "32px", sm: "34px" },
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                          "&:hover": {
                            borderColor: accentDark,
                            bgcolor: hoverBg,
                          },
                        }}
                      >
                        Add Carry Item
                      </Button>
                    </Box>

                    {(carryList || []).map((item: string, index: number) => (
                      <Box
                        key={`${planKey}-carry-${index}`}
                        sx={{
                          display: "flex",
                          gap: { xs: 1, sm: 1.5 },
                          alignItems: "center",
                          mb: 1.25,
                        }}
                      >
                        <TextField
                          fullWidth
                          size="small"
                          name={`${carryFieldName}.${index}`}
                          placeholder={carryPlaceholder}
                          value={item}
                          onKeyDown={allowOnlyTitleCharsOnKeyDown}
                          onChange={(e) => {
                            const sanitized = sanitizeTitleInput(e.target.value);
                            if (formik?.setFieldValue) {
                              formik.setFieldValue(
                                `${carryFieldName}.${index}`,
                                sanitized,
                              );
                            } else {
                              handleChange(e as any);
                            }
                          }}
                          onBlur={handleBlur}
                          sx={adminFieldSx}
                        />
                        <IconButton
                          size="small"
                          onClick={() => remove(index)}
                          sx={{
                            color: "#ef4444",
                            bgcolor: "#fef2f2",
                            borderRadius: "10px",
                            width: { xs: "38px", sm: "40px" },
                            height: { xs: "38px", sm: "40px" },
                            flexShrink: 0,
                            "&:hover": { bgcolor: "#fee2e2" },
                          }}
                        >
                          <DeleteIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                )}
              </FieldArray>
            </Grid>
          )}
        </Grid>
      </Box>
    );
  };

  return (
    <Grid size={{ xs: 12 }}>
      <Divider sx={{ my: { xs: 1.5, sm: 2 } }} />
      <Typography
        variant="h6"
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 800,
          fontSize: { xs: "1.02rem", sm: "1.15rem" },
          color: "#1e293b",
          mb: { xs: 1.75, sm: 2.25 },
        }}
      >
        {isOnlineOnly
          ? "Online Pooja Package"
          : "Service Plans & Purohit Carry Items"}
      </Typography>

      <Box
        sx={{
          display: "flex",
          gap: { xs: 1.2, sm: 1.75 },
          flexWrap: "wrap",
          mb: { xs: 2.25, sm: 2.75 },
        }}
      >
        <Button
          variant={selectedPlanTab === "basic" ? "contained" : "outlined"}
          onClick={() => setSelectedPlanTab("basic")}
          startIcon={isOnlineOnly ? <VideocamIcon /> : undefined}
          sx={{
            borderRadius: "10px",
            px: { xs: 2, sm: 3 },
            height: { xs: "36px", sm: "40px" },
            fontSize: { xs: "13px", sm: "14px" },
            whiteSpace: "nowrap",
            fontWeight: 700,
            textTransform: "none",
            fontFamily: FONTS.OUTFIT,
            boxShadow: "none",
            "&:hover": { boxShadow: "none" },
            ...(selectedPlanTab === "basic"
              ? {
                  bgcolor: "#FF6200 !important",
                  color: "white !important",
                }
              : {
                  borderColor: hasBasicError ? "#ef4444" : "#cbd5e1",
                  color: hasBasicError ? "#ef4444" : "#475569",
                }),
          }}
        >
          {isOnlineOnly ? "Online Pooja Package" : "Basic Plan"}
        </Button>
        {!isOnlineOnly && (
          <Button
            variant={selectedPlanTab === "standard" ? "contained" : "outlined"}
            onClick={() => setSelectedPlanTab("standard")}
            sx={{
              borderRadius: "10px",
              px: { xs: 2, sm: 3 },
              height: { xs: "36px", sm: "40px" },
              fontSize: { xs: "13px", sm: "14px" },
              whiteSpace: "nowrap",
              fontWeight: 700,
              textTransform: "none",
              fontFamily: FONTS.OUTFIT,
              boxShadow: "none",
              "&:hover": { boxShadow: "none" },
              ...(selectedPlanTab === "standard"
                ? {
                    bgcolor: "#FF6200 !important",
                    color: "white !important",
                  }
                : {
                    borderColor: hasStandardError ? "#ef4444" : "#cbd5e1",
                    color: hasStandardError ? "#ef4444" : "#475569",
                  }),
            }}
          >
            Standard Plan
          </Button>
        )}
      </Box>

      {selectedPlanTab === "basic" && renderPlanPanel("basic")}
      {!isOnlineOnly &&
        selectedPlanTab === "standard" &&
        renderPlanPanel("standard")}
    </Grid>
  );
}
