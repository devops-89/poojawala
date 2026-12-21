"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveIcon from "@mui/icons-material/Save";
import StarIcon from "@mui/icons-material/Star";
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  Paper,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { FormikProvider, useFormik } from "formik";
import NextLink from "next/link";
import React, { useEffect, useState } from "react";
import * as Yup from "yup";

import { editBlogAPI, getAllBlogsAPI } from "@/api/blogControllers";
import AdminDetailsHeader from "@/components/layouts/adminLayout/common/AdminDetailsHeader";
import { adminFieldSx } from "@/components/layouts/adminLayout/services/ServiceBasicFields";
import { TiptapEditor } from "@/components/widgets/TiptapEditor";
import { convertImageToWebP } from "@/utils/imageHelper";

const extractBlogsFromResponse = (res: any): any[] => {
  if (Array.isArray(res?.data?.blogs)) return res.data.blogs;
  if (Array.isArray(res?.data?.items)) return res.data.items;
  if (Array.isArray(res?.data?.posts)) return res.data.posts;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.blogs)) return res.blogs;
  if (Array.isArray(res)) return res;
  return [];
};

export const unfeatureOtherBlogs = async (excludeId?: string | number | null) => {
  try {
    const res = await getAllBlogsAPI(1, 100);
    const list = extractBlogsFromResponse(res);
    const others = list.filter((b: any) => {
      const isFeat = Boolean(b?.isFeatured || b?.featured);
      const id = b?.id ?? b?._id;
      if (!isFeat || id == null) return false;
      if (excludeId != null && String(id) === String(excludeId)) return false;
      return true;
    });
    if (others.length > 0) {
      await Promise.allSettled(
        others.map((b: any) =>
          editBlogAPI(b.id ?? b._id, { isFeatured: false })
        )
      );
    }
  } catch (err) {
    console.error("Failed to unfeature previous featured blog(s):", err);
  }
};

export interface BlogSection {
  heading?: string;
  title?: string;
  content?: string;
  description?: string;
}

export interface BlogFormValues {
  title: string;
  content: string;
  category: string;
  authorName: string;
  readTime: number | string;
  isFeatured: boolean;
  coverImage: string;
  status?: string;
  metaTitle?: string;
  metaDescription?: string;
  sections: BlogSection[];
}

