"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import {
  allowOnlyTitleCharsOnKeyDown,
  sanitizeTitleInput,
  allowOnlyDescriptionCharsOnKeyDown,
  sanitizeDescriptionInput,
} from "@/utils/helpers";

import { getServiceCategoriesAPI } from "@/api/serviceControllers";
import { getTemplesAPI } from "@/api/templeControllers";
import {
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect, useState } from "react";

import { ServiceBasicFieldsProps } from "@/utils/types";

export const adminFieldSx = {
  "& .MuiOutlinedInput-root, & .MuiPickersOutlinedInput-root": {
    borderRadius: "12px",
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "13px", sm: "13.5px" },
    bgcolor: "#FFFFFF",
    "& fieldset, & .MuiPickersOutlinedInput-notchedOutline": {
      borderColor: "#EFE6D5",
    },
    "&:hover fieldset, &:hover .MuiPickersOutlinedInput-notchedOutline": {
      borderColor: "#FFD4BC",
    },
    "&.Mui-focused fieldset, &.Mui-focused .MuiPickersOutlinedInput-notchedOutline": {
      borderColor: COLORS.PRIMARY,
    },
    "&.Mui-error fieldset, &.Mui-error .MuiPickersOutlinedInput-notchedOutline": {
      borderColor: "#EF4444",
    },
    "&.MuiInputBase-sizeSmall:not(.MuiInputBase-multiline)": {
      minHeight: { xs: "40px", sm: "42px" },
    },
  },
  "& .MuiPickersOutlinedInput-root": {
    minHeight: { xs: "40px", sm: "42px" },
    height: { xs: "40px", sm: "42px" },
  },
  "& .MuiPickersSectionList-root": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "13px", sm: "13.5px" },
    color: "#1E293B",
    py: "8px !important",
  },
  "& .MuiInputBase-input:not(textarea), & .MuiOutlinedInput-input:not(textarea)": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "13px", sm: "13.5px" },
    color: "#1E293B",
  },
  "& textarea": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "13px", sm: "13.5px" },
    color: "#1E293B",
    lineHeight: 1.5,
  },
  "& .MuiSelect-select": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "13px", sm: "13.5px" },
    color: "#1E293B",
    display: "flex",
    alignItems: "center",
  },
  "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus, & input:-webkit-autofill:active": {
    WebkitBoxShadow: "0 0 0 1000px #FFFFFF inset !important",
    WebkitTextFillColor: "#1e293b !important",
    caretColor: "#1e293b",
    transition: "background-color 50000s ease-in-out 0s",
  },
  "& .MuiInputLabel-root": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "13px", sm: "13.5px" },
    color: "#64748B",
    "&.Mui-focused": { color: COLORS.PRIMARY },
    "&.Mui-error": { color: "#EF4444" },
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

