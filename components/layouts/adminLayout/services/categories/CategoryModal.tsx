"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import {
  allowOnlyDescriptionCharsOnKeyDown,
  sanitizeDescriptionInput,
  DESCRIPTION_STRICT_REGEX,
  DESCRIPTION_STRICT_MESSAGE,
} from "@/utils/helpers";

import {
  createServiceCategoryAPI,
  updateServiceCategoryAPI,
} from "@/api/serviceControllers";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { convertImageToWebP } from "@/utils/imageHelper";
import CategoryIcon from "@mui/icons-material/Category";
import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import CategoryImageUpload from "./CategoryImageUpload";

export type CategoryModalMode = "add" | "edit" | "view";

const modalFieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    bgcolor: "#FFFFFF",
    "& fieldset": { borderColor: "#EFE6D5" },
    "&:hover fieldset": { borderColor: "#FFD4BC" },
    "&.Mui-focused fieldset": { borderColor: COLORS.PRIMARY },
    "&.Mui-error fieldset": { borderColor: "#EF4444" },
    "&.MuiInputBase-sizeSmall:not(.MuiInputBase-multiline)": {
      minHeight: { xs: "40px", sm: "42px" },
    },
  },
  "& .MuiInputBase-input:not(textarea), & .MuiOutlinedInput-input:not(textarea)": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    color: "#1E293B",
  },
  "& textarea": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    color: "#1E293B",
    lineHeight: 1.5,
  },
  "& .MuiSelect-select": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "12.5px", sm: "13.5px" },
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
    fontSize: { xs: "12.5px", sm: "13.5px" },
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