const validationSchema = Yup.object().shape({
  title: Yup.string()
    .trim()
    .required("Title is required")
    .min(5, "Title must be at least 5 characters")
    .max(200, "Title cannot exceed 200 characters")
    .matches(
      /^[a-zA-Z0-9\s&',.\-()?!:;"/]+$/,
      "Title contains invalid special characters"
    )
    .test("has-letters", "Title must contain letters, not just symbols or numbers", (val) => {
      if (!val) return false;
      return /[a-zA-Z]/.test(val);
    }),
  content: Yup.string()
    .required("Content is required")
    .test(
      "meaningful-html",
      "Content must contain meaningful text with letters (at least 20 characters), not just symbols",
      (val) => {
        if (!val) return false;
        const stripped = val.replace(/<[^>]*>/g, "").trim();
        const letters = (stripped.match(/[a-zA-Z]/g) || []).length;
        return stripped.length >= 20 && letters >= 10;
      }
    ),
  category: Yup.string()
    .trim()
    .required("Category is required")
    .min(2, "Category must be at least 2 characters")
    .matches(
      /^[a-zA-Z\s&',.\-/]+$/,
      "Category should only contain letters and standard characters"
    ),
  authorName: Yup.string()
    .trim()
    .required("Author name is required")
    .min(2, "Author name must be at least 2 characters")
    .max(100, "Author name cannot exceed 100 characters")
    .matches(/^[a-zA-Z\s.]+$/, "Author name should only contain letters and spaces"),
  readTime: Yup.number()
    .typeError("Please enter a valid read time within the allowed limit")
    .min(1, "Read time must be at least 1 minute")
    .max(300, "Please enter a valid read time within the allowed limit (max 300 minutes)")
    .optional(),
  isFeatured: Yup.boolean().optional(),
  coverImage: Yup.string().optional(),
  status: Yup.string().optional(),
  metaTitle: Yup.string().trim().optional(),
  metaDescription: Yup.string().trim().optional(),
  sections: Yup.array()
    .of(
      Yup.object().shape({
        heading: Yup.string().optional(),
        title: Yup.string().optional(),
        content: Yup.string().optional(),
        description: Yup.string().optional(),
      })
    )
    .optional(),
});

interface BlogFormProps {
  initialValues?: BlogFormValues;
  onSubmit: (values: BlogFormValues, imageFile?: File | null) => Promise<void>;
  title: string;
  submitButtonText: string;
  isEdit?: boolean;
  currentBlogId?: string | number;
}

export default function BlogForm({
  initialValues = {
    title: "",
    content: "",
    category: "",
    authorName: "",
    readTime: "",
    isFeatured: false,
    coverImage: "",
    status: "PUBLISHED",
    metaTitle: "",
    metaDescription: "",
    sections: [],
  },
  onSubmit,
  title,
  submitButtonText,
  isEdit = false,
  currentBlogId,
}: BlogFormProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialValues.coverImage || null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingFeaturedBlog, setExistingFeaturedBlog] = useState<{
    id: string | number;
    title: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    getAllBlogsAPI(1, 100)
      .then((res) => {
        if (!active) return;
        const list = extractBlogsFromResponse(res);
        const found = list.find((b: any) => {
          const isFeat = Boolean(b?.isFeatured || b?.featured);
          const id = b?.id ?? b?._id;
          if (!isFeat || id == null) return false;
          if (currentBlogId != null && String(id) === String(currentBlogId)) {
            return false;
          }
          return true;
        });
        if (found) {
          setExistingFeaturedBlog({
            id: found.id ?? found._id,
            title: found.title || found.heading || "Untitled Blog",
          });
        } else {
          setExistingFeaturedBlog(null);
        }
      })
      .catch(() => {
        if (active) setExistingFeaturedBlog(null);
      });
    return () => {
      active = false;
    };
  }, [currentBlogId]);

  const formik = useFormik<BlogFormValues>({
    initialValues,
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        await onSubmit(values, imageFile);
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const isFormModified = React.useCallback(() => {
    if (imageFile !== null) return true;
    if (formik.values.title !== initialValues.title) return true;
    if (formik.values.content !== initialValues.content) return true;
    if (formik.values.category !== initialValues.category) return true;
    if (formik.values.authorName !== initialValues.authorName) return true;
    if (String(formik.values.readTime ?? "") !== String(initialValues.readTime ?? "")) return true;
    if (Boolean(formik.values.isFeatured) !== Boolean(initialValues.isFeatured)) return true;
    if ((formik.values.coverImage || "") !== (initialValues.coverImage || "")) return true;
    if (formik.values.status && initialValues.status && formik.values.status !== initialValues.status) return true;
    if ((formik.values.metaTitle || "").trim() !== (initialValues.metaTitle || "").trim()) return true;
    if ((formik.values.metaDescription || "").trim() !== (initialValues.metaDescription || "").trim()) return true;

    const curSecs = formik.values.sections || [];
    const initSecs = initialValues.sections || [];
    if (curSecs.length !== initSecs.length) return true;
    for (let i = 0; i < curSecs.length; i++) {
      const c = curSecs[i];
      const ini = initSecs[i];
      const cTitle = c.title || c.heading || "";
      const iniTitle = ini.title || ini.heading || "";
      const cContent = c.content || c.description || "";
      const iniContent = ini.content || ini.description || "";
      if (cTitle !== iniTitle || cContent !== iniContent) return true;
    }

    return false;
  }, [formik.values, initialValues, imageFile]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const webpFile = await convertImageToWebP(file);
      setImageFile(webpFile);
      const objectUrl = URL.createObjectURL(webpFile);
      setImagePreview(objectUrl);
      formik.setFieldValue("coverImage", objectUrl);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    formik.setFieldValue("coverImage", "");
  };

  const handleAddSection = () => {
    const currentSections = formik.values.sections || [];
    formik.setFieldValue("sections", [
      ...currentSections,
      { heading: "", content: "" },
    ]);
  };

  const handleRemoveSection = (index: number) => {
    const currentSections = formik.values.sections || [];
    formik.setFieldValue(
      "sections",
      currentSections.filter((_, i) => i !== index)
    );
  };

  const handleSectionChange = (
    index: number,
    field: "heading" | "content" | "title" | "description",
    val: string
  ) => {
    const currentSections = [...(formik.values.sections || [])];
    currentSections[index] = {
      ...currentSections[index],
      [field]: val,
    };
    formik.setFieldValue("sections", currentSections);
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
        {/* Header & Breadcrumbs */}
        <AdminDetailsHeader
          title={title}
          breadcrumbs={[
            { label: "Blogs", href: "/admin/blogs" },
            { label: isEdit ? "Edit Blog Post" : "Create Blog Post" },
          ]}
          backHref="/admin/blogs"
          backLabel="Back to Blogs"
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
          <Grid container spacing={{ xs: 1.75, sm: 2.25 }}>
            {/* Title Field */}
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                label="Blog Title *"
                name="title"
                placeholder="e.g., Complete Satyanarayan Pooja Vidhi: Samagri and Procedure"
                value={formik.values.title}
                onChange={(e) => {
                  formik.handleChange(e);
                  formik.setFieldTouched("title", true, false);
                }}
                onBlur={formik.handleBlur}
                error={
                  Boolean(formik.errors.title) &&
                  (formik.touched.title || Boolean(formik.values.title))
                }
                helperText={
                  (formik.touched.title || Boolean(formik.values.title))
                    ? formik.errors.title
                    : undefined
                }
                sx={adminFieldSx}
              />
            </Grid>

            {/* Author Name, Category & Read Time */}
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                fullWidth
                size="small"
                label="Author Name *"
                name="authorName"
                placeholder="e.g., Pt. Ramesh Sharma"
                value={formik.values.authorName}
                onChange={(e) => {
                  formik.handleChange(e);
                  formik.setFieldTouched("authorName", true, false);
                }}
                onBlur={formik.handleBlur}
                error={
                  Boolean(formik.errors.authorName) &&
                  (formik.touched.authorName || Boolean(formik.values.authorName))
                }
                helperText={
                  (formik.touched.authorName || Boolean(formik.values.authorName))
                    ? formik.errors.authorName
                    : undefined
                }
                sx={adminFieldSx}
              />
            </Grid>

            {/* Category - Normal Text Input */}
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                fullWidth
                size="small"
                label="Category *"
                name="category"
                placeholder="e.g., Pooja & Rituals / Festivals"
                value={formik.values.category}
                onChange={(e) => {
                  formik.handleChange(e);
                  formik.setFieldTouched("category", true, false);
                }}
                onBlur={formik.handleBlur}
                error={
                  Boolean(formik.errors.category) &&
                  (formik.touched.category || Boolean(formik.values.category))
                }
                helperText={
                  (formik.touched.category || Boolean(formik.values.category))
                    ? formik.errors.category
                    : undefined
                }
                sx={adminFieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 4 }}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Read Time (Minutes)"
                name="readTime"
                placeholder="e.g., 4"
                slotProps={{
                  htmlInput: {
                    min: 1,
                    max: 300,
                  },
                }}
                value={formik.values.readTime}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "" || (!isNaN(Number(val)) && Number(val) <= 10000)) {
                    formik.handleChange(e);
                  }
                  formik.setFieldTouched("readTime", true, false);
                }}
                onBlur={formik.handleBlur}
                error={
                  Boolean(formik.errors.readTime) &&
                  (formik.touched.readTime || Boolean(formik.values.readTime !== "" && formik.values.readTime !== undefined))
                }
                helperText={
                  (formik.touched.readTime || Boolean(formik.values.readTime !== "" && formik.values.readTime !== undefined))
                    ? (formik.errors.readTime as string)
                    : undefined
                }
                sx={adminFieldSx}
              />
            </Grid>

            {/* Featured Switch */}
            <Grid size={{ xs: 12 }}>
              <Box
                sx={{
                  px: { xs: 1.5, sm: 2 },
                  py: { xs: 0.45, sm: 0.55 },
                  borderRadius: "10px",
                  border: "1px solid #EFEAE3",
                  bgcolor: "#FAF8F5",
                  display: "inline-flex",
                  width: { xs: "100%", sm: "auto" },
                  minHeight: { xs: 40, sm: 42 },
                  alignItems: "center",
                }}
              >
                <FormControlLabel
                  sx={{ m: 0, width: "100%", justifyContent: { xs: "space-between", sm: "flex-start" }, flexDirection: { xs: "row-reverse", sm: "row" }, gap: 1 }}
                  control={
                    <Switch
                      size="small"
                      checked={formik.values.isFeatured}
                      onChange={(e) =>
                        formik.setFieldValue("isFeatured", e.target.checked)
                      }
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: COLORS.PRIMARY,
                        },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                        {
                          backgroundColor: COLORS.PRIMARY,
                        },
                      }}
                    />
                  }
                  label={
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
                    >
                      <StarIcon sx={{ color: "#FF9100", fontSize: 17 }} />
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontWeight: 600,
                          fontSize: { xs: "13px", sm: "13.5px" },
                          color: "#1e293b",
                        }}
                      >
                        Feature this blog
                      </Typography>
                    </Box>
                  }
                />
              </Box>
              {formik.values.isFeatured && existingFeaturedBlog && (
                <Typography
                  sx={{
                    mt: 0.9,
                    px: 1.5,
                    py: 0.75,
                    borderRadius: "8px",
                    bgcolor: "#FFF7ED",
                    border: "1px solid #FFEDD5",
                    color: "#C2410C",
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "12.5px",
                    fontWeight: 500,
                    maxWidth: { xs: "100%", sm: 540 },
                  }}
                >
                  Only 1 blog can be featured at a time. Currently featured:{" "}
                  <Box component="span" sx={{ fontWeight: 700 }}>
                    {existingFeaturedBlog.title}
                  </Box>
                  . Saving will replace it.
                </Typography>
              )}
            </Grid>

            {/* Cover Image Upload ONLY (No URL input) */}
            <Grid size={{ xs: 12 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  color: "#1e293b",
                  mb: 1,
                  fontSize: { xs: "13.5px", sm: "14.5px" },
                }}
              >
                Cover Image Upload
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: { xs: "stretch", sm: "center" },
                  gap: { xs: 2, sm: 3 },
                  p: { xs: 2, sm: 2.5 },
                  borderRadius: "14px",
                  border: "1.5px dashed #cbd5e1",
                  bgcolor: "#f8fafc",
                }}
              >
                {imagePreview ? (
                  <Box
                    sx={{
                      position: "relative",
                      width: { xs: "100%", sm: 160 },
                      height: { xs: 165, sm: 100 },
                      borderRadius: "12px",
                      overflow: "visible",
                      flexShrink: 0,
                    }}
                  >
                    <Box
                      component="img"
                      src={imagePreview}
                      alt="Cover preview"
                      sx={{
                        width: "100%",
                        height: "100%",
                        borderRadius: "12px",
                        objectFit: "cover",
                        display: "block",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                        border: "1px solid #E2E8F0",
                      }}
                    />
                    <IconButton
                      size="small"
                      onClick={handleRemoveImage}
                      sx={{
                        position: "absolute",
                        top: -8,
                        right: -8,
                        bgcolor: "#ef4444",
                        color: "white",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                        "&:hover": {
                          bgcolor: "#dc2626",
                        },
                        width: 24,
                        height: 24,
                        p: 0,
                      }}
                    >
                      <CloseIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Box>
                ) : (
                  <Box
                    sx={{
                      width: { xs: "100%", sm: 160 },
                      height: { xs: 110, sm: 100 },
                      borderRadius: "12px",
                      bgcolor: "#FFF0E6",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: COLORS.PRIMARY,
                      flexShrink: 0,
                    }}
                  >
                    <CloudUploadIcon sx={{ fontSize: { xs: 32, sm: 36 } }} />
                  </Box>
                )}

                <Box sx={{ flex: 1, textAlign: { xs: "center", sm: "left" } }}>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: { xs: "13.5px", sm: "14.5px" },
                      color: "#1e293b",
                      mb: 0.5,
                    }}
                  >
                    Upload Cover Image File
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: "12px",
                      color: "#64748b",
                      mb: 1.5,
                    }}
                  >
                    Recommended: Landscape image (16:9), auto-converted to WebP
                  </Typography>
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<CloudUploadIcon sx={{ fontSize: 18 }} />}
                    sx={{
                      borderColor: COLORS.PRIMARY,
                      color: COLORS.PRIMARY,
                      borderRadius: "10px",
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: { xs: "13px", sm: "13.5px" },
                      fontFamily: FONTS.OUTFIT,
                      width: { xs: "100%", sm: "auto" },
                      height: { xs: 38, sm: 40 },
                      "&:hover": {
                        borderColor: COLORS.PRIMARY_DARK,
                        bgcolor: "#FFF0E6",
                      },
                    }}
                  >
                    {imagePreview ? "Change Image" : "Browse Image"}
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </Button>
                </Box>
              </Box>
            </Grid>

            {/* Content / Main Body (Tiptap Rich Text Editor) */}
            <Grid size={{ xs: 12 }}>
              <TiptapEditor
                label="Blog Main Content *"
                value={formik.values.content}
                onChange={(html) => {
                  formik.setFieldValue("content", html);
                  formik.setFieldTouched("content", true, false);
                }}
                onBlur={() => formik.setFieldTouched("content", true, true)}
                placeholder="Write detailed blog article content with rich formatting..."
                minHeight={280}
                error={
                  Boolean(formik.errors.content) &&
                  (formik.touched.content || Boolean(formik.values.content))
                }
                helperText={
                  (formik.touched.content || Boolean(formik.values.content))
                    ? (formik.errors.content as string)
                    : undefined
                }
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: { xs: 2.5, sm: 3.5 } }} />

          {/* DYNAMIC SECTIONS LIST */}
          <Box sx={{ mb: { xs: 2.5, sm: 3.5 } }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                justifyContent: "space-between",
                alignItems: { xs: "stretch", sm: "center" },
                gap: { xs: 1.5, sm: 2 },
                mb: { xs: 2, sm: 2.5 },
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 700,
                    fontSize: { xs: "1rem", sm: "1.15rem" },
                    color: "#1e293b",
                  }}
                >
                  Blog Sections &amp; Vidhi Steps
                </Typography>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: { xs: "12.5px", sm: "13.5px" },
                    color: "#64748b",
                    mt: 0.25,
                  }}
                >
                  Add structured sections such as Required Samagri, Pooja
                  Procedure, Katha, Prasad &amp; Aarti, Guidelines etc.
                </Typography>
              </Box>
              <Button
                variant="outlined"
                startIcon={<AddIcon sx={{ fontSize: 18 }} />}
                onClick={handleAddSection}
                sx={{
                  borderColor: COLORS.PRIMARY,
                  color: COLORS.PRIMARY,
                  borderRadius: "10px",
                  fontWeight: 700,
                  fontSize: { xs: "13px", sm: "13.5px" },
                  height: { xs: 38, sm: 40 },
                  px: { xs: 2, sm: 2.5 },
                  textTransform: "none",
                  fontFamily: FONTS.OUTFIT,
                  flexShrink: 0,
                  alignSelf: { xs: "flex-start", sm: "center" },
                  whiteSpace: "nowrap",
                  "&:hover": { borderColor: COLORS.PRIMARY_DARK, bgcolor: "#FFF0E6" },
                }}
              >
                Add Section
              </Button>
            </Box>

            {!formik.values.sections || formik.values.sections.length === 0 ? (
              <Box
                sx={{
                  p: { xs: 2.5, sm: 3 },
                  borderRadius: "14px",
                  bgcolor: "#f8fafc",
                  border: "1px dashed #cbd5e1",
                  textAlign: "center",
                }}
              >
                <Typography
                  sx={{
                    color: "#94a3b8",
                    fontFamily: FONTS.OUTFIT,
                    fontSize: { xs: "12.5px", sm: "13.5px" },
                  }}
                >
                  No custom sections added yet. Click &quot;Add Section&quot; to
                  add structured Pooja Vidhi sections.
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5 } }}>
                {formik.values.sections.map((sec, idx) => (
                  <Paper
                    key={idx}
                    elevation={0}
                    sx={{
                      p: { xs: 1.75, sm: 2.5 },
                      borderRadius: { xs: "12px", sm: "14px" },
                      bgcolor: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      position: "relative",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 1.5,
                      }}
                    >
                      <Typography
                        sx={{
                          fontWeight: 700,
                          color: COLORS.PRIMARY,
                          fontFamily: FONTS.OUTFIT,
                          fontSize: { xs: "13px", sm: "14px" },
                        }}
                      >
                        Section {idx + 1}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => handleRemoveSection(idx)}
                        sx={{
                          color: "#ef4444",
                          "&:hover": { bgcolor: "#fef2f2" },
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>

                    <Grid container spacing={{ xs: 1.5, sm: 2 }}>
                      <Grid size={{ xs: 12 }}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Section Title *"
                          placeholder="e.g., Required Samagri / Pooja Procedure"
                          value={sec.heading || sec.title || ""}
                          onChange={(e) =>
                            handleSectionChange(idx, "heading", e.target.value)
                          }
                          sx={adminFieldSx}
                        />
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <TiptapEditor
                          label="Section Description *"
                          value={sec.content || sec.description || ""}
                          onChange={(html) =>
                            handleSectionChange(idx, "content", html)
                          }
                          placeholder="Detailed instructions or list of items for this section..."
                          minHeight={160}
                        />
                      </Grid>
                    </Grid>
                  </Paper>
                ))}
              </Box>
            )}
          </Box>

          <Divider sx={{ my: { xs: 2.5, sm: 3.5 } }} />

          {/* SEO / Search Engine Optimization */}
          <Box sx={{ mb: 1 }}>
            <Box sx={{ mb: { xs: 2, sm: 2.5 } }}>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  fontSize: { xs: "1rem", sm: "1.15rem" },
                  color: "#1e293b",
                }}
              >
                SEO / Search Engine Optimization
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "12.5px", sm: "13.5px" },
                  color: "#64748b",
                  mt: 0.25,
                }}
              >
                Add meta title and description to optimize this blog post for search engines and social sharing.
              </Typography>
            </Box>

            <Grid container spacing={{ xs: 1.75, sm: 2.25 }}>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Meta Title (SEO)"
                  name="metaTitle"
                  placeholder="e.g., Diwali Lakshmi Pooja Vidhi: Samagri, Procedure and Auspicious Muhurat"
                  value={formik.values.metaTitle || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={Boolean(formik.touched.metaTitle && formik.errors.metaTitle)}
                  helperText={formik.touched.metaTitle ? formik.errors.metaTitle : undefined}
                  sx={adminFieldSx}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  size="small"
                  multiline
                  rows={3}
                  label="Meta Description (SEO)"
                  name="metaDescription"
                  placeholder="e.g., Complete guide to performing Diwali Lakshmi Pooja at home. Step-by-step vidhi, samagri list, muhurat, and rituals."
                  value={formik.values.metaDescription || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={Boolean(formik.touched.metaDescription && formik.errors.metaDescription)}
                  helperText={formik.touched.metaDescription ? formik.errors.metaDescription : undefined}
                  sx={adminFieldSx}
                />
              </Grid>
            </Grid>
          </Box>

          <Divider sx={{ my: { xs: 2.5, sm: 3.5 } }} />

          {/* Action Buttons */}
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column-reverse", sm: "row" },
              justifyContent: "flex-end",
              alignItems: { xs: "stretch", sm: "center" },
              gap: { xs: 1.25, sm: 1.5 },
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: { xs: 1.25, sm: 1.5 },
              }}
            >
              <Button
                component={NextLink}
                href="/admin/blogs"
                variant="outlined"
                sx={{
                  flex: { xs: 1, sm: "initial" },
                  height: { xs: 40, sm: 44 },
                  px: { xs: 2, sm: 3 },
                  borderRadius: "10px",
                  borderColor: "#CBD5E1",
                  color: "#64748b",
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: { xs: "13.5px", sm: "14px" },
                  fontFamily: FONTS.OUTFIT,
                  "&:hover": { borderColor: "#94A3B8", bgcolor: "#F8FAFC" },
                }}
              >
                Cancel
              </Button>

              {!isEdit && (
                <Button
                  type="button"
                  variant="outlined"
                  disabled={isSubmitting}
                  onClick={async () => {
                    await formik.setFieldValue("status", "DRAFT");
                    formik.handleSubmit();
                  }}
                  sx={{
                    flex: { xs: 1.25, sm: "initial" },
                    height: { xs: 40, sm: 44 },
                    borderColor: "#cbd5e1",
                    color: "#475569",
                    textTransform: "none",
                    borderRadius: "10px",
                    fontWeight: 600,
                    fontSize: { xs: "13.5px", sm: "14px" },
                    fontFamily: FONTS.OUTFIT,
                    px: { xs: 2, sm: 3 },
                    whiteSpace: "nowrap",
                    "&:hover": {
                      borderColor: "#94a3b8",
                      bgcolor: "#f8fafc",
                    },
                  }}
                >
                  Save as Draft
                </Button>
              )}
            </Box>

            <Button
              type="submit"
              variant="contained"
              onClick={() => {
                if (!isEdit) {
                  formik.setFieldValue("status", "PUBLISHED");
                }
              }}
              disabled={isSubmitting || (isEdit && !isFormModified())}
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
                height: { xs: 42, sm: 44 },
                bgcolor: COLORS.PRIMARY,
                color: "white",
                textTransform: "none",
                borderRadius: "10px",
                fontWeight: 700,
                fontSize: { xs: "13.5px", sm: "14px" },
                fontFamily: FONTS.OUTFIT,
                px: { xs: 2.5, sm: 3.5 },
                boxShadow: "none",
                "&:hover": { bgcolor: COLORS.PRIMARY_DARK, boxShadow: "none" },
                "&.Mui-disabled": {
                  bgcolor: "#cbd5e1",
                  color: "#94a3b8",
                },
              }}
            >
              {isSubmitting
                ? isEdit
                  ? "Saving..."
                  : "Publishing..."
                : submitButtonText}
            </Button>
          </Box>
        </Paper>
      </Box>
    </FormikProvider>
  );
}
