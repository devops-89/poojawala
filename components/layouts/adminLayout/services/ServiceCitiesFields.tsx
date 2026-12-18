"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import AddIcon from "@mui/icons-material/Add";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Grid,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import { LocationRecord, getUsersLocationsAPI } from "@/api/userControllers";
import { useFormikContext } from "formik";
import React, { useEffect, useMemo, useState } from "react";
import { adminFieldSx } from "./ServiceBasicFields";

interface ServiceCitiesFieldsProps {
  cities: Array<{ name: string; state: string; country?: string }>;
  setFieldValue?: (field: string, value: any, shouldValidate?: boolean) => void;
}

export default function ServiceCitiesFields({
  cities = [],
  setFieldValue,
}: ServiceCitiesFieldsProps) {
  const formik = useFormikContext<any>();
  const updateCities = (
    newList: Array<{ name: string; state: string; country?: string }>,
  ) => {
    if (setFieldValue) {
      setFieldValue("cities", newList);
    } else if (formik?.setFieldValue) {
      formik.setFieldValue("cities", newList);
    }
  };

  const [isAdding, setIsAdding] = useState(false);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string>("India");
  const [stateInputValue, setStateInputValue] = useState("");
  const [cityInputValue, setCityInputValue] = useState("");
  const [statesList, setStatesList] = useState<LocationRecord[]>([]);
  const [citiesList, setCitiesList] = useState<LocationRecord[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);

  const indianStates = useMemo(
    () =>
      Array.from(new Set(statesList.map((s) => s.name).filter(Boolean))).sort(
        (a, b) => a.localeCompare(b),
      ),
    [statesList],
  );

  const cityOptions = useMemo(
    () =>
      Array.from(new Set(citiesList.map((c) => c.name).filter(Boolean))).sort(
        (a, b) => a.localeCompare(b),
      ),
    [citiesList],
  );

  useEffect(() => {
    if (!isAdding) return;
    let active = true;
    const trimmedState = stateInputValue.trim();
    const timer = setTimeout(() => {
      setLoadingStates(true);
      getUsersLocationsAPI({
        country: "India",
        ...(trimmedState ? { state: trimmedState } : {}),
      })
        .then((res) => {
          if (!active) return;
          const indiaStates = res.states.filter(
            (s) => !s.countryCode || s.countryCode.toUpperCase() === "IN",
          );
          setStatesList(indiaStates.length > 0 ? indiaStates : res.states);
          if (res.countries.length > 0) {
            setSelectedCountry(res.countries[0].name || "India");
          }
        })
        .catch((err) => {
          console.error("Failed to fetch service states:", err);
        })
        .finally(() => {
          if (active) setLoadingStates(false);
        });
    }, trimmedState ? 300 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [isAdding, stateInputValue]);

  useEffect(() => {
    if (!isAdding || !selectedState) {
      setCitiesList([]);
      return;
    }
    let active = true;
    const trimmedCity = cityInputValue.trim();
    const timer = setTimeout(() => {
      setLoadingCities(true);
      getUsersLocationsAPI({
        country: "India",
        state: selectedState,
        ...(trimmedCity ? { city: trimmedCity } : {}),
      })
        .then((res) => {
          if (!active) return;
          const indiaCities = res.cities.filter(
            (c) => !c.countryCode || c.countryCode.toUpperCase() === "IN",
          );
          setCitiesList(indiaCities.length > 0 ? indiaCities : res.cities);

          const matchedState = (
            res.states.length > 0 ? res.states : statesList
          ).find(
            (s) =>
              s.name.toLowerCase().trim() === selectedState.toLowerCase().trim(),
          );
          const matchedCountry =
            res.countries.find(
              (c) => c.isoCode === matchedState?.countryCode,
            ) || res.countries[0];
          if (matchedCountry?.name) {
            setSelectedCountry(matchedCountry.name);
          }
        })
        .catch((err) => {
          console.error("Failed to fetch service cities:", err);
        })
        .finally(() => {
          if (active) setLoadingCities(false);
        });
    }, trimmedCity ? 300 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [isAdding, selectedState, cityInputValue, statesList]);

  const handleStartAdd = () => {
    setSelectedState(null);
    setSelectedCity(null);
    setStateInputValue("");
    setCityInputValue("");
    setInputError(null);
    setIsAdding(true);
  };

  const handleCancel = () => {
    setIsAdding(false);
    setSelectedState(null);
    setSelectedCity(null);
    setStateInputValue("");
    setCityInputValue("");
    setInputError(null);
  };

  const handleSaveCity = () => {
    const trimmedCity = (selectedCity || "").trim();
    const trimmedState = (selectedState || "").trim();

    if (!trimmedState) {
      setInputError("Please select a state");
      return;
    }
    if (!trimmedCity) {
      setInputError("Please select a city from the dropdown");
      return;
    }

    // Check if city already added
    const alreadyExists = cities.some(
      (c) =>
        c.name.toLowerCase() === trimmedCity.toLowerCase() &&
        c.state.toLowerCase() === trimmedState.toLowerCase()
    );
    if (alreadyExists) {
      setInputError("This city has already been added");
      return;
    }

    const updated = [
      ...cities,
      {
        name: trimmedCity,
        state: trimmedState,
        country: selectedCountry || "India",
      },
    ];

    updateCities(updated);
    setSelectedCity(null);
    setCityInputValue("");
    setInputError(null);
    // Keep state selected so user can quickly add more cities from same state
  };

  const handleDeleteCity = (index: number) => {
    const updated = cities.filter((_, i) => i !== index);
    updateCities(updated);
  };

  return (
    <Grid size={{ xs: 12 }}>
      <Box
        sx={{
          border: "1px solid #e2e8f0",
          borderRadius: { xs: "12px", sm: "16px" },
          p: { xs: 2, sm: 3 },
          bgcolor: "#f8fafc",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1.5,
            flexWrap: "wrap",
            mb: { xs: 1.75, sm: 2 },
          }}
        >
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              color: "#1e293b",
              fontSize: { xs: "0.98rem", sm: "1.05rem" },
            }}
          >
            Service Cities
          </Typography>
          {!isAdding && (
            <Button
              size="small"
              variant="contained"
              startIcon={<AddIcon sx={{ fontSize: { xs: 16, sm: 18 } }} />}
              onClick={handleStartAdd}
              sx={{
                bgcolor: COLORS.PRIMARY,
                color: "white",
                textTransform: "none",
                borderRadius: "10px",
                fontWeight: 600,
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "12px", sm: "13px" },
                px: { xs: 1.5, sm: 2 },
                height: { xs: "32px", sm: "36px" },
                whiteSpace: "nowrap",
                flexShrink: 0,
                boxShadow: "none",
                "&:hover": {
                  bgcolor: COLORS.PRIMARY_DARK,
                  boxShadow: "none",
                },
              }}
            >
              Add City
            </Button>
          )}
        </Box>

        {/* Inline Add City Input Box */}
        {isAdding && (
          <Box
            sx={{
              p: { xs: 1.75, sm: 2.5 },
              mb: { xs: 2, sm: 3 },
              borderRadius: { xs: "12px", sm: "14px" },
              border: "1.5px solid #fed7aa",
              bgcolor: "#fffbf5",
              boxShadow: "0 2px 8px rgba(234, 88, 12, 0.05)",
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  fontSize: "0.95rem",
                  color: "#9a3412",
                }}
              >
                Add Available City & State
              </Typography>
              <IconButton size="small" onClick={handleCancel}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Autocomplete
                  openOnFocus
                  forcePopupIcon
                  loading={loadingStates}
                  loadingText="Loading states..."
                  noOptionsText="No states found"
                  options={indianStates}
                  value={selectedState}
                  inputValue={stateInputValue}
                  onChange={(_, newValue) => {
                    setSelectedState(newValue);
                    setSelectedCity(null);
                    setCityInputValue("");
                    if (inputError) setInputError(null);
                  }}
                  onInputChange={(_, newInputValue, reason) => {
                    if (
                      reason === "input" ||
                      reason === "clear" ||
                      reason === "reset"
                    ) {
                      setStateInputValue(newInputValue);
                    }
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      size="small"
                      label="State *"
                      placeholder="Select state (e.g. Uttar Pradesh)"
                      sx={adminFieldSx}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Autocomplete
                  openOnFocus
                  forcePopupIcon
                  disabled={!selectedState}
                  loading={loadingCities}
                  loadingText="Loading cities..."
                  noOptionsText={
                    selectedState ? "No cities found" : "Select State first"
                  }
                  options={cityOptions}
                  value={selectedCity}
                  inputValue={cityInputValue}
                  onChange={(_, newValue) => {
                    setSelectedCity(newValue);
                    if (inputError) setInputError(null);
                  }}
                  onInputChange={(_, newInputValue, reason) => {
                    if (
                      reason === "input" ||
                      reason === "clear" ||
                      reason === "reset"
                    ) {
                      setCityInputValue(newInputValue);
                    }
                    if (inputError) setInputError(null);
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      size="small"
                      label="City *"
                      placeholder={
                        selectedState
                          ? `Select city in ${selectedState}`
                          : "Select state first"
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSaveCity();
                        }
                      }}
                      error={Boolean(inputError)}
                      helperText={inputError || undefined}
                      sx={adminFieldSx}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Box sx={{ display: "flex", gap: 1.5, justifyContent: "flex-end" }}>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={handleCancel}
                    sx={{
                      borderRadius: "8px",
                      textTransform: "none",
                      color: "#64748b",
                      borderColor: "#cbd5e1",
                      fontFamily: FONTS.OUTFIT,
                      "&:hover": { borderColor: "#94a3b8", bgcolor: "#f1f5f9" },
                    }}
                  >
                    Done
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<CheckIcon />}
                    onClick={handleSaveCity}
                    sx={{
                      borderRadius: "8px",
                      textTransform: "none",
                      bgcolor: COLORS.PRIMARY,
                      fontWeight: 700,
                      fontFamily: FONTS.OUTFIT,
                      whiteSpace: "nowrap",
                      boxShadow: "none",
                      "&:hover": {
                        bgcolor: COLORS.PRIMARY_DARK,
                        boxShadow: "none",
                      },
                    }}
                  >
                    Save City
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Saved Cities List */}
        {cities.length === 0 && !isAdding ? (
          <Box
            sx={{
              p: { xs: 2, sm: 3 },
              textAlign: "center",
              bgcolor: "white",
              borderRadius: "12px",
              border: "1px dashed #cbd5e1",
            }}
          >
            <Typography sx={{ color: "#94a3b8", fontSize: { xs: "0.82rem", sm: "0.9rem" }, fontFamily: FONTS.OUTFIT }}>
              No cities added yet. Click &quot;Add City&quot; above to specify service locations.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: { xs: 1, sm: 1.5 } }}>
            {cities.map((city, index) => {
              const displayLabel = city.state
                ? `${city.name}, ${city.state}`
                : city.name;
              return (
                <Chip
                  key={`city-chip-${index}`}
                  icon={<LocationOnIcon sx={{ fontSize: 18, color: `${COLORS.PRIMARY} !important` }} />}
                  label={displayLabel}
                  onDelete={() => handleDeleteCity(index)}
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
              );
            })}
          </Box>
        )}
      </Box>
    </Grid>
  );
}