interface CategoryModalProps {
  open: boolean;
  mode: CategoryModalMode;
  category?: any;
  loading?: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function CategoryModal({
  open,
  mode,
  category,
  loading = false,
  onClose,
  onSuccess,
}: CategoryModalProps) {
  const [nameInput, setNameInput] = useState("");
  const [descriptionInput, setDescriptionInput] = useState("");
  const [metaTitleInput, setMetaTitleInput] = useState("");
  const [metaDescriptionInput, setMetaDescriptionInput] = useState("");
  const [categoryType, setCategoryType] = useState<"SERVICE" | "PRODUCT">(
    "SERVICE",
  );
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [touched, setTouched] = useState(false);
  const { showSnackbar } = useSnackbarStore();

  const getCategoryNameError = (value: string, isTouched: boolean): string => {
    if (!value) {
      return isTouched ? "Category name is required" : "";
    }
    const trimmed = value.trim();
    if (!trimmed) {
      return isTouched ? "Category name cannot be only spaces" : "";
    }

    const hasNumbers = /\d/.test(value);
    const hasSpecialChars = /[^a-zA-Z\s&'-]/.test(value);

    if (hasNumbers && hasSpecialChars) {
      return "Numbers and special characters are not allowed. Only letters and spaces are permitted.";
    }
    if (hasNumbers) {
      return "Numbers are not allowed in category name. Only letters and spaces are permitted.";
    }
    if (hasSpecialChars) {
      return "Special characters are not allowed. Only letters and spaces are permitted.";
    }
    if (trimmed.length < 2 && isTouched) {
      return "Category name must be at least 2 characters long";
    }
    if (trimmed.length > 50) {
      return "Category name cannot exceed 50 characters";
    }

    return "";
  };

  const nameError = getCategoryNameError(nameInput, touched);
  const isDescriptionError = descriptionInput.length > 500;

  useEffect(() => {
    if (open) {
      setTouched(false);
      if (mode === "edit" || mode === "view") {
        setNameInput(category?.name || category?.title || "");
        setDescriptionInput(category?.description || category?.details || "");
        setMetaTitleInput(category?.metaTitle || "");
        setMetaDescriptionInput(category?.metaDescription || "");
        setCategoryType(category?.categoryType || "SERVICE");
        setIconFile(null);
        setIconPreview(
          category?.iconDownloadurl ||
          category?.iconUrl ||
          category?.image ||
          category?.imageUrl ||
          "",
        );
      } else {
        // Add mode reset
        setNameInput("");
        setDescriptionInput("");
        setMetaTitleInput("");
        setMetaDescriptionInput("");
        setCategoryType("SERVICE");
        setIconFile(null);
        setIconPreview("");
      }
    }
  }, [open, mode, category]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const webpFile = await convertImageToWebP(file);
      setIconFile(webpFile);
      setIconPreview(URL.createObjectURL(webpFile));
    }
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIconFile(null);
    setIconPreview("");
  };

  const handleSave = async () => {
    setTouched(true);
    const errorMsg = getCategoryNameError(nameInput, true);
    if (errorMsg) {
      showSnackbar(errorMsg, "error");
      return;
    }
    if (descriptionInput.length > 500) {
      showSnackbar("Description cannot exceed 500 characters", "error");
      return;
    }
    if (descriptionInput.trim() && !DESCRIPTION_STRICT_REGEX.test(descriptionInput.trim())) {
      showSnackbar(DESCRIPTION_STRICT_MESSAGE, "error");
      return;
    }

    if (mode === "edit" && category) {
      const origName = (category?.name || category?.title || "").trim();
      const origDesc = (category?.description || category?.details || "").trim();
      const origMetaTitle = (category?.metaTitle || "").trim();
      const origMetaDesc = (category?.metaDescription || "").trim();
      const origType = category?.categoryType || "SERVICE";
      const origIcon =
        category?.iconDownloadurl ||
        category?.iconUrl ||
        category?.image ||
        category?.imageUrl ||
        "";

      const currentName = nameInput.trim();
      const currentDesc = descriptionInput.trim();
      const currentMetaTitle = metaTitleInput.trim();
      const currentMetaDesc = metaDescriptionInput.trim();
      const currentType = categoryType;

      const isNameChanged = currentName !== origName;
      const isDescChanged = currentDesc !== origDesc;
      const isMetaTitleChanged = currentMetaTitle !== origMetaTitle;
      const isMetaDescChanged = currentMetaDesc !== origMetaDesc;
      const isTypeChanged = currentType !== origType;
      const isImageRemoved = Boolean(origIcon) && !iconPreview && !iconFile;
      const isImageAddedOrChanged = Boolean(iconFile);

      const hasChanges =
        isNameChanged ||
        isDescChanged ||
        isMetaTitleChanged ||
        isMetaDescChanged ||
        isTypeChanged ||
        isImageRemoved ||
        isImageAddedOrChanged;

      if (!hasChanges) {
        showSnackbar("No changes have been made to the category", "info");
        return;
      }
    }

    setSaving(true);
    try {
      if (mode === "add") {
        const formData = new FormData();
        formData.append("name", nameInput.trim());
        formData.append("categoryType", categoryType);
        if (descriptionInput.trim()) {
          formData.append("description", descriptionInput.trim());
        }
        if (metaTitleInput.trim()) {
          formData.append("metaTitle", metaTitleInput.trim());
        }
        if (metaDescriptionInput.trim()) {
          formData.append("metaDescription", metaDescriptionInput.trim());
        }
        if (iconFile) {
          formData.append("icon", iconFile);
        }

        const res = await createServiceCategoryAPI(formData);
        if (res?.success || res?.status === "success" || res?.data) {
          showSnackbar("Category created successfully", "success");
          onSuccess?.();
          onClose();
        } else {
          showSnackbar(res?.message || "Failed to create category", "error");
        }
      } else if (mode === "edit" && category) {
        const targetId = category.id || category._id;
        const existingIcon =
          category?.iconUrl ||
          category?.iconDownloadurl ||
          category?.image ||
          category?.imageUrl ||
          "";
        const origIcon = existingIcon;
        const isImageRemoved = Boolean(origIcon) && !iconPreview && !iconFile;

        let data: any;

        if (iconFile) {
          const formData = new FormData();
          formData.append("name", nameInput.trim());
          formData.append("categoryType", categoryType);
          if (descriptionInput.trim()) {
            formData.append("description", descriptionInput.trim());
          }
          if (metaTitleInput.trim()) {
            formData.append("metaTitle", metaTitleInput.trim());
          }
          if (metaDescriptionInput.trim()) {
            formData.append("metaDescription", metaDescriptionInput.trim());
          }
          formData.append("icon", iconFile);
          data = formData;
        } else {
          data = {
            name: nameInput.trim(),
            description: descriptionInput.trim(),
            categoryType: categoryType,
            iconUrl: isImageRemoved ? "" : existingIcon,
            metaTitle: metaTitleInput.trim() || undefined,
            metaDescription: metaDescriptionInput.trim() || undefined,
          };
        }

        const res = await updateServiceCategoryAPI(targetId, data);
        if (res?.success || res?.status === "success" || res?.data || res) {
          showSnackbar("Category updated successfully", "success");
          onSuccess?.();
          onClose();
        } else {
          showSnackbar(res?.message || "Failed to update category", "error");
        }
      }
    } catch (err: any) {
      console.error(err);
      showSnackbar(
        err.response?.data?.message ||
        `Error ${mode === "add" ? "creating" : "updating"} category`,
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const getTitle = () => {
    if (mode === "add") return "Add Category";
    if (mode === "edit") return "Edit Category";
    return "Category Details";
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: "16px",
            overflow: "hidden",
            width: { xs: "calc(100% - 24px)", sm: "100%" },
            m: { xs: 1.5, sm: "auto" },
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 700,
          fontSize: { xs: "17px", sm: "19px" },
          color: "#1e293b",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          bgcolor: "#FAF4EE",
          borderBottom: "1px solid #F0ECE4",
          py: { xs: 1.5, sm: 2 },
          px: { xs: 2, sm: 2.5 },
        }}
      >
        {getTitle()}
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            color: "#64748b",
            bgcolor: "#ffffff",
            border: "1px solid #E2E8F0",
            p: 0.6,
            "&:hover": { bgcolor: "#F8FAFC" },
          }}
        >
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent
        dividers
        sx={{
          borderBottom: "none",
          pt: { xs: "22px !important", sm: "26px !important" },
          px: { xs: 2, sm: 2.5 },
        }}
      >
        {mode === "view" ? (
          loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress sx={{ color: COLORS.PRIMARY }} />
            </Box>
          ) : category ? (
            <Box
              sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 1 }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: "12px",
                    overflow: "hidden",
                    bgcolor: "#fff0e6",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                    border: "1px solid #fed7aa",
                  }}
                >
                  {iconPreview ? (
                    <Image
                      src={iconPreview}
                      alt={category.name || "Category"}
                      fill
                      style={{ objectFit: "cover" }}
                      unoptimized
                    />
                  ) : (
                    <CategoryIcon sx={{ color: COLORS.PRIMARY, fontSize: 32 }} />
                  )}
                </Box>

