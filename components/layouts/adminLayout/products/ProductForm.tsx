"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Grid,
  Paper,
} from "@mui/material";
import { FormikProvider, useFormik } from "formik";
import NextLink from "next/link";
import React, { useState } from "react";
import * as Yup from "yup";

import AdminDetailsHeader from "@/components/layouts/adminLayout/common/AdminDetailsHeader";
import FormikValidationSnackbar from "@/components/widgets/FormikValidationSnackbar";
import ProductBasicFields from "./widgets/ProductBasicFields";
import ProductDescriptionField from "./widgets/ProductDescriptionField";
import ProductImageUpload from "./widgets/ProductImageUpload";

import { convertImageToWebP } from "@/utils/imageHelper";
import { useSnackbarStore } from "@/stores/snackbarStore";

const validationSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .required("Product name is required")
    .min(2, "Product name must be at least 2 characters")
    .max(120, "Product name cannot exceed 120 characters")
    .matches(
      /^[a-zA-Z0-9\s&',.\-()%/]+$/,
      "Product name should contain valid words and letters (no disallowed symbols)"
    )
    .test("has-letters", "Product name must contain letters, not just numbers or symbols", (val) => {
      if (!val) return false;
      return /[a-zA-Z]/.test(val);
    }),
  description: Yup.string()
    .trim()
    .required("Description is required")
    .min(10, "Description must be at least 10 characters")
    .test(
      "meaningful-text",
      "Description must contain meaningful text with letters, not just symbols",
      (val) => {
        if (!val) return false;
        const letters = (val.match(/[a-zA-Z]/g) || []).length;
        return val.trim().length >= 10 && letters >= 5;
      }
    ),
  price: Yup.number()
    .typeError("Price must be a valid number")
    .required("Price is required")
    .min(0, "Cannot be negative"),
  pricingUnit: Yup.string().required("Pricing unit is required"),
  quantity: Yup.number()
    .typeError("Quantity must be a valid number")
    .required("Quantity is required")
    .min(0, "Cannot be negative"),
  categoryId: Yup.mixed()
    .test("not-empty", "Please select a product category", (val) => Boolean(val && String(val).trim() !== ""))
    .required("Please select a product category"),
});

export interface ProductFormValues {
  name: string;
  description: string;
  price: string | number;
  pricingUnit: string;
  quantity: string | number;
  categoryId?: string | number;
}

interface ProductFormProps {
  initialValues?: ProductFormValues;
  existingImageUrl?: string | null;
  onSubmit: (formData: FormData) => Promise<void>;
  title: string;
  submitButtonText: string;
  isEdit?: boolean;
}

