"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import { PRODUCT_PRICING_UNIT, formatPricingUnit } from "@/api/productControllers";
import { getServiceCategoriesAPI } from "@/api/serviceControllers";
import { adminFieldSx } from "@/components/layouts/adminLayout/services/ServiceBasicFields";
import { FormControl, FormHelperText, Grid, InputLabel, MenuItem, Select, TextField } from "@mui/material";
import { useFormikContext } from "formik";
import React, { useEffect, useState } from "react";

export const productFieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    bgcolor: "#FFFFFF",
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "13px", sm: "14px" },
    "&:not(.MuiInputBase-multiline)": {
      minHeight: { xs: "40px", sm: "42px" },
    },
    "& fieldset": { borderColor: "#E2E8F0" },
    "&:hover fieldset": { borderColor: COLORS.PRIMARY },
    "&.Mui-focused fieldset": { borderColor: COLORS.PRIMARY },
  },
  "& .MuiInputBase-input:not(textarea)": {
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "13px", sm: "14px" },
    color: "#1E293B",
    py: { xs: "8.5px", sm: "9.5px" },
  },
  "& .MuiSelect-select": {
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "13px", sm: "14px" },
    color: "#1E293B",
    display: "flex",
    alignItems: "center",
    py: { xs: "8.5px !important", sm: "9.5px !important" },
  },
  "& textarea": {
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "13px", sm: "14px" },
    color: "#1E293B",
    lineHeight: 1.5,
  },
  "& .MuiInputLabel-root": {
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "13px", sm: "14px" },
    color: "#64748B",
    "&.Mui-focused": { color: COLORS.PRIMARY },
    "&.Mui-error": { color: "#EF4444" },
  },
};

const PRICING_UNITS = Object.values(PRODUCT_PRICING_UNIT) as string[];

interface FormValues {
  name: string;
  price: string | number;
  pricingUnit: string;
  quantity: string | number;
  description: string;
  categoryId?: string | number;
}