export default function ServiceBasicFields({
  values,
  errors,
  touched,
  handleChange,
  handleBlur,
  setFieldValue,
  setFieldTouched,
}: ServiceBasicFieldsProps) {
  const [categories, setCategories] = useState<any[]>([]);
  const [temples, setTemples] = useState<any[]>([]);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await getServiceCategoriesAPI(1, 100, "", true, "SERVICE");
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
        console.error("Failed to load categories for dropdown", err);
      }
    };

    const fetchTemples = async () => {
      try {
        const res = await getTemplesAPI(1, 100, "", true);
        let list: any[] = [];
        if (res) {
          if (Array.isArray(res)) list = res;
          else if (Array.isArray(res.data)) list = res.data;
          else if (res.data?.data && Array.isArray(res.data.data)) list = res.data.data;
          else if (res.data?.temples && Array.isArray(res.data.temples)) list = res.data.temples;
          else if (res.temples && Array.isArray(res.temples)) list = res.temples;
        }
        setTemples(list);
      } catch (err) {
        console.error("Failed to load temples for dropdown", err);
      }
    };

    fetchCats();
    fetchTemples();
  }, []);

  return (
    <>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          size="small"
          name="name"
          label="Service Name *"
          placeholder="e.g., Satyanarayan Katha"
          variant="outlined"
          value={values.name}
          onKeyDown={allowOnlyTitleCharsOnKeyDown}
          onChange={(e) => {
            const sanitized = sanitizeTitleInput(e.target.value);
            if (setFieldValue) {
              setFieldValue("name", sanitized);
            } else {
              handleChange(e as any);
            }
            if (setFieldTouched) setFieldTouched("name", true, false);
          }}
          onBlur={handleBlur}
          error={
            Boolean(errors.name) &&
            (touched.name || Boolean(values.name))
          }
          helperText={
            (touched.name || Boolean(values.name)) ? errors.name : undefined
          }
          sx={adminFieldSx}
        />
      </Grid>

      {/* Select Category */}
      <Grid size={{ xs: 12, md: 4 }}>
        <FormControl
          fullWidth
          size="small"
          variant="outlined"
          error={
            Boolean(errors.categoryId) &&
            (touched.categoryId || Boolean(values.categoryId))
          }
          sx={adminFieldSx}
        >
          <InputLabel id="service-category-label" shrink>
            Select Category *
          </InputLabel>
          <Select
            labelId="service-category-label"
            label="Select Category *"
            name="categoryId"
            value={values.categoryId || ""}
            displayEmpty
            renderValue={(selected) => {
              if (!selected) {
                return (
                  <Typography
                    component="span"
                    sx={{
                      color: "#94a3b8",
                      fontFamily: FONTS.OUTFIT,
                      fontSize: { xs: "13px", sm: "13.5px" },
                    }}
                  >
                    Select Service Category
                  </Typography>
                );
              }
              const cat = categories.find(
                (c: any) => String(c.id || c._id) === String(selected)
              );
              return cat ? (cat.name || cat.title) : selected;
            }}
            onChange={(e: any) => {
              if (setFieldValue) {
                setFieldValue("categoryId", e.target.value);
              } else {
                handleChange(e);
              }
              if (setFieldTouched) setFieldTouched("categoryId", true, false);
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
            {categories.map((cat: any) => (
              <MenuItem
                key={cat.id || cat._id}
                value={cat.id || cat._id}
                sx={{ fontFamily: FONTS.OUTFIT, fontSize: { xs: "13px", sm: "13.5px" } }}
              >
                {cat.name || cat.title}
              </MenuItem>
            ))}
          </Select>
          {(touched.categoryId || Boolean(values.categoryId)) && errors.categoryId && (
            <FormHelperText>{errors.categoryId}</FormHelperText>
          )}
        </FormControl>
      </Grid>

      {/* Select Temple */}
      <Grid size={{ xs: 12, md: 4 }}>
        <FormControl
          fullWidth
          size="small"
          variant="outlined"
          error={touched.templeId && Boolean(errors.templeId)}
          sx={adminFieldSx}
        >
          <InputLabel id="service-temple-label" shrink>
            Select Temple
          </InputLabel>
          <Select
            labelId="service-temple-label"
            label="Select Temple"
            name="templeId"
            value={values.templeId || ""}
            displayEmpty
            renderValue={(selected) => {
              if (!selected) {
                return (
                  <Typography
                    component="span"
                    sx={{
                      color: "#94a3b8",
                      fontFamily: FONTS.OUTFIT,
                      fontSize: { xs: "13px", sm: "13.5px" },
                    }}
                  >
                    Select Temple
                  </Typography>
                );
              }
              const temple = temples.find(
                (t: any) => String(t.id || t._id) === String(selected)
              );
              return temple ? temple.name : selected;
            }}
            onChange={(e: any) => {
              if (setFieldValue) {
                setFieldValue("templeId", e.target.value);
              } else {
                handleChange(e);
              }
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
            {temples.map((temple: any) => (
              <MenuItem
                key={temple.id || temple._id}
                value={temple.id || temple._id}
                sx={{ fontFamily: FONTS.OUTFIT, fontSize: { xs: "13px", sm: "13.5px" } }}
              >
                {temple.name}
              </MenuItem>
            ))}
          </Select>
          {touched.templeId && errors.templeId && (
            <FormHelperText>{errors.templeId}</FormHelperText>
          )}
        </FormControl>
      </Grid>

      {/* Sort Order */}
      <Grid size={{ xs: 12, md: 4 }}>
        <TextField
          fullWidth
          size="small"
          name="sortOrder"
          label="Sort Order"
          placeholder="e.g. 1, 2, 3..."
          variant="outlined"
          type="number"
          value={values.sortOrder ?? ""}
          onChange={(e: any) => {
            handleChange(e);
            if (setFieldTouched) setFieldTouched("sortOrder", true, true);
          }}
          onKeyDown={(e) => {
            if (["-", "+", "e", "E", "."].includes(e.key)) {
              e.preventDefault();
            }
          }}
          onWheel={(e: any) => e.target.blur()}
          onBlur={handleBlur}
          error={touched.sortOrder && Boolean(errors.sortOrder)}
          helperText={
            touched.sortOrder && errors.sortOrder
              ? (errors.sortOrder as string)
              : undefined
          }
          slotProps={{
            htmlInput: {
              min: 1,
              max: 1000,
              step: 1,
            },
          }}
          sx={adminFieldSx}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          size="small"
          multiline
          rows={3.5}
          name="description"
          label="Description *"
          placeholder="Describe the ritual..."
          variant="outlined"
          value={values.description}
          onKeyDown={allowOnlyDescriptionCharsOnKeyDown}
          onChange={(e) => {
            const sanitized = sanitizeDescriptionInput(e.target.value);
            if (setFieldValue) {
              setFieldValue("description", sanitized);
            } else {
              handleChange(e as any);
            }
            if (setFieldTouched) setFieldTouched("description", true, false);
          }}
          onBlur={handleBlur}
          error={
            Boolean(errors.description) &&
            (touched.description || Boolean(values.description))
          }
          helperText={
            (touched.description || Boolean(values.description))
              ? errors.description
              : undefined
          }
          sx={adminFieldSx}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          size="small"
          name="metaTitle"
          label="Meta Title (SEO)"
          placeholder="e.g., Book Online Annaprashan Pooja | Expert Vedic Acharya"
          variant="outlined"
          value={values.metaTitle || ""}
          onChange={handleChange}
          onBlur={handleBlur}
          error={Boolean(touched.metaTitle && errors.metaTitle)}
          helperText={touched.metaTitle ? errors.metaTitle : undefined}
          sx={adminFieldSx}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          size="small"
          multiline
          rows={2.5}
          name="metaDescription"
          label="Meta Description (SEO)"
          placeholder="Enter meta description for search engines..."
          variant="outlined"
          value={values.metaDescription || ""}
          onChange={handleChange}
          onBlur={handleBlur}
          error={Boolean(touched.metaDescription && errors.metaDescription)}
          helperText={touched.metaDescription ? errors.metaDescription : undefined}
          sx={adminFieldSx}
        />
      </Grid>
    </>
  );
}
