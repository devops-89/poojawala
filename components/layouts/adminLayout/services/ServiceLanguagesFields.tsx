"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import AddIcon from "@mui/icons-material/Add";
import TranslateIcon from "@mui/icons-material/Translate";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import { useFormikContext } from "formik";
import React, { forwardRef, useImperativeHandle, useState } from "react";
import { ALL_INDIAN_LANGUAGES } from "@/utils/serviceDetailsUtils";
import { adminFieldSx } from "./ServiceBasicFields";

const COMMON_LANGUAGES = ALL_INDIAN_LANGUAGES;

export interface ServiceLanguagesFieldsRef {
  validateOnContinue: () => boolean;
}

interface ServiceLanguagesFieldsProps {
  languages: Array<{ name: string; code?: string }>;
  errors?: Record<string, any>;
  touched?: Record<string, any>;
  handleChange?: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  handleBlur?: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  setFieldValue?: (field: string, value: any, shouldValidate?: boolean) => void;
}

const ServiceLanguagesFields = forwardRef<
  ServiceLanguagesFieldsRef,
  ServiceLanguagesFieldsProps
>(function ServiceLanguagesFields(
  {
    languages = [],
    errors,
    touched,
    setFieldValue,
  }: ServiceLanguagesFieldsProps,
  ref
) {
  const formik = useFormikContext<any>();
  const updateLanguages = (newList: Array<{ name: string; code?: string }>) => {
    if (setFieldValue) {
      setFieldValue("languages", newList, true);
    } else if (formik?.setFieldValue) {
      formik.setFieldValue("languages", newList, true);
    }
  };

  const [inputVal, setInputVal] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const formikError = touched?.languages && errors?.languages ? String(errors.languages) : null;
  const activeError = errorMsg || formikError;

  const handleSaveLanguage = () => {
    const trimmed = inputVal.trim();
    if (!trimmed) {
      setErrorMsg("Please enter or select a language");
      return;
    }

    const alreadyExists = languages.some(
      (l) => l.name?.toLowerCase().trim() === trimmed.toLowerCase()
    );
    if (alreadyExists) {
      setErrorMsg("This language is already added");
      return;
    }

    const updated = [
      ...languages,
      {
        name: trimmed,
      },
    ];

    updateLanguages(updated);
    setInputVal("");
    setErrorMsg(null);
  };

  const handleDeleteLanguage = (index: number) => {
    const updated = languages.filter((_, i) => i !== index);
    updateLanguages(updated);
    if (updated.length === 0) {
      setErrorMsg("Please add at least one language");
    }
  };

  useImperativeHandle(ref, () => ({
    validateOnContinue: () => {
      const trimmed = inputVal.trim();
      let currentLanguages = [...languages];

      if (trimmed) {
        const alreadyExists = currentLanguages.some(
          (l) => l.name?.toLowerCase().trim() === trimmed.toLowerCase()
        );
        if (!alreadyExists) {
          currentLanguages.push({ name: trimmed });
          updateLanguages(currentLanguages);
          setInputVal("");
          setErrorMsg(null);
        }
      }

      if (currentLanguages.length === 0) {
        setErrorMsg("Please add at least one language");
        if (typeof document !== "undefined") {
          const container = document.getElementById("service-languages-section");
          if (container) {
            container.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }
        return false;
      }

      setErrorMsg(null);
      return true;
    },
  }));

  return (
    <Grid size={{ xs: 12 }}>
      <Box
        id="service-languages-section"
        sx={{
          border: "1px solid #e2e8f0",
          borderRadius: { xs: "12px", sm: "16px" },
          p: { xs: 2, sm: 3 },
          bgcolor: "#f8fafc",
        }}
      >
        {/* Header */}
        <Box sx={{ mb: { xs: 1.75, sm: 2 } }}>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              color: "#1e293b",
              fontSize: { xs: "0.98rem", sm: "1.05rem" },
            }}
          >
            Languages *
          </Typography>
        </Box>

        {/* Input Row with Save Button & Enter Key */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: { xs: 1.2, sm: 1.5 },
            alignItems: { xs: "stretch", sm: "flex-start" },
            mb: { xs: 2, sm: 2.5 },
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Autocomplete
              freeSolo
              forcePopupIcon
              options={COMMON_LANGUAGES}
              value={inputVal}
              onChange={(_, newValue) => {
                const clean = (newValue || "").replace(/[^a-zA-Z\s]/g, "");
                setInputVal(clean);
                if (errorMsg) setErrorMsg(null);
              }}
              onInputChange={(_, newInputValue) => {
                const clean = (newInputValue || "").replace(/[^a-zA-Z\s]/g, "");
                setInputVal(clean);
                if (errorMsg) setErrorMsg(null);
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  label="Add Language *"
                  placeholder="e.g. Hindi, Sanskrit, English"
                  onBlur={() => {
                    if (languages.length === 0 && !inputVal.trim()) {
                      setErrorMsg("Please add at least one language");
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSaveLanguage();
                    }
                  }}
                  error={Boolean(activeError)}
                  helperText={activeError || undefined}
                  sx={adminFieldSx}
                />
              )}
            />
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon sx={{ fontSize: { xs: 17, sm: 18 } }} />}
            onClick={handleSaveLanguage}
            sx={{
              bgcolor: COLORS.PRIMARY,
              color: "white",
              textTransform: "none",
              borderRadius: "10px",
              fontWeight: 600,
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: "13px", sm: "13.5px" },
              px: { xs: 2.5, sm: 3 },
              height: { xs: "38px", sm: "40px" },
              whiteSpace: "nowrap",
              flexShrink: 0,
              boxShadow: "none",
              "&:hover": {
                bgcolor: COLORS.PRIMARY_DARK,
                boxShadow: "none",
              },
            }}
          >
            Save Language
          </Button>
        </Box>

        {/* Saved Languages List */}
        {languages.length === 0 ? (
          <Box
            sx={{
              p: { xs: 2, sm: 3 },
              textAlign: "center",
              bgcolor: activeError ? "#fef2f2" : "white",
              borderRadius: "12px",
              border: activeError ? "1px dashed #fca5a5" : "1px dashed #cbd5e1",
            }}
          >
            <Typography
              sx={{
                color: activeError ? "#dc2626" : "#94a3b8",
                fontSize: { xs: "0.82rem", sm: "0.9rem" },
                fontFamily: FONTS.OUTFIT,
                fontWeight: activeError ? 600 : 400,
              }}
            >
              {activeError
                ? activeError
                : 'No languages added yet. Type a language name above and click "Save Language" or press Enter.'}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: { xs: 1, sm: 1.5 } }}>
            {languages.map((lang, index) => (
              <Chip
                key={`lang-chip-${index}`}
                icon={<TranslateIcon sx={{ fontSize: 16, color: `${COLORS.PRIMARY} !important` }} />}
                label={lang.name}
                onDelete={() => handleDeleteLanguage(index)}
                sx={{
                  borderRadius: "10px",
                  bgcolor: "white",
                  border: "1px solid #EFE6D5",
                  height: { xs: 34, sm: 38 },
                  px: 0.5,
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  fontSize: { xs: "0.82rem", sm: "0.88rem" },
                  color: "#1e293b",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                  "& .MuiChip-deleteIcon": {
                    color: "#94a3b8",
                    "&:hover": { color: "#ef4444" },
                  },
                  "&:hover": {
                    borderColor: "#FFD4BC",
                    bgcolor: "#fffbf5",
                  },
                }}
              />
            ))}
          </Box>
        )}
      </Box>
    </Grid>
  );
});

export default ServiceLanguagesFields;
