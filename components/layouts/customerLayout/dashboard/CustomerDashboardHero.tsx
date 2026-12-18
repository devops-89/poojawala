"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import { useUserStore } from "@/stores/userStore";
import { getServiceCategoriesAPI } from "@/api/serviceControllers";
import { normalizePoojaText } from "@/utils/helpers";
import { CategoryOption } from "@/utils/types";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import SearchIcon from "@mui/icons-material/Search";
import {
  Autocomplete,
  Box,
  Button,
  FormControl,
  Grid,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { City, State } from "@/utils/indianLocations";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export default function CustomerDashboardHero() {
  const router = useRouter();
  const { profile, fetchProfile } = useUserStore();

  const [serviceMode, setServiceMode] = useState<"offline" | "online">("offline");
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [onlineSearch, setOnlineSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategoryOption | null>(null);
  const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([]);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    fetchProfile(true);
  }, [fetchProfile]);

  useEffect(() => {
    if (serviceMode !== "online" || categoryOptions.length > 0) return;
    let isActive = true;
    const fetchCategories = async () => {
      try {
        const res = await getServiceCategoriesAPI(1, 100, "", true, "SERVICE");
        const list =
          Array.isArray(res)
            ? res
            : Array.isArray(res?.data?.data)
              ? res.data.data
              : Array.isArray(res?.data)
                ? res.data
                : Array.isArray(res?.data?.categories)
                  ? res.data.categories
                  : Array.isArray(res?.categories)
                    ? res.categories
                    : [];
        if (!isActive) return;
        const formatted: CategoryOption[] = list
          .filter((c: any) => c.isActive !== false)
          .map((c: any) => ({
            id: String(c.id || c._id),
            name: normalizePoojaText(c.name || c.title || "Category"),
          }));
        setCategoryOptions([
          { id: "All", name: "All Categories" },
          ...formatted,
        ]);
      } catch (err) {
        console.error("Failed to fetch service categories:", err);
      }
    };
    fetchCategories();
    return () => {
      isActive = false;
    };
  }, [serviceMode, categoryOptions.length]);

  // Extract user first name or full name from profile
  const rawFirstName =
    profile?.firstName ||
    profile?.name?.split(" ")[0] ||
    profile?.user?.firstName ||
    profile?.user?.name?.split(" ")[0] ||
    "";

  const displayName = rawFirstName ? `${rawFirstName.toUpperCase()}` : "USER";

  // State Options from country-state-city
  const indianStates = useMemo(() => State.getStatesOfCountry("IN") || [], []);
  const stateOptions = useMemo(
    () => indianStates.map((s) => s.name).sort((a, b) => a.localeCompare(b)),
    [indianStates],
  );

  // Selected State Object for ISO Code
  const selectedStateObj = useMemo(() => {
    if (!selectedState || selectedState === "All") return null;
    return indianStates.find(
      (s) => s.name.toLowerCase().trim() === selectedState.toLowerCase().trim(),
    );
  }, [selectedState, indianStates]);

  // City Options for selected state
  const cityOptions = useMemo(() => {
    const rawCities = selectedStateObj
      ? City.getCitiesOfState("IN", selectedStateObj.isoCode) || []
      : [];
    const names = rawCities.map((c) => c.name);
    return Array.from(new Set(names)).sort((a, b) => a.localeCompare(b));
  }, [selectedStateObj]);

  const handleSearch = () => {
    const params = new URLSearchParams();

    if (serviceMode === "online") {
      const trimmedSearch = onlineSearch.trim();
      const hasCategory = Boolean(selectedCategory);

      if (!trimmedSearch && !hasCategory) {
        setSearchError("Please enter a pooja name or select a Category.");
        return;
      }

      setSearchError("");
      params.set("isOnline", "true");
      if (trimmedSearch) {
        params.set("search", trimmedSearch);
      }
      if (
        selectedCategory &&
        selectedCategory.id !== "All" &&
        selectedCategory.name !== "All Categories"
      ) {
        params.set("categoryId", String(selectedCategory.id));
        params.set("category", selectedCategory.name);
      }

      router.push(`/customer/services?${params.toString()}`);
      return;
    }

    const hasState = Boolean(
      selectedState &&
      selectedState !== "All" &&
      selectedState !== "All States",
    );
    const hasCity = Boolean(
      selectedCity && selectedCity !== "All" && selectedCity !== "All Cities",
    );

    if (!hasState && !hasCity) {
      setSearchError("Please select a State or City.");
      return;
    }

    setSearchError("");
    params.set("isOffline", "true");
    if (hasState) {
      params.set("state", selectedState!.trim());
    }
    if (hasCity) {
      params.set("city", selectedCity!.trim());
    }

    router.push(`/customer/services?${params.toString()}`);
  };

  const fieldLabelSx = {
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "11px", sm: "12px" },
    fontWeight: 700,
    color: "#475569",
    letterSpacing: "0.5px",
    textTransform: "uppercase",
    mb: { xs: 0.5, sm: 0.8 },
  };

  const filterInputSx = {
    "& .MuiOutlinedInput-root": {
      bgcolor: "#FAFAFA",
      borderRadius: "12px",
      fontFamily: FONTS.OUTFIT,
      fontSize: { xs: "13px", sm: "13.5px" },
      minHeight: { xs: "42px", sm: "44px" },
      py: "4px !important",
      transition: "all 0.2s ease",
      "& fieldset": { borderColor: "#E2E8F0" },
      "&:hover fieldset": {
        borderColor: COLORS.PRIMARY,
      },
      "&.Mui-focused": {
        bgcolor: "#FFFFFF",
        "& fieldset": {
          borderColor: COLORS.PRIMARY,
          borderWidth: "1.5px",
        },
      },
    },
    "& .MuiOutlinedInput-input": {
      py: "5px !important",
      fontSize: { xs: "13px", sm: "13.5px" },
    },
  };

  return (
    <Box
      sx={{
        width: "100%",
        py: { xs: 2.5, sm: 3.5, md: 4.5 },
        px: { xs: 2, sm: 3, md: 4.5 },
        mb: { xs: 3, sm: 4, md: 5 },
        borderRadius: { xs: "22px", sm: "28px" },
        background:
          "linear-gradient(135deg, #FFF9F2 0%, #FFF3E6 50%, #FFEDE0 100%)",
        border: "1px solid #FFDFC7",
        boxShadow: "0 10px 30px rgba(255, 98, 0, 0.05)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative ambient background glows */}
      <Box
        sx={{
          position: "absolute",
          top: -60,
          right: -60,
          width: 240,
          height: 240,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255, 98, 0, 0.09) 0%, rgba(255, 98, 0, 0) 70%)",
          pointerEvents: "none",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          bottom: -40,
          left: -40,
          width: 200,
          height: 200,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255, 133, 51, 0.08) 0%, rgba(255, 133, 51, 0) 70%)",
          pointerEvents: "none",
        }}
      />

      <Grid
        container
        spacing={{ xs: 2.5, sm: 3, md: 4 }}
        sx={{ alignItems: "center", position: "relative", zIndex: 1 }}
      >
        {/* Left Column: Greeting, Main Heading, Subtitle & Trust Badges */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Box sx={{ pr: { md: 1.5 } }}>
            {/* Namaste Badge */}
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                bgcolor: "rgba(255, 98, 0, 0.08)",
                border: "1px solid rgba(255, 98, 0, 0.22)",
                borderRadius: "30px",
                px: 1.8,
                py: 0.6,
                mb: 2,
                boxShadow: "0 2px 6px rgba(255, 98, 0, 0.05)",
              }}
            >
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  fontSize: { xs: "11px", sm: "13px" },
                  color: COLORS.PRIMARY,
                  letterSpacing: "0.8px",
                  textTransform: "uppercase",
                }}
              >
                NAMASTE, {displayName} JI
              </Typography>
            </Box>

            {/* Title */}
            <Typography
              variant="h1"
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                color: "#1E293B",
                fontSize: { xs: "24px", sm: "30px", md: "36px" },
                lineHeight: 1.2,
                letterSpacing: "-0.02em",
                mb: 2,
              }}
            >
              Book sacred{" "}
              <Box
                component="span"
                sx={{
                  background:
                    "linear-gradient(135deg, #FF6200 0%, #FF8533 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                pooja services
              </Box>{" "}
              near you
            </Typography>

            {/* Subtitle */}
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                color: "#64748B",
                fontSize: { xs: "14px", md: "15px" },
                lineHeight: 1.6,
                fontWeight: 400,
                maxWidth: "520px",
              }}
            >
              Find experienced pandits, authentic samagri, and auspicious
              muhurts — all in one place.
            </Typography>
          </Box>
        </Grid>

        {/* Right Column: Search Card */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3, md: 3.5 },
              borderRadius: { xs: "18px", sm: "24px" },
              bgcolor: "#FFFFFF",
              border: "1.5px solid #FFDFC7",
              boxShadow: "0 14px 38px rgba(255, 98, 0, 0.09)",
              position: "relative",
            }}
          >
            {/* Card Header with Icon & Mode Toggle */}
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.25,
                mb: { xs: 2, sm: 2.5 },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Box
                  sx={{
                    width: { xs: 38, sm: 44 },
                    height: { xs: 38, sm: 44 },
                    borderRadius: "12px",
                    background:
                      "linear-gradient(135deg, rgba(255, 98, 0, 0.15) 0%, rgba(255, 98, 0, 0.05) 100%)",
                    border: "1px solid rgba(255, 98, 0, 0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: COLORS.PRIMARY,
                    flexShrink: 0,
                  }}
                >
                  <SearchIcon sx={{ fontSize: { xs: 20, sm: 22 } }} />
                </Box>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 800,
                    color: "#1E293B",
                    fontSize: { xs: "18px", sm: "20px", md: "22px" },
                    lineHeight: 1.2,
                  }}
                >
                  Find Pooja Services
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "inline-flex",
                  p: "3px",
                  borderRadius: "10px",
                  bgcolor: "#FFF4EB",
                  border: "1px solid #FFE2CC",
                }}
              >
                {(["offline", "online"] as const).map((mode) => {
                  const active = serviceMode === mode;
                  return (
                    <Button
                      key={mode}
                      type="button"
                      size="small"
                      onClick={() => {
                        setServiceMode(mode);
                        if (searchError) setSearchError("");
                      }}
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontSize: { xs: "12px", sm: "12.5px" },
                        fontWeight: active ? 700 : 600,
                        textTransform: "none",
                        borderRadius: "8px",
                        px: { xs: 1.5, sm: 1.75 },
                        py: 0.45,
                        minWidth: 0,
                        bgcolor: active ? COLORS.PRIMARY : "transparent",
                        color: active ? "#FFFFFF" : "#64748B",
                        boxShadow: active
                          ? "0 2px 8px rgba(255, 98, 0, 0.25)"
                          : "none",
                        "&:hover": {
                          bgcolor: active
                            ? COLORS.PRIMARY_DARK
                            : "rgba(255, 98, 0, 0.08)",
                        },
                      }}
                    >
                      {mode === "offline" ? "Offline" : "Online"}
                    </Button>
                  );
                })}
              </Box>
            </Box>

            {/* Form Fields */}
            <Box
              component="form"
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
              }}
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: { xs: 1.75, sm: 2.25 },
              }}
            >
              {/* Conditional Filter Row: Offline (State & City) vs Online (Search & Category) */}
              {serviceMode === "offline" ? (
                <Grid container spacing={{ xs: 1.5, sm: 2 }}>
                  {/* State Autocomplete / Dropdown */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography sx={fieldLabelSx}>STATE</Typography>
                    <FormControl fullWidth>
                      <Autocomplete
                        size="small"
                        openOnFocus
                        forcePopupIcon
                        options={stateOptions}
                        value={selectedState}
                        onChange={(_, newValue) => {
                          setSelectedState(newValue);
                          setSelectedCity(null);
                          if (searchError) setSearchError("");
                          if (typeof window !== "undefined") {
                            if (newValue && newValue !== "All") {
                              sessionStorage.setItem(
                                "user_selected_state",
                                newValue,
                              );
                              localStorage.setItem(
                                "user_selected_state",
                                newValue,
                              );
                            } else {
                              sessionStorage.removeItem("user_selected_state");
                              localStorage.removeItem("user_selected_state");
                            }
                            sessionStorage.removeItem("user_selected_city");
                            localStorage.removeItem("user_selected_city");
                          }
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            placeholder="Select State"
                            autoComplete="off"
                            slotProps={{
                              ...params.slotProps,
                              input: {
                                ...params.slotProps?.input,
                                startAdornment: (
                                  <>
                                    <InputAdornment position="start">
                                      <LocationOnIcon
                                        sx={{
                                          color: COLORS.PRIMARY,
                                          fontSize: { xs: 17, sm: 19 },
                                        }}
                                      />
                                    </InputAdornment>
                                    {params.slotProps?.input?.startAdornment}
                                  </>
                                ),
                              },
                            }}
                            sx={filterInputSx}
                          />
                        )}
                      />
                    </FormControl>
                  </Grid>

                  {/* City Autocomplete / Dropdown */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography sx={fieldLabelSx}>CITY</Typography>
                    <FormControl fullWidth>
                      <Autocomplete
                        size="small"
                        openOnFocus
                        forcePopupIcon
                        options={cityOptions}
                        value={selectedCity}
                        onChange={(_, newValue) => {
                          setSelectedCity(newValue);
                          if (searchError) setSearchError("");
                          if (typeof window !== "undefined") {
                            if (newValue && newValue !== "All") {
                              sessionStorage.setItem(
                                "user_selected_city",
                                newValue,
                              );
                              localStorage.setItem(
                                "user_selected_city",
                                newValue,
                              );
                            } else {
                              sessionStorage.removeItem("user_selected_city");
                              localStorage.removeItem("user_selected_city");
                            }
                          }
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            placeholder="Select City"
                            autoComplete="off"
                            slotProps={{
                              ...params.slotProps,
                              input: {
                                ...params.slotProps?.input,
                                startAdornment: (
                                  <>
                                    <InputAdornment position="start">
                                      <LocationOnIcon
                                        sx={{
                                          color: COLORS.PRIMARY,
                                          fontSize: { xs: 17, sm: 19 },
                                        }}
                                      />
                                    </InputAdornment>
                                    {params.slotProps?.input?.startAdornment}
                                  </>
                                ),
                              },
                            }}
                            sx={filterInputSx}
                          />
                        )}
                      />
                    </FormControl>
                  </Grid>
                </Grid>
              ) : (
                <Grid container spacing={{ xs: 1.5, sm: 2 }}>
                  {/* Online Search Input */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography sx={fieldLabelSx}>SEARCH POOJA</Typography>
                    <FormControl fullWidth>
                      <TextField
                        size="small"
                        placeholder="Search online poojas..."
                        value={onlineSearch}
                        onChange={(e) => {
                          setOnlineSearch(e.target.value);
                          if (searchError) setSearchError("");
                        }}
                        slotProps={{
                          input: {
                            startAdornment: (
                              <InputAdornment position="start">
                                <SearchIcon
                                  sx={{
                                    color: COLORS.PRIMARY,
                                    fontSize: { xs: 17, sm: 19 },
                                  }}
                                />
                              </InputAdornment>
                            ),
                          },
                        }}
                        sx={filterInputSx}
                      />
                    </FormControl>
                  </Grid>

                  {/* Online Category Autocomplete */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography sx={fieldLabelSx}>CATEGORY</Typography>
                    <FormControl fullWidth>
                      <Autocomplete
                        size="small"
                        openOnFocus
                        forcePopupIcon
                        options={categoryOptions}
                        getOptionLabel={(opt) => opt.name}
                        isOptionEqualToValue={(a, b) => a.id === b.id}
                        value={selectedCategory}
                        onChange={(_, newValue) => {
                          setSelectedCategory(newValue);
                          if (searchError) setSearchError("");
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            placeholder="Select Category"
                            autoComplete="off"
                            slotProps={{
                              ...params.slotProps,
                              input: {
                                ...params.slotProps?.input,
                                startAdornment: (
                                  <>
                                    <InputAdornment position="start">
                                      <CategoryOutlinedIcon
                                        sx={{
                                          color: COLORS.PRIMARY,
                                          fontSize: { xs: 17, sm: 19 },
                                        }}
                                      />
                                    </InputAdornment>
                                    {params.slotProps?.input?.startAdornment}
                                  </>
                                ),
                              },
                            }}
                            sx={filterInputSx}
                          />
                        )}
                      />
                    </FormControl>
                  </Grid>
                </Grid>
              )}

              {searchError && (
                <Typography
                  sx={{
                    color: "#d32f2f",
                    fontSize: "12.5px",
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 600,
                    mt: -1,
                  }}
                >
                  {searchError}
                </Typography>
              )}

              {/* Search Button */}
              <Button
                type="submit"
                variant="contained"
                endIcon={
                  <ArrowForwardIcon sx={{ fontSize: "18px !important" }} />
                }
                sx={{
                  mt: { xs: 0.25, sm: 0.5 },
                  minHeight: { xs: "42px", sm: "44px" },
                  py: 1,
                  borderRadius: "12px",
                  background:
                    "linear-gradient(135deg, #FF6200 0%, #E65800 100%)",
                  color: "#FFFFFF",
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  fontSize: { xs: "14px", sm: "15px" },
                  letterSpacing: "0.3px",
                  textTransform: "none",
                  boxShadow: "0 6px 20px rgba(255, 98, 0, 0.28)",
                  transition: "all 0.25s ease",
                  "&:hover": {
                    background:
                      "linear-gradient(135deg, #E65800 0%, #D04F00 100%)",
                    boxShadow: "0 10px 28px rgba(255, 98, 0, 0.4)",
                    transform: "translateY(-1px)",
                  },
                }}
              >
                {serviceMode === "online" ? "Search Online Services" : "Search Services"}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
