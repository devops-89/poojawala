import { getServiceCategoriesAPI } from "@/api/serviceControllers";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import { normalizePoojaText } from "@/utils/helpers";
import { CategoryOption } from "@/utils/types";
import CloseIcon from "@mui/icons-material/Close";
import {
  Autocomplete,
  Box,
  Button,
  Drawer,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { getIndianCitiesByState } from "../useServicesLayout";

interface MobileFilterDrawerProps {
  open: boolean;
  onClose: () => void;
  isOnline: boolean;
  stateOptions: string[];
  selectedState: string;
  selectedCity: string;
  selectedCategoryId: string;
  selectedCategoryName: string;
  onSubmit: (
    state: string,
    city: string,
    categoryId: string,
    categoryName: string,
  ) => void;
  onClearAll: () => void;
}

const MobileFilterDrawer = ({
  open,
  onClose,
  isOnline,
  stateOptions,
  selectedState,
  selectedCity,
  selectedCategoryId,
  selectedCategoryName,
  onSubmit,
  onClearAll,
}: MobileFilterDrawerProps) => {
  const [draftState, setDraftState] = useState(selectedState);
  const [draftCity, setDraftCity] = useState(selectedCity);
  const [draftCategoryId, setDraftCategoryId] = useState(selectedCategoryId);
  const [draftCategoryName, setDraftCategoryName] =
    useState(selectedCategoryName);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const catsFetchedRef = useRef(false);

  useEffect(() => {
    if (open) {
      setDraftState(selectedState);
      setDraftCity(selectedCity);
      setDraftCategoryId(selectedCategoryId);
      setDraftCategoryName(selectedCategoryName);
    }
  }, [
    open,
    selectedState,
    selectedCity,
    selectedCategoryId,
    selectedCategoryName,
  ]);

  useEffect(() => {
    if (!open || catsFetchedRef.current) return;
    catsFetchedRef.current = true;
    const loadCategories = async () => {
      try {
        const res = await getServiceCategoriesAPI(1, 100, "", true, "SERVICE");
        const rawList = Array.isArray(res)
          ? res
          : res?.data?.data ||
            (Array.isArray(res?.data) ? res.data : res?.data?.categories) ||
            res?.categories ||
            [];
        const formatted: CategoryOption[] = (Array.isArray(rawList) ? rawList : [])
          .filter((c: any) => c.isActive !== false)
          .map((c: any) => ({
            id: String(c.id || c._id),
            name: normalizePoojaText(c.name || c.title || "Category"),
          }));
        setCategories(formatted);
      } catch (err) {
        catsFetchedRef.current = false;
        console.error("Failed to fetch mobile service categories", err);
      }
    };
    loadCategories();
  }, [open]);

  const resolvedCategoryLabel = useMemo(() => {
    if (draftCategoryId) {
      const matched = categories.find(
        (c) => String(c.id) === String(draftCategoryId),
      );
      if (matched) return matched.name;
    }
    return draftCategoryName || "All Categories";
  }, [categories, draftCategoryId, draftCategoryName]);
  const categoryMenuOptions = useMemo(() => {
    const names = ["All Categories", ...categories.map((c) => c.name)];
    if (
      resolvedCategoryLabel &&
      resolvedCategoryLabel !== "All Categories" &&
      !names.includes(resolvedCategoryLabel)
    ) {
      names.push(resolvedCategoryLabel);
    }
    return names;
  }, [categories, resolvedCategoryLabel]);
  const stateMenuOptions = useMemo(
    () => ["All States", ...stateOptions],
    [stateOptions],
  );
  const cityMenuOptions = useMemo(
    () => ["All Cities", ...getIndianCitiesByState(draftState)],
    [draftState],
  );

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(draftState, draftCity, draftCategoryId, draftCategoryName);
    onClose();
  };

  const listboxSlotProps = {
    listbox: {
      sx: { maxHeight: "220px", fontFamily: FONTS.OUTFIT, fontSize: "14px" },
    },
  };

  const fieldSx = {
    "& .MuiOutlinedInput-root": {
      fontFamily: FONTS.OUTFIT,
      fontSize: "14px",
      borderRadius: "12px",
      bgcolor: "#FFFFFF",
      "& fieldset": { borderColor: "#EFE6D5" },
      "&:hover fieldset": { borderColor: "#FFD4BC" },
      "&.Mui-focused fieldset": { borderColor: `${COLORS.PRIMARY} !important` },
    },
    "& .MuiInputLabel-root": {
      fontFamily: FONTS.OUTFIT,
      color: "#7C6A60",
      fontSize: "14px",
    },
    "& label.Mui-focused": { color: COLORS.PRIMARY },
  };

  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: "100%",
            maxWidth: "540px",
            mx: "auto",
            maxHeight: "85vh",
            boxSizing: "border-box",
            borderTopLeftRadius: "24px",
            borderTopRightRadius: "24px",
            bgcolor: COLORS.BG_MAIN,
            px: { xs: 2.5, sm: 3 },
            pt: 1.5,
            pb: "calc(env(safe-area-inset-bottom, 0px) + 24px)",
            display: "flex",
            flexDirection: "column",
            boxShadow: "0 -10px 35px rgba(44, 24, 16, 0.14)",
          },
        },
      }}
    >
      {/* Drag Handle */}
      <Box
        sx={{
          width: 40,
          height: 4,
          borderRadius: "999px",
          bgcolor: "#E2D5C8",
          mx: "auto",
          mb: 1.5,
          flexShrink: 0,
        }}
      />

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pb: 1.5,
          mb: 1.25,
          borderBottom: "1px solid #EFE6D5",
        }}
      >
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 700,
            fontSize: "18px",
            color: "#2C1810",
          }}
        >
          Filter Services
        </Typography>
        <IconButton size="small" aria-label="Close filters" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box
        component="form"
        onSubmit={handleFormSubmit}
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2.25,
          pt: 1.25,
          overflowY: "auto",
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Autocomplete
            openOnFocus
            options={categoryMenuOptions}
            value={resolvedCategoryLabel}
            onChange={(_, value) => {
              if (!value || value === "All Categories") {
                setDraftCategoryId("");
                setDraftCategoryName("All Categories");
              } else {
                const found = categories.find((c) => c.name === value);
                setDraftCategoryId(found ? String(found.id) : "");
                setDraftCategoryName(found ? found.name : value);
              }
            }}
            slotProps={listboxSlotProps}
            renderInput={(params) => (
              <TextField {...params} label="Category" size="small" sx={fieldSx} />
            )}
          />

          {!isOnline && (
            <>
              <Autocomplete
                openOnFocus
                options={stateMenuOptions}
                value={draftState === "All" ? "All States" : draftState}
                onChange={(_, value) => {
                  const nextState =
                    !value || value === "All States" ? "All" : value;
                  setDraftState(nextState);
                  setDraftCity("All");
                }}
                slotProps={listboxSlotProps}
                renderInput={(params) => (
                  <TextField {...params} label="State" size="small" sx={fieldSx} />
                )}
              />

              <Autocomplete
                openOnFocus
                options={cityMenuOptions}
                value={draftCity === "All" ? "All Cities" : draftCity}
                disabled={draftState === "All"}
                onChange={(_, value) =>
                  setDraftCity(!value || value === "All Cities" ? "All" : value)
                }
                slotProps={listboxSlotProps}
                renderInput={(params) => (
                  <TextField {...params} label="City" size="small" sx={fieldSx} />
                )}
              />
            </>
          )}
        </Box>

        <Box sx={{ display: "flex", gap: 1.5, pt: 0.75 }}>
          <Button
            fullWidth
            type="button"
            variant="outlined"
            onClick={onClearAll}
            sx={{
              borderRadius: "14px",
              borderColor: COLORS.PRIMARY,
              color: COLORS.PRIMARY,
              bgcolor: COLORS.BG_CREAM,
              fontFamily: FONTS.OUTFIT,
              fontWeight: 600,
              textTransform: "none",
              py: 1.1,
              "&:hover": {
                bgcolor: COLORS.LIGHT_BG_HOVER,
                borderColor: COLORS.PRIMARY_HOVER,
              },
            }}
          >
            Clear All
          </Button>
          <Button
            fullWidth
            type="submit"
            variant="contained"
            disableElevation
            sx={{
              borderRadius: "14px",
              bgcolor: COLORS.PRIMARY,
              color: COLORS.WHITE,
              fontFamily: FONTS.OUTFIT,
              fontWeight: 600,
              textTransform: "none",
              py: 1.1,
              boxShadow: `0 4px 14px ${COLORS.PRIMARY_SHADOW}`,
              "&:hover": { bgcolor: COLORS.PRIMARY_HOVER },
            }}
          >
            Submit
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
};

export default React.memo(MobileFilterDrawer);
