"use client";

import { Grid, TextField } from "@mui/material";
import React from "react";
import { adminFieldSx } from "./ServiceBasicFields";

interface ServicePricingFieldsProps {
  values: {
    tokenPercentage: string | number;
    commissionPercentage: string | number;
    durationMinutes: string | number;
  };
  errors: Record<string, any>;
  touched: Record<string, any>;
  handleChange: React.ChangeEventHandler<HTMLInputElement>;
  handleBlur: React.FocusEventHandler<HTMLInputElement>;
}

export default function ServicePricingFields({
  values,
  errors,
  touched,
  handleChange,
  handleBlur,
}: ServicePricingFieldsProps) {
  return (
    <>
      {/* Token Percentage */}
      <Grid size={{ xs: 12, md: 4 }}>
        <TextField
          fullWidth
          size="small"
          name="tokenPercentage"
          label="Token Percentage (%) *"
          placeholder="e.g. 30.00"
          variant="outlined"
          type="number"
          value={values.tokenPercentage}
          onChange={(e: any) => {
            const val = e.target.value;
            if (val === "") {
              handleChange(e);
              return;
            }
            const num = Number(val);
            if (isNaN(num) || num < 0 || num > 100) return;
            handleChange(e as any);
          }}
          onKeyDown={(e) => {
            if (e.key === "-" || e.key === "e") e.preventDefault();
          }}
          onWheel={(e: any) => e.target.blur()}
          onBlur={handleBlur}
          error={touched.tokenPercentage && Boolean(errors.tokenPercentage)}
          helperText={touched.tokenPercentage && errors.tokenPercentage}
          slotProps={{ htmlInput: { min: 0, max: 100 } }}
          sx={adminFieldSx}
        />
      </Grid>

      {/* Commission Percentage */}
      <Grid size={{ xs: 12, md: 4 }}>
        <TextField
          fullWidth
          size="small"
          name="commissionPercentage"
          label="Commission Percentage (%) *"
          placeholder="e.g. 10"
          variant="outlined"
          type="number"
          value={values.commissionPercentage}
          onChange={(e: any) => {
            const val = e.target.value;
            if (val === "") {
              handleChange(e);
              return;
            }
            const num = Number(val);
            if (isNaN(num) || num < 0 || num > 100) return;
            handleChange(e as any);
          }}
          onKeyDown={(e) => {
            if (e.key === "-" || e.key === "e") e.preventDefault();
          }}
          onWheel={(e: any) => e.target.blur()}
          onBlur={handleBlur}
          error={
            touched.commissionPercentage &&
            Boolean(errors.commissionPercentage)
          }
          helperText={
            touched.commissionPercentage && errors.commissionPercentage
          }
          slotProps={{ htmlInput: { min: 0, max: 100 } }}
          sx={adminFieldSx}
        />
      </Grid>

      {/* Duration */}
      <Grid size={{ xs: 12, md: 4 }}>
        <TextField
          fullWidth
          size="small"
          name="durationMinutes"
          label="Duration (Minutes) *"
          placeholder="e.g. 120"
          variant="outlined"
          type="number"
          value={values.durationMinutes}
          onChange={(e: any) => {
            if (Number(e.target.value) < 0) return;
            handleChange(e as any);
          }}
          onKeyDown={(e) => {
            if (e.key === "-" || e.key === "e") e.preventDefault();
          }}
          onWheel={(e: any) => e.target.blur()}
          onBlur={handleBlur}
          error={touched.durationMinutes && Boolean(errors.durationMinutes)}
          helperText={touched.durationMinutes && errors.durationMinutes}
          slotProps={{ htmlInput: { min: 0 } }}
          sx={adminFieldSx}
        />
      </Grid>
    </>
  );
}
