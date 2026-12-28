"use client";

import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import SearchIcon from "@mui/icons-material/Search";
import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Dialog,
  FormControl,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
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
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const showSnackbar = useSnackbarStore((state) => state.showSnackbar);
  const { profile } = useUserStore();

  const [open, setOpen] = useState(forceOpen);
  const [mobilePicker, setMobilePicker] = useState<"state" | "city" | null>(null);
  const [mobileSearch, setMobileSearch] = useState("");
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
    setMobilePicker(null);
    setMobileSearch("");
    setOpen(false);
    setIsManualEdit(false);
    onRequestClose?.();
  };

  const openMobilePicker = (type: "state" | "city") => {
    if (type === "city" && !selectedState) return;
    setMobileSearch("");
    if (type === "state") {
      setStateInputValue("");
    } else {
      setCityInputValue("");
    }
    setMobilePicker(type);
  };

  const handleMobileSearchChange = (val: string) => {
    setMobileSearch(val);
    if (mobilePicker === "state") {
      setStateInputValue(val);
    } else if (mobilePicker === "city") {
      setCityInputValue(val);
    }
  };

  const handleMobileSelect = (value: string) => {
    if (mobilePicker === "state") {
      setSelectedState(value);
      setSelectedCity(null);
      setStateInputValue(value);
      setCityInputValue("");
      setFormError(null);
    } else if (mobilePicker === "city") {
      setSelectedCity(value);
      setCityInputValue(value);
      setFormError(null);
    }
    setMobilePicker(null);
    setMobileSearch("");
  };

  const activeMobileOptions =
    mobilePicker === "state"
      ? stateOptions.filter((opt) =>
          opt.toLowerCase().includes(mobileSearch.trim().toLowerCase()),
        )
      : mobilePicker === "city"
        ? cityOptions.filter((opt) =>
            opt.toLowerCase().includes(mobileSearch.trim().toLowerCase()),
          )
        : [];
  const activeMobileLoading =
    mobilePicker === "state" ? loadingStates : loadingCities;
  const activeMobileSelected =
    mobilePicker === "state" ? selectedState : selectedCity;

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
                {isMobile ? (
                  <Box
                    component="button"
                    type="button"
                    onClick={() => openMobilePicker("state")}
                    sx={{
                      width: "100%",
                      minHeight: "46px",
                      px: 1.5,
                      borderRadius: "12px",
                      border: "1px solid",
                      borderColor: selectedState ? "#FFD4BC" : "#EFE6D5",
                      bgcolor: COLORS.WHITE,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                      cursor: "pointer",
                      textAlign: "left",
                      WebkitTapHighlightColor: "transparent",
                      "&:active": {
                        borderColor: COLORS.PRIMARY,
                        bgcolor: "#FFF9F5",
                      },
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
                      <LocationOnIcon sx={{ color: COLORS.PRIMARY, fontSize: 18, flexShrink: 0 }} />
                      <Typography
                        noWrap
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: "15px",
                          fontWeight: selectedState ? 600 : 400,
                          color: selectedState ? "#1E293B" : "#94A3B8",
                        }}
                      >
                        {selectedState || "Select State"}
                      </Typography>
                    </Box>
                    <KeyboardArrowDownIcon sx={{ color: "#64748B", fontSize: 20, flexShrink: 0 }} />
                  </Box>
                ) : (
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
                )}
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
                {isMobile ? (
                  <Box
                    component="button"
                    type="button"
                    disabled={!selectedState}
                    onClick={() => openMobilePicker("city")}
                    sx={{
                      width: "100%",
                      minHeight: "46px",
                      px: 1.5,
                      borderRadius: "12px",
                      border: "1px solid",
                      borderColor: selectedCity ? "#FFD4BC" : "#EFE6D5",
                      bgcolor: selectedState ? COLORS.WHITE : "#FAF7F4",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                      cursor: selectedState ? "pointer" : "not-allowed",
                      opacity: selectedState ? 1 : 0.75,
                      textAlign: "left",
                      WebkitTapHighlightColor: "transparent",
                      "&:active": selectedState
                        ? {
                            borderColor: COLORS.PRIMARY,
                            bgcolor: "#FFF9F5",
                          }
                        : {},
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
                      <LocationOnIcon
                        sx={{
                          color: selectedState ? COLORS.PRIMARY : "#94A3B8",
                          fontSize: 18,
                          flexShrink: 0,
                        }}
                      />
                      <Typography
                        noWrap
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: "15px",
                          fontWeight: selectedCity ? 600 : 400,
                          color: selectedCity ? "#1E293B" : "#94A3B8",
                        }}
                      >
                        {selectedCity || (!selectedState ? "Select State first" : "Select City")}
                      </Typography>
                    </Box>
                    <KeyboardArrowDownIcon sx={{ color: "#64748B", fontSize: 20, flexShrink: 0 }} />
                  </Box>
                ) : (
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
                )}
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

      {/* Dedicated Mobile Picker Dialog (avoids iOS Safari keyboard & Popper bugs) */}
      <Dialog
        open={Boolean(mobilePicker)}
        onClose={() => {
          setMobilePicker(null);
          setMobileSearch("");
        }}
        fullWidth
        sx={{
          zIndex: 1600,
          "& .MuiDialog-container": {
            alignItems: "flex-start",
            pt: "18px",
          },
        }}
        slotProps={{
          backdrop: {
            sx: {
              bgcolor: "rgba(15, 23, 42, 0.45)",
              backdropFilter: "blur(4px)",
            },
          },
          paper: {
            sx: {
              width: "calc(100vw - 24px)",
              maxWidth: "420px",
              maxHeight: "76dvh",
              m: 0,
              borderRadius: "18px",
              border: "1px solid #EFE6D5",
              bgcolor: "#FFFFFF",
              boxShadow: "0 20px 50px rgba(44, 24, 16, 0.22)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            },
          },
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderBottom: "1px solid #F1F5F9",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "16px",
              color: "#1E293B",
            }}
          >
            {mobilePicker === "state" ? "Select State" : "Select City"}
          </Typography>
          <IconButton
            size="small"
            onClick={() => {
              setMobilePicker(null);
              setMobileSearch("");
            }}
            sx={{ color: "#64748B", bgcolor: "#F8FAFC" }}
          >
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>

        <Box sx={{ p: 1.5, borderBottom: "1px solid #F1F5F9" }}>
          <TextField
            fullWidth
            size="small"
            placeholder={
              mobilePicker === "state" ? "Search state..." : "Search city..."
            }
            value={mobileSearch}
            onChange={(e) => handleMobileSearchChange(e.target.value)}
            autoComplete="off"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#94A3B8", fontSize: 18 }} />
                  </InputAdornment>
                ),
                endAdornment: mobileSearch ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => handleMobileSearchChange("")}
                      sx={{ p: 0.4 }}
                    >
                      <CloseIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              },
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "10px",
                bgcolor: "#FAF8F5",
                fontFamily: FONTS.OUTFIT,
                fontSize: "16px",
                "& .MuiInputBase-input": {
                  fontSize: "16px",
                  py: 1,
                },
                "& fieldset": { borderColor: "#EFE6D5" },
                "&.Mui-focused fieldset": { borderColor: COLORS.PRIMARY },
              },
            }}
          />
        </Box>

        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            WebkitOverflowScrolling: "touch",
            py: 0.5,
          }}
        >
          {activeMobileLoading ? (
            <Box sx={{ py: 4, display: "flex", justifyContent: "center" }}>
              <CircularProgress size={24} sx={{ color: COLORS.PRIMARY }} />
            </Box>
          ) : activeMobileOptions.length === 0 ? (
            <Box sx={{ py: 4, textAlign: "center", px: 2 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "14px",
                  color: "#94A3B8",
                }}
              >
                {mobilePicker === "state" ? "No states found" : "No cities found"}
              </Typography>
            </Box>
          ) : (
            activeMobileOptions.map((opt) => {
              const isSelected = opt === activeMobileSelected;
              return (
                <Box
                  key={opt}
                  component="button"
                  type="button"
                  onClick={() => handleMobileSelect(opt)}
                  sx={{
                    width: "100%",
                    minHeight: "46px",
                    px: 2,
                    py: 1.1,
                    border: "none",
                    borderBottom: "1px solid #F8FAFC",
                    bgcolor: isSelected ? "#FFF3EB" : "#FFFFFF",
                    color: isSelected ? COLORS.PRIMARY : "#1E293B",
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "15px",
                    fontWeight: isSelected ? 700 : 500,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    textAlign: "left",
                    cursor: "pointer",
                    WebkitTapHighlightColor: "transparent",
                    "&:active": {
                      bgcolor: "#FFF3EB",
                      color: COLORS.PRIMARY,
                    },
                  }}
                >
                  <Box component="span">{opt}</Box>
                  {isSelected && <CheckIcon sx={{ fontSize: 18, color: COLORS.PRIMARY }} />}
                </Box>
              );
            })
          )}
        </Box>
      </Dialog>
    </Dialog>
  );
}