export default function ProductForm({
  initialValues = {
    name: "",
    description: "",
    price: "",
    pricingUnit: "",
    quantity: "",
    categoryId: "",
  },
  existingImageUrl = null,
  onSubmit,
  title,
  submitButtonText,
  isEdit = false,
}: ProductFormProps) {
  const { showSnackbar } = useSnackbarStore();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    existingImageUrl,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formik = useFormik({
    initialValues,
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values) => {
      if (isEdit) {
        const isNameSame = (values.name || "").trim() === (initialValues.name || "").trim();
        const isDescSame = (values.description || "").trim() === (initialValues.description || "").trim();
        const isPriceSame = Number(values.price) === Number(initialValues.price);
        const isUnitSame = String(values.pricingUnit || "").trim() === String(initialValues.pricingUnit || "").trim();
        const isQtySame = Number(values.quantity ?? 0) === Number(initialValues.quantity ?? 0);
        const isCategorySame = String(values.categoryId ?? "") === String(initialValues.categoryId ?? "");
        const isImageSame = !imageFile;

        if (isNameSame && isDescSame && isPriceSame && isUnitSame && isQtySame && isCategorySame && isImageSame) {
          showSnackbar("No changes have been made to the product", "info");
          return;
        }
      }

      setIsSubmitting(true);
      try {
        const formData = new FormData();
        formData.append("name", values.name);
        formData.append("description", values.description);
        formData.append("price", String(values.price));
        formData.append("pricingUnit", values.pricingUnit);
        formData.append("quantity", String(values.quantity ?? 0));
        if (values.categoryId) {
          formData.append("categoryId", String(values.categoryId));
        }
        formData.append("isActive", "true");
        if (imageFile) {
          formData.append("image", imageFile);
        } else if (existingImageUrl && imagePreview) {
          let fileToSend: File | null = null;
          try {
            const imgRes = await fetch(existingImageUrl);
            if (imgRes.ok) {
              const blob = await imgRes.blob();
              const ext = blob.type?.split("/")[1] || "webp";
              fileToSend = new File([blob], `product_image.${ext}`, {
                type: blob.type || "image/webp",
              });
            }
          } catch (err) {
            console.error("Could not fetch existing product image:", err);
          }
          if (fileToSend) {
            formData.append("image", fileToSend);
          }
          formData.append("imageUrl", existingImageUrl);
        } else if (!imagePreview && existingImageUrl) {
          formData.append("imageUrl", "");
        }
        await onSubmit(formData);
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const webpFile = await convertImageToWebP(file);
      setImageFile(webpFile);
      setImagePreview(URL.createObjectURL(webpFile));
      e.target.value = "";
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  return (
    <FormikProvider value={formik}>
      <Box
        component="form"
        onSubmit={formik.handleSubmit}
        noValidate
        sx={{
          width: "100%",
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: { xs: 2, sm: 2.5, md: 3 },
          pb: { xs: 3, sm: 4 },
        }}
      >
        <FormikValidationSnackbar />

        {/* Header & Breadcrumbs */}
        <AdminDetailsHeader
          title={title}
          breadcrumbs={[
            { label: "Products", href: "/admin/products" },
            { label: isEdit ? "Edit Product" : "Add Product" },
          ]}
          backHref="/admin/products"
          backLabel="Back to Products"
        />

        {/* Main Form Paper */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3, md: 3.5 },
            borderRadius: { xs: "14px", sm: "18px" },
            border: "1px solid #EFEAE3",
            bgcolor: "white",
            boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
          }}
        >
          <Grid container spacing={{ xs: 2, sm: 2.5 }}>
            {/* Image Upload Widget */}
            <Grid size={{ xs: 12 }}>
              <ProductImageUpload
                imagePreview={imagePreview}
                imageFile={imageFile}
                onImageChange={handleImageChange}
                onRemoveImage={handleRemoveImage}
              />
            </Grid>

            {/* Basic Detail Fields Widget (Name, Category, Price, Pricing Unit, Quantity) */}
            <ProductBasicFields />

            {/* Description Field Widget */}
            <ProductDescriptionField />
          </Grid>

          <Divider sx={{ my: { xs: 2.5, sm: 3.5 } }} />

          {/* Action Buttons */}
          <Box
            sx={{
              display: "flex",
              justifyContent: { xs: "stretch", sm: "flex-end" },
              gap: { xs: 1.5, sm: 2 },
            }}
          >
            <Button
              variant="outlined"
              component={NextLink}
              href="/admin/products"
              sx={{
                flex: { xs: 1, sm: "initial" },
                height: { xs: 40, sm: 44 },
                px: { xs: 2, sm: 3 },
                borderRadius: "10px",
                borderColor: "#CBD5E1",
                color: "#64748b",
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "13.5px", sm: "14px" },
                textTransform: "none",
                fontWeight: 600,
                "&:hover": { borderColor: "#94A3B8", bgcolor: "#F8FAFC" },
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              startIcon={
                isSubmitting ? (
                  <CircularProgress size={18} color="inherit" />
                ) : isEdit ? (
                  <SaveIcon sx={{ fontSize: 18 }} />
                ) : (
                  <AddIcon sx={{ fontSize: 18 }} />
                )
              }
              sx={{
                flex: { xs: 1.4, sm: "initial" },
                height: { xs: 40, sm: 44 },
                bgcolor: COLORS.PRIMARY,
                color: "white",
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "13.5px", sm: "14px" },
                textTransform: "none",
                borderRadius: "10px",
                fontWeight: 700,
                px: { xs: 2.5, sm: 3.5 },
                boxShadow: "none",
                "&:hover": { bgcolor: COLORS.PRIMARY_DARK, boxShadow: "none" },
              }}
            >
              {isSubmitting
                ? isEdit
                  ? "Updating..."
                  : "Creating..."
                : submitButtonText}
            </Button>
          </Box>
        </Paper>
      </Box>
    </FormikProvider>
  );
}