export default function ProductBasicFields() {
  const { values, handleChange, handleBlur, touched, errors, setFieldTouched } =
    useFormikContext<FormValues>();
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await getServiceCategoriesAPI(1, 100, "", true, "PRODUCT");
        let list: any[] = [];
        if (res) {
          if (Array.isArray(res)) list = res;
          else if (res.data) {
            if (Array.isArray(res.data.data)) list = res.data.data;
            else if (Array.isArray(res.data)) list = res.data;
            else if (Array.isArray(res.data.categories)) list = res.data.categories;
          } else if (res.categories && Array.isArray(res.categories)) {
            list = res.categories;
          }
        }
        const activeOnly = list.filter((c: any) => c.isActive !== false);
        setCategories(activeOnly);
      } catch (err) {
        console.error("Failed to load product categories for dropdown", err);
      }
    };
    fetchCats();
  }, []);

  return (
    <>
      {/* Product Name */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          size="small"
          label="Product Name *"
          name="name"
          placeholder="e.g. Pure Brass Pooja Thali Set"
          variant="outlined"
          value={values.name}
          onChange={(e) => {
            handleChange(e);
            setFieldTouched("name", true, false);
          }}
          onBlur={handleBlur}
          error={
            Boolean(errors.name) &&
            (touched.name || Boolean(values.name))
          }
          helperText={
            (touched.name || Boolean(values.name))
              ? (errors.name as string)
              : undefined
          }
          sx={adminFieldSx}
        />
      </Grid>

      {/* Product Category */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <FormControl
          fullWidth
          size="small"
          variant="outlined"
          sx={adminFieldSx}
          error={
            Boolean(errors.categoryId) &&
            (touched.categoryId || Boolean(values.categoryId))
          }
        >
          <InputLabel id="product-category-label">Category *</InputLabel>
          <Select
            labelId="product-category-label"
            label="Category *"
            name="categoryId"
            value={values.categoryId || ""}
            onChange={(e) => {
              handleChange(e);
              setFieldTouched("categoryId", true, false);
            }}
            onBlur={handleBlur}
            MenuProps={{
              disableScrollLock: true,
              anchorOrigin: {
                vertical: "bottom",
                horizontal: "left",
              },
              transformOrigin: {
                vertical: "top",
                horizontal: "left",
              },
              slotProps: {
                paper: {
                  sx: {
                    mt: 1,
                    borderRadius: "12px",
                    maxHeight: 280,
                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.08)",
                  },
                },
              },
            }}
          >
            {categories.map((cat) => (
              <MenuItem
                key={cat.id || cat._id}
                value={cat.id || cat._id}
                sx={{ fontFamily: FONTS.OUTFIT, fontSize: "13.5px" }}
              >
                {cat.name || cat.title}
              </MenuItem>
            ))}
          </Select>
          {(touched.categoryId || Boolean(values.categoryId)) && errors.categoryId && (
            <FormHelperText>{errors.categoryId as string}</FormHelperText>
          )}
        </FormControl>
      </Grid>

      {/* Price */}
      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField
          fullWidth
          size="small"
          label="Price (₹) *"
          name="price"
          type="number"
          placeholder="e.g. 1450.00"
          variant="outlined"
          value={values.price}
          onChange={(e: any) => {
            if (Number(e.target.value) < 0) return;
            handleChange(e as any);
            setFieldTouched("price", true, false);
          }}
          onKeyDown={(e) => {
            if (e.key === "-" || e.key === "e") e.preventDefault();
          }}
          onBlur={handleBlur}
          error={
            Boolean(errors.price) &&
            (touched.price || Boolean(values.price !== ""))
          }
          helperText={
            (touched.price || Boolean(values.price !== ""))
              ? (errors.price as string)
              : undefined
          }
          slotProps={{ htmlInput: { min: 0 } }}
          sx={adminFieldSx}
        />
      </Grid>

      {/* Pricing Unit */}
      <Grid size={{ xs: 12, sm: 4 }}>
        <FormControl
          fullWidth
          size="small"
          variant="outlined"
          sx={adminFieldSx}
          error={touched.pricingUnit && Boolean(errors.pricingUnit)}
        >
          <InputLabel id="pricing-unit-label">Pricing Unit *</InputLabel>
          <Select
            labelId="pricing-unit-label"
            label="Pricing Unit *"
            name="pricingUnit"
            value={values.pricingUnit || ""}
            onChange={(e) => {
              handleChange(e);
              setFieldTouched("pricingUnit", true, false);
            }}
            onBlur={handleBlur}
            MenuProps={{
              disableScrollLock: true,
              anchorOrigin: {
                vertical: "bottom",
                horizontal: "left",
              },
              transformOrigin: {
                vertical: "top",
                horizontal: "left",
              },
              slotProps: {
                paper: {
                  sx: {
                    mt: 1,
                    borderRadius: "12px",
                    maxHeight: 280,
                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.08)",
                  },
                },
              },
            }}
          >
            {PRICING_UNITS.map((unit) => (
              <MenuItem
                key={unit}
                value={unit}
                sx={{ fontFamily: FONTS.OUTFIT, fontSize: "13.5px" }}
              >
                {formatPricingUnit(unit)}
              </MenuItem>
            ))}
          </Select>
          {touched.pricingUnit && errors.pricingUnit && (
            <FormHelperText>{errors.pricingUnit as string}</FormHelperText>
          )}
        </FormControl>
      </Grid>

      {/* Quantity */}
      <Grid size={{ xs: 12, sm: 4 }}>
        <TextField
          fullWidth
          size="small"
          label="Quantity *"
          name="quantity"
          type="number"
          placeholder="e.g. 10"
          variant="outlined"
          value={values.quantity}
          onChange={(e: any) => {
            if (Number(e.target.value) < 0) return;
            handleChange(e as any);
            setFieldTouched("quantity", true, false);
          }}
          onKeyDown={(e) => {
            if (e.key === "-" || e.key === "e") e.preventDefault();
          }}
          onBlur={handleBlur}
          error={
            Boolean(errors.quantity) &&
            (touched.quantity || Boolean(values.quantity !== ""))
          }
          helperText={
            (touched.quantity || Boolean(values.quantity !== ""))
              ? (errors.quantity as string)
              : undefined
          }
          slotProps={{ htmlInput: { min: 0 } }}
          sx={adminFieldSx}
        />
      </Grid>
    </>
  );
}
