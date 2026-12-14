"use client";

import CloseIcon from "@mui/icons-material/Close";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import {
  Autocomplete,
  Box,
  Button,
  Dialog,
  FormControl,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { LocationRecord, getUsersLocationsAPI } from "@/api/userControllers";
import Image from "next/image";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { useUserStore } from "@/stores/userStore";
import {
  getSavedWelcomeLocation,
  hasUserCompletedWelcomeLocation,
  isAnyUserAuthenticated,
  saveWelcomeLocationSelection,
} from "@/utils/welcomeLocationStorage";

interface WelcomeLocationModalProps {
  forceOpen?: boolean;
  onRequestClose?: () => void;
}

export default function WelcomeLocationModal({
  forceOpen = false,
  onRequestClose,
}: WelcomeLocationModalProps = {}) {
  const pathname = usePathname();
  const showSnackbar = useSnackbarStore((state) => state.showSnackbar);
  const { profile } = useUserStore();

  const [open, setOpen] = useState(forceOpen);
  const [isManualEdit, setIsManualEdit] = useState(forceOpen);
  const [selectedState, setSelectedState] = useState<string | null>(() => {
    const saved = getSavedWelcomeLocation();
    return saved.state || null;
  });
  const [selectedCity, setSelectedCity] = useState<string | null>(() => {
    const saved = getSavedWelcomeLocation();
    return saved.city || null;
  });
  const [selectedCountry, setSelectedCountry] = useState<string>(() => {
    const saved = getSavedWelcomeLocation();
    return saved.country || "India";
  });
  const [statesList, setStatesList] = useState<LocationRecord[]>([]);
  const [citiesList, setCitiesList] = useState<LocationRecord[]>([]);
  const [stateInputValue, setStateInputValue] = useState("");
  const [cityInputValue, setCityInputValue] = useState("");
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const stateOptions = React.useMemo(
    () =>
      Array.from(new Set(statesList.map((s) => s.name).filter(Boolean))).sort(
        (a, b) => a.localeCompare(b),
      ),
    [statesList],
  );

  const cityOptions = React.useMemo(
    () =>
      Array.from(new Set(citiesList.map((c) => c.name).filter(Boolean))).sort(
        (a, b) => a.localeCompare(b),
      ),
    [citiesList],
  );

  // Fetch India states on modal open and when user types in State input
  useEffect(() => {
    if (!open) return;
    let active = true;
    const trimmedState = stateInputValue.trim();
    const timer = setTimeout(
      () => {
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
            console.error("Failed to fetch location states:", err);
          })
          .finally(() => {
            if (active) setLoadingStates(false);
          });
      },
      trimmedState ? 300 : 0,
    );

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, stateInputValue]);

  // Fetch cities and auto-resolve hidden country when state changes or user types in City input
  useEffect(() => {
    if (!open || !selectedState) {
      setCitiesList([]);
      return;
    }
    let active = true;
    const trimmedCity = cityInputValue.trim();
    const timer = setTimeout(
      () => {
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
                s.name.toLowerCase().trim() ===
                selectedState.toLowerCase().trim(),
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
            console.error("Failed to fetch location cities:", err);
          })
          .finally(() => {
            if (active) setLoadingCities(false);
          });
      },
      trimmedCity ? 300 : 0,
    );

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, selectedState, cityInputValue, statesList]);

  useEffect(() => {
    if (forceOpen) {
      const saved = getSavedWelcomeLocation();
      setSelectedState(saved.state || null);
      setSelectedCity(saved.city || null);
      setFormError(null);
      setIsManualEdit(true);
      setOpen(true);
    }
  }, [forceOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOpenEvent = () => {
      const saved = getSavedWelcomeLocation();
      setSelectedState(saved.state || null);
      setSelectedCity(saved.city || null);
      setFormError(null);
      setIsManualEdit(true);
      setOpen(true);
    };
    window.addEventListener("open-welcome-location-modal", handleOpenEvent);
    return () =>
      window.removeEventListener(
        "open-welcome-location-modal",
        handleOpenEvent,
      );
  }, []);

  useEffect(() => {
    if (isManualEdit || forceOpen) return;

    // Only run auto-open on home route '/'
    if (pathname !== "/") {
      setOpen(false);
      return;
    }

    // If any user is logged in, do NOT auto-show this welcome modal
    if (profile || isAnyUserAuthenticated()) {
      setOpen(false);
      return;
    }

    // Never auto-show again once the user has submitted State & City
    if (hasUserCompletedWelcomeLocation()) {
      setOpen(false);
      return;
    }

    // Smoothly show for fresh unauthenticated visitors
    const timer = setTimeout(() => {
      if (
        !isAnyUserAuthenticated() &&
        !useUserStore.getState().profile &&
        !hasUserCompletedWelcomeLocation()
      ) {
        setOpen(true);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [pathname, profile, isManualEdit, forceOpen]);

  const handleCloseModal = () => {
    setOpen(false);
    setIsManualEdit(false);
    onRequestClose?.();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedState) {
      setFormError("Please select your State to continue");
      showSnackbar("Please select your State to continue", "warning");
      return;
    }
    if (!selectedCity) {
      setFormError("Please select your City to continue");
      showSnackbar("Please select your City to continue", "warning");
      return;
    }

    setFormError(null);
    handleCloseModal();

    saveWelcomeLocationSelection(selectedState, selectedCity, selectedCountry);

    showSnackbar(
      `Location set to ${selectedCity}, ${selectedState}`,
      "success",
    );
  };

  if (!open || (profile && !isManualEdit && !forceOpen)) return null;

  return (
    <Dialog
      open={open}
      disableEnforceFocus
      onClose={(event, reason) => {
        if (isManualEdit || forceOpen) {
          handleCloseModal();
          return;
        }
        // Prevent closing initial onboarding modal via backdropClick or escapeKeyDown
        if (reason === "backdropClick" || reason === "escapeKeyDown") {
          return;
        }
      }}
      sx={{
        "& .MuiBackdrop-root": {
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          bgcolor: "rgba(15, 23, 42, 0.55)",
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            bgcolor: "rgba(15, 23, 42, 0.55)",
          },
        },
        paper: {
          sx: {
            borderRadius: { xs: "20px", sm: "24px" },
            maxWidth: { xs: "92vw", sm: 440 },
            width: "100%",
            m: { xs: 2, sm: 3 },
            p: 0,
            overflow: "hidden",
            boxShadow: "0 24px 64px rgba(44, 24, 16, 0.25)",
            border: "1px solid #FFE4D6",
          },
        },
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: "24px 18px 22px", sm: "32px 28px 28px" },
          bgcolor: "#FFFDFB",
          position: "relative",
          background: "linear-gradient(180deg, #FFFDF9 0%, #FFF8F2 100%)",
        }}
      >
        {(isManualEdit || forceOpen) && (
          <IconButton
            aria-label="Close location modal"
            onClick={handleCloseModal}
            size="small"
            sx={{
              position: "absolute",
              top: 12,
              right: 12,
              color: "#64748B",
              bgcolor: "#FAF4EE",
              border: "1px solid #EFE6D5",
              "&:hover": { bgcolor: "#FFF0E6", color: COLORS.PRIMARY },
            }}
          >
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        )}

        {/* Branding & Logo */}
        <Box sx={{ textAlign: "center", mb: { xs: 2, sm: 2.5 } }}>
          <Image
            src="/images/1Poojalogo.webp"
            alt="1Pooja"
            width={116}
            height={47}
            priority
            style={{
              height: "36px",
              width: "auto",
              objectFit: "contain",
              margin: "0 auto 10px auto",
              display: "block",
            }}
          />
          <Typography
            variant="h5"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#1E293B",
              fontSize: { xs: "19px", sm: "22px" },
              letterSpacing: "-0.3px",
              mb: 0.8,
            }}
          >
            Welcome to 1Pooja
          </Typography>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              color: "#64748B",
              fontSize: { xs: "12.5px", sm: "13.5px" },
              lineHeight: 1.5,
              maxWidth: 360,
              mx: "auto",
            }}
          >
            Your trusted platform for booking verified Pandits, authentic
            Samagri, and divine ceremonies tailored to your region.
          </Typography>
        </Box>

        {/* Location Form */}
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ mt: { xs: 2, sm: 2.5 } }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {/* State Input */}
            <Box>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#64748B",
                  letterSpacing: "0.6px",
                  textTransform: "uppercase",
                  mb: 0.6,
                }}
              >
                SELECT STATE{" "}
                <Box component="span" sx={{ color: "#FF6200" }}>
                  *
                </Box>
              </Typography>
              <FormControl fullWidth size="small">
                <Autocomplete
                  size="small"
                  openOnFocus
                  forcePopupIcon
                  blurOnSelect
                  loading={loadingStates}
                  loadingText="Loading states..."
                  noOptionsText="No states found"
                  options={stateOptions}
                  value={selectedState}
                  inputValue={stateInputValue}
                  onInputChange={(_, newInputValue, reason) => {
                    if (reason === "input" || reason === "clear") {
                      setStateInputValue(newInputValue);
                    } else if (reason === "reset") {
                      setStateInputValue(newInputValue);
                    }
                  }}
                  onChange={(_, newValue) => {
                    setSelectedState(newValue);
                    setSelectedCity(null);
                    setCityInputValue("");
                    setFormError(null);
                  }}
                  slotProps={{
                    popper: {
                      sx: {
                        zIndex: 1500,
                        "& .MuiPaper-root": {
                          borderRadius: "14px",
                          border: "1px solid #EFE6D5",
                          boxShadow: "0 10px 30px rgba(44, 24, 16, 0.12)",
                          fontFamily: FONTS.OUTFIT,
                          mt: 0.5,
                          "& .MuiAutocomplete-listbox": {
                            maxHeight: "220px",
                            WebkitOverflowScrolling: "touch",
                          },
                          "& .MuiAutocomplete-option": {
                            fontFamily: FONTS.OUTFIT,
                            fontSize: { xs: "15px", sm: "13.5px" },
                            minHeight: "42px",
                            py: 1,
                            "&[aria-selected='true']": {
                              bgcolor: "#FFF3EB",
                              color: COLORS.PRIMARY,
                              fontWeight: 600,
                            },
                            "&:hover": {
                              bgcolor: "#FAF4EE",
                            },
                          },
                        },
                      },
                    },
                  }}
                  renderInput={(params: any) => (
                    <TextField
                      {...params}
                      size="small"
                      placeholder="Select State"
                      autoComplete="off"
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <>
                            <InputAdornment
                              position="start"
                              sx={{ mr: 0.5, ml: 0.5 }}
                            >
                              <LocationOnIcon
                                sx={{ color: COLORS.PRIMARY, fontSize: 18 }}
                              />
                            </InputAdornment>
                            {params.InputProps?.startAdornment}
                          </>
                        ),
                      }}
                      sx={{
                        bgcolor: COLORS.WHITE,
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "12px",
                          fontFamily: FONTS.OUTFIT,
                          fontSize: { xs: "16px", sm: "13.5px" },
                          minHeight: "44px",
                          "& .MuiInputBase-input": {
                            fontSize: { xs: "16px", sm: "13.5px" },
                          },
                          "& fieldset": { borderColor: "#EFE6D5" },
                          "&:hover fieldset": { borderColor: "#FFD4BC" },
                          "&.Mui-focused fieldset": {
                            borderColor: COLORS.PRIMARY,
                            boxShadow: "0 0 0 3px rgba(255, 98, 0, 0.1)",
                          },
                        },
                      }}
                    />
                  )}
                />
              </FormControl>
            </Box>

            {/* City Input */}
            <Box>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#64748B",
                  letterSpacing: "0.6px",
                  textTransform: "uppercase",
                  mb: 0.6,
                }}
              >
                SELECT CITY{" "}
                <Box component="span" sx={{ color: "#FF6200" }}>
                  *
                </Box>
              </Typography>
              <FormControl fullWidth size="small">
                <Autocomplete
                  size="small"
                  openOnFocus
                  forcePopupIcon
                  blurOnSelect
                  disabled={!selectedState}
                  loading={loadingCities}
                  loadingText="Loading cities..."
                  noOptionsText={
                    selectedState ? "No cities found" : "Select State first"
                  }
                  options={cityOptions}
                  value={selectedCity}
                  inputValue={cityInputValue}
                  onInputChange={(_, newInputValue, reason) => {
                    if (
                      reason === "input" ||
                      reason === "clear" ||
                      reason === "reset"
                    ) {
                      setCityInputValue(newInputValue);
                    }
                  }}
                  onChange={(_, newValue) => {
                    setSelectedCity(newValue);
                    setFormError(null);
                  }}
                  slotProps={{
                    popper: {
                      sx: {
                        zIndex: 1500,
                        "& .MuiPaper-root": {
                          borderRadius: "14px",
                          border: "1px solid #EFE6D5",
                          boxShadow: "0 10px 30px rgba(44, 24, 16, 0.12)",
                          fontFamily: FONTS.OUTFIT,
                          mt: 0.5,
                          "& .MuiAutocomplete-listbox": {
                            maxHeight: "220px",
                            WebkitOverflowScrolling: "touch",
                          },
                          "& .MuiAutocomplete-option": {
                            fontFamily: FONTS.OUTFIT,
                            fontSize: { xs: "15px", sm: "13.5px" },
                            minHeight: "42px",
                            py: 1,
                            "&[aria-selected='true']": {
                              bgcolor: "#FFF3EB",
                              color: COLORS.PRIMARY,
                              fontWeight: 600,
                            },
                            "&:hover": {
                              bgcolor: "#FAF4EE",
                            },
                          },
                        },
                      },
                    },
                  }}
                  renderInput={(params: any) => (
                    <TextField
                      {...params}
                      size="small"
                      placeholder={
                        !selectedState ? "Select State first" : "Select City"
                      }
                      autoComplete="off"
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <>
                            <InputAdornment
                              position="start"
                              sx={{ mr: 0.5, ml: 0.5 }}
                            >
                              <LocationOnIcon
                                sx={{
                                  color: selectedState
                                    ? COLORS.PRIMARY
                                    : "#94A3B8",
                                  fontSize: 18,
                                }}
                              />
                            </InputAdornment>
                            {params.InputProps?.startAdornment}
                          </>
                        ),
                      }}
                      sx={{
                        bgcolor: selectedState ? COLORS.WHITE : "#FAF7F4",
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "12px",
                          fontFamily: FONTS.OUTFIT,
                          fontSize: { xs: "16px", sm: "13.5px" },
                          minHeight: "44px",
                          "& .MuiInputBase-input": {
                            fontSize: { xs: "16px", sm: "13.5px" },
                          },
                          "& fieldset": { borderColor: "#EFE6D5" },
                          "&:hover fieldset": {
                            borderColor: selectedState ? "#FFD4BC" : "#EFE6D5",
                          },
                          "&.Mui-focused fieldset": {
                            borderColor: COLORS.PRIMARY,
                            boxShadow: "0 0 0 3px rgba(255, 98, 0, 0.1)",
                          },
                        },
                      }}
                    />
                  )}
                />
              </FormControl>
            </Box>

            {/* Error Message */}
            {formError && (
              <Typography
                sx={{
                  color: "#DC2626",
                  fontSize: "12px",
                  fontFamily: FONTS.OUTFIT,
                  textAlign: "center",
                  fontWeight: 600,
                }}
              >
                {formError}
              </Typography>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              variant="contained"
              sx={{
                mt: 0.8,
                py: { xs: 1.25, sm: 1.3 },
                borderRadius: "30px",
                bgcolor: COLORS.PRIMARY,
                color: COLORS.WHITE,
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: { xs: "14px", sm: "14.5px" },
                textTransform: "none",
                boxShadow: "0 6px 20px rgba(255, 98, 0, 0.28)",
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: "#E55800",
                  boxShadow: "0 8px 24px rgba(255, 98, 0, 0.36)",
                  transform: "translateY(-1px)",
                },
                "&:active": {
                  transform: "translateY(0px)",
                },
              }}
            >
              Continue
            </Button>
          </Box>
        </Box>
      </Paper>
    </Dialog>
  );
}