                <Box>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: "1.1rem",
                      color: "#1e293b",
                    }}
                  >
                    {category.name || category.title}
                  </Typography>
                  <Chip
                    label={category.isActive !== false ? "Active" : "Inactive"}
                    size="small"
                    sx={{
                      mt: 0.5,
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 600,
                      fontSize: "0.75rem",
                      bgcolor:
                        category.isActive !== false ? "#dcfce7" : "#fee2e2",
                      color:
                        category.isActive !== false ? "#166534" : "#991b1b",
                    }}
                  />
                </Box>
              </Box>

              <Divider />

              <Box>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    color: "#94a3b8",
                    mb: 0.5,
                  }}
                >
                  DESCRIPTION
                </Typography>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 400,
                    fontSize: "0.95rem",
                    color: "#334155",
                    lineHeight: 1.5,
                  }}
                >
                  {category.description || "No description provided."}
                </Typography>
              </Box>

              {category.metaTitle && (
                <Box>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      color: "#94a3b8",
                      mb: 0.5,
                    }}
                  >
                    META TITLE (SEO)
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 400,
                      fontSize: "0.95rem",
                      color: "#334155",
                    }}
                  >
                    {category.metaTitle}
                  </Typography>
                </Box>
              )}

              {category.metaDescription && (
                <Box>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      color: "#94a3b8",
                      mb: 0.5,
                    }}
                  >
                    META DESCRIPTION (SEO)
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 400,
                      fontSize: "0.95rem",
                      color: "#334155",
                      lineHeight: 1.5,
                    }}
                  >
                    {category.metaDescription}
                  </Typography>
                </Box>
              )}

              <Grid container spacing={2}>
                {(category.id || category._id) && (
                  <Grid size={{ xs: 6 }}>
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 600,
                        fontSize: "0.85rem",
                        color: "#94a3b8",
                      }}
                    >
                      CATEGORY ID
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 600,
                        fontSize: "0.9rem",
                        color: "#1e293b",
                      }}
                    >
                      C-{category.id || category._id}
                    </Typography>
                  </Grid>
                )}

                <Grid size={{ xs: 6 }}>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      color: "#94a3b8",
                    }}
                  >
                    CATEGORY TYPE
                  </Typography>
                  <Chip
                    label={
                      (category.categoryType || "SERVICE") === "SERVICE"
                        ? "Service"
                        : (category.categoryType || "SERVICE") === "PRODUCT"
                        ? "Product"
                        : category.categoryType
                    }
                    size="small"
                    sx={{
                      mt: 0.5,
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      bgcolor:
                        (category.categoryType || "SERVICE") === "SERVICE"
                          ? "#e0f2fe"
                          : "#fef3c7",
                      color:
                        (category.categoryType || "SERVICE") === "SERVICE"
                          ? "#0369a1"
                          : "#b45309",
                      borderRadius: "6px",
                    }}
                  />
                </Grid>

                {category.createdAt && (
                  <Grid size={{ xs: 6 }}>
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 600,
                        fontSize: "0.85rem",
                        color: "#94a3b8",
                      }}
                    >
                      CREATED AT
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 500,
                        fontSize: "0.9rem",
                        color: "#1e293b",
                      }}
                    >
                      {new Date(category.createdAt).toLocaleDateString()}
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </Box>
          ) : null
        ) : (
          /* Add & Edit Mode Form */
          <Box
            sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 1 }}
          >
            <TextField
              size="small"
              label="Category Name *"
              placeholder="e.g. Festival Poojas"
              fullWidth
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (!touched) setTouched(true);
              }}
              onBlur={() => setTouched(true)}
              error={Boolean(nameError)}
              helperText={nameError || undefined}
              sx={modalFieldSx}
            />

            <TextField
              select
              size="small"
              label="Category Type *"
              fullWidth
              value={categoryType}
              onChange={(e) =>
                setCategoryType(e.target.value as "SERVICE" | "PRODUCT")
              }
              sx={modalFieldSx}
            >
              <MenuItem value="SERVICE" sx={{ fontFamily: FONTS.OUTFIT, fontSize: "13px" }}>
                Service
              </MenuItem>
              <MenuItem value="PRODUCT" sx={{ fontFamily: FONTS.OUTFIT, fontSize: "13px" }}>
                Product
              </MenuItem>
            </TextField>

            <TextField
              size="small"
              label="Description"
              placeholder="Enter category description..."
              fullWidth
              multiline
              rows={3}
              value={descriptionInput}
              onKeyDown={allowOnlyDescriptionCharsOnKeyDown}
              onChange={(e) => setDescriptionInput(sanitizeDescriptionInput(e.target.value))}
              error={isDescriptionError}
              helperText={
                isDescriptionError
                  ? "Description cannot exceed 500 characters"
                  : undefined
              }
              sx={modalFieldSx}
            />

            <TextField
              size="small"
              label="Meta Title (SEO)"
              placeholder="e.g. Book Online Festival Poojas | 1Pooja"
              fullWidth
              value={metaTitleInput}
              onChange={(e) => setMetaTitleInput(e.target.value)}
              sx={modalFieldSx}
            />

            <TextField
              size="small"
              label="Meta Description (SEO)"
              placeholder="Enter meta description for search engines..."
              fullWidth
              multiline
              rows={2}
              value={metaDescriptionInput}
              onChange={(e) => setMetaDescriptionInput(e.target.value)}
              sx={modalFieldSx}
            />

            <CategoryImageUpload
              iconPreview={iconPreview}
              onFileChange={handleFileChange}
              onRemoveImage={handleRemoveImage}
            />
          </Box>
        )}
      </DialogContent>

      <DialogActions
        sx={{
          p: { xs: 1.5, sm: 2 },
          bgcolor: "#FAF4EE",
          borderTop: "1px solid #F0ECE4",
          display: "flex",
          justifyContent: "flex-end",
          gap: 1,
        }}
      >
        {mode === "view" ? (
          <Button
            onClick={onClose}
            variant="outlined"
            sx={{
              borderColor: "#cbd5e1",
              color: "#475569",
              fontWeight: 700,
              fontFamily: FONTS.OUTFIT,
              borderRadius: "8px",
              height: { xs: 34, sm: 36 },
              px: 2.5,
              textTransform: "none",
              fontSize: "13.5px",
            }}
          >
            Close
          </Button>
        ) : (
          <>
            <Button
              onClick={onClose}
              sx={{
                color: "#64748b",
                fontWeight: 600,
                fontFamily: FONTS.OUTFIT,
                height: { xs: 34, sm: 36 },
                px: 2,
                textTransform: "none",
                fontSize: "13.5px",
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || Boolean(nameInput && nameError)}
              variant="contained"
              sx={{
                bgcolor: COLORS.PRIMARY,
                color: "#ffffff",
                fontWeight: 700,
                fontFamily: FONTS.OUTFIT,
                borderRadius: "8px",
                height: { xs: 34, sm: 36 },
                px: 2.5,
                textTransform: "none",
                fontSize: "13.5px",
                "&:hover": { bgcolor: "#e55800" },
                "&.Mui-disabled": {
                  bgcolor: "#fed7aa",
                  color: "#ffffff",
                },
              }}
            >
              {saving ? (
                <CircularProgress size={18} sx={{ color: "#fff" }} />
              ) : mode === "add" ? (
                "Create Category"
              ) : (
                "Save Changes"
              )}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}
