"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS, RASHI_OPTIONS } from "@/utils/enums";
import {
  addCustomerAddressAPI,
  deleteCustomerAddressAPI,
  updateCustomerAddressAPI,
  updateProfileAPI,
} from "@/api/userControllers";
import AddAddressModal from "@/components/widgets/AddAddressModal";
import AppBreadcrumbs from "@/components/widgets/AppBreadcrumbs";
import CustomerBackButton from "@/components/widgets/CustomerBackButton";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { useUserStore } from "@/stores/userStore";
import { convertImageToWebP } from "@/utils/imageHelper";
import {
  sanitizeAddressInput,
  sanitizeAddressLabelInput,
  sanitizeLettersOnly,
  sanitizePincodeInput,
  validateAddressPayload,
} from "@/utils/helpers";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PersonIcon from "@mui/icons-material/Person";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";

const maxDobDate = (() => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 15);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
})();

const TABS = [
  {
    id: "personal",
    label: "Personal Info",
    icon: <PersonIcon sx={{ fontSize: 20 }} />,
  },
  {
    id: "location",
    label: "Addresses",
    icon: <LocationOnIcon sx={{ fontSize: 20 }} />,
  },
];

function CustomerEditProfileContentInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(
    searchParams.get("tab") || "personal",
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const showSnackbar = useSnackbarStore((state) => state.showSnackbar);
  const { profile, fetchProfile } = useUserStore();

  // --- Form State ---
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const [dob, setDob] = useState("");
  const [birthPlace, setBirthPlace] = useState("");
  const [rashi, setRashi] = useState("");
  const [gotra, setGotra] = useState("");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string>("");
  const [isImageRemoved, setIsImageRemoved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // --- Address State ---
  const [addresses, setAddresses] = useState<any[]>([]);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    null,
  );
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState<number | null>(null);
  const [settingDefaultId, setSettingDefaultId] = useState<
    number | string | null
  >(null);
  const [addressData, setAddressData] = useState({
    venueType: "HOME",
    fullAddress: "",
    addressLabel: "Home",
    city: "",
    state: "",
    pincode: "",
    latitude: "",
    longitude: "",
    isDefault: false,
  });

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      await fetchProfile(true);
    } catch (error) {
      console.error(error);
      showSnackbar("Failed to load profile", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile) {
      setFirstName(profile.firstName || "");
      setLastName(profile.lastName || "");
      setDob(profile.dob ? profile.dob.split("T")[0] : "");
      setBirthPlace(profile.birthPlace || "");
      setRashi(profile.rashi || "");
      setGotra(profile.gotra || "");
      setPreviewImage(profile.profileImage || "");
      setIsImageRemoved(false);
      setAddresses(profile.addresses || []);
    }
  }, [profile]);

  const isPersonalDirty = useMemo(() => {
    if (!profile) return false;
    if (profileImage !== null) return true;
    if (isImageRemoved && Boolean(profile.profileImage)) return true;
    const initialDob = profile.dob ? profile.dob.split("T")[0] : "";
    return (
      firstName.trim() !== (profile.firstName || "").trim() ||
      lastName.trim() !== (profile.lastName || "").trim() ||
      dob !== initialDob ||
      birthPlace.trim() !== (profile.birthPlace || "").trim() ||
      rashi !== (profile.rashi || "") ||
      gotra.trim() !== (profile.gotra || "").trim()
    );
  }, [
    profile,
    profileImage,
    isImageRemoved,
    firstName,
    lastName,
    dob,
    birthPlace,
    rashi,
    gotra,
  ]);

  const isSavePersonalDisabled = saving || !isPersonalDirty;

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showSnackbar("Image size should be less than 5MB", "error");
        return;
      }
      const webpFile = await convertImageToWebP(file);
      setProfileImage(webpFile);
      setPreviewImage(URL.createObjectURL(webpFile));
      setIsImageRemoved(false);
    }
  };

  const handleRemoveImage = () => {
    setProfileImage(null);
    setPreviewImage("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setIsImageRemoved(Boolean(profile?.profileImage));
  };

  const handleSavePersonal = async () => {
    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("firstName", firstName);
      formData.append("lastName", lastName);
      if (dob) formData.append("dob", dob);
      formData.append("birthPlace", birthPlace);
      formData.append("rashi", rashi);
      formData.append("gotra", gotra);
      if (profileImage) {
        formData.append("profileImage", profileImage);
      }

      await updateProfileAPI(formData);
      setProfileImage(null);
      setIsImageRemoved(false);
      await fetchProfile(true);
      showSnackbar("Profile updated successfully", "success");
    } catch (error: any) {
      showSnackbar(
        error.response?.data?.message || "Failed to update profile",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const fetchCurrentLocation = () => {
    if (!navigator.geolocation) {
      showSnackbar("Geolocation is not supported by your browser", "error");
      return;
    }
    setIsFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude.toString();
        const lon = position.coords.longitude.toString();

        let newAddressData = {
          ...addressData,
          latitude: lat,
          longitude: lon,
        };

        try {
          // Reverse geocoding using OpenStreetMap Nominatim API
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
          );
          if (res.ok) {
            const data = await res.json();
            const addressObj = data.address || {};

            newAddressData = {
              ...newAddressData,
              fullAddress: data.display_name || "",
              city:
                addressObj.city ||
                addressObj.town ||
                addressObj.village ||
                addressObj.state_district ||
                "",
              state: addressObj.state || "",
              pincode: addressObj.postcode || "",
            };
          }
        } catch (err) {
          console.error("Failed to reverse geocode:", err);
        }

        setAddressData(newAddressData);
        showSnackbar("Location data fetched successfully!", "success");
        setIsFetchingLocation(false);
      },
      (error) => {
        console.error(error);
        showSnackbar(
          "Failed to fetch location. Please allow location access.",
          "error",
        );
        setIsFetchingLocation(false);
      },
    );
  };

  const handleOpenAddressModal = (address?: any) => {
    if (address) {
      setSelectedAddressId(address.id);
      setAddressData({
        venueType: address.venueType || "HOME",
        fullAddress: sanitizeAddressInput(address.fullAddress || ""),
        addressLabel: sanitizeAddressLabelInput(address.addressLabel || ""),
        city: sanitizeLettersOnly(address.city || ""),
        state: sanitizeLettersOnly(address.state || ""),
        pincode: sanitizePincodeInput(address.pincode || ""),
        latitude: address.latitude || "0",
        longitude: address.longitude || "0",
        isDefault: address.isDefault || false,
      });
    } else {
      setSelectedAddressId(null);
      setAddressData({
        venueType: "HOME",
        fullAddress: "",
        addressLabel: "",
        city: "",
        state: "",
        pincode: "",
        latitude: "0",
        longitude: "0",
        isDefault: addresses.length === 0,
      });
    }
    setAddressModalOpen(true);
  };

  const handleSaveAddress = async () => {
    try {
      const validation = validateAddressPayload(addressData);
      if (!validation.isValid) {
        showSnackbar(
          validation.firstError || "Please check address fields",
          "error",
        );
        return;
      }
      setSaving(true);
      if (selectedAddressId) {
        await updateCustomerAddressAPI(selectedAddressId, addressData);
      } else {
        await addCustomerAddressAPI(addressData);
      }
      await fetchProfile(true); // Refetch to get updated addresses
      showSnackbar(
        selectedAddressId ? "Address updated" : "Address added",
        "success",
      );
      setAddressModalOpen(false);
    } catch (error: any) {
      const errRes = error.response?.data;
      let errMsg = "Failed to save address";
      if (Array.isArray(errRes?.error) && errRes.error.length > 0) {
        errMsg = errRes.error.join(", ");
      } else if (typeof errRes?.error === "string") {
        errMsg = errRes.error;
      } else if (errRes?.message) {
        errMsg = errRes.message;
      }
      showSnackbar(errMsg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefaultAddress = async (address: any) => {
    if (!address?.id || address.isDefault || settingDefaultId !== null) return;
    setSettingDefaultId(address.id);
    try {
      const payload = {
        venueType: address.venueType || "HOME",
        fullAddress: sanitizeAddressInput(address.fullAddress || ""),
        addressLabel: sanitizeAddressLabelInput(address.addressLabel || ""),
        city: sanitizeLettersOnly(address.city || ""),
        state: sanitizeLettersOnly(address.state || ""),
        pincode: sanitizePincodeInput(
          String(address.pincode || address.zipCode || ""),
        ),
        latitude:
          address.latitude && String(address.latitude) !== "0"
            ? String(address.latitude)
            : "0",
        longitude:
          address.longitude && String(address.longitude) !== "0"
            ? String(address.longitude)
            : "0",
        isDefault: true,
      };
      await updateCustomerAddressAPI(address.id, payload);
      await fetchProfile(true);
      showSnackbar("Default address updated", "success");
    } catch (error: any) {
      const errRes = error?.response?.data;
      const errMsg =
        (Array.isArray(errRes?.error) && errRes.error[0]) ||
        errRes?.message ||
        "Failed to set default address";
      showSnackbar(errMsg, "error");
    } finally {
      setSettingDefaultId(null);
    }
  };

  const handleDeleteAddressClick = (id: number) => {
    setAddressToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteAddress = async () => {
    if (!addressToDelete) return;
    try {
      await deleteCustomerAddressAPI(addressToDelete);
      await fetchProfile(true);
      showSnackbar("Address deleted", "success");
    } catch (error: any) {
      showSnackbar(
        error.response?.data?.message || "Failed to delete address",
        "error",
      );
    } finally {
      setDeleteConfirmOpen(false);
      setAddressToDelete(null);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "60vh",
        }}
      >
        <CircularProgress sx={{ color: COLORS.PRIMARY }} />
      </Box>
    );
  }

  const fieldSx = {
    "& .MuiOutlinedInput-root": {
      fontFamily: FONTS.OUTFIT,
      borderRadius: "12px",
      bgcolor: "#FFFFFF",
      minHeight: { xs: "42px", sm: "44px" },
      fontSize: { xs: "13.5px", sm: "14px" },
      "& fieldset": { borderColor: "#CBD5E1" },
      "&:hover fieldset": { borderColor: "#FFD4BC" },
      "&.Mui-focused fieldset": { borderColor: COLORS.PRIMARY },
    },
    "& .MuiInputLabel-root": {
      fontFamily: FONTS.OUTFIT,
      fontSize: { xs: "13px", sm: "13.5px" },
      "&.Mui-focused": { color: COLORS.PRIMARY },
    },
  };

  return (
    <Box sx={{ p: { xs: 0, sm: 1, md: 3 }, pb: { xs: 4, md: 6 }, maxWidth: 1200, mx: "auto" }}>
      <Box sx={{ mb: { xs: 2.5, md: 4 } }}>
        <AppBreadcrumbs
          items={[
            { label: "Dashboard", href: "/customer/dashboard" },
            { label: "Profile", href: "/customer/profile" },
            { label: "Edit Profile" },
          ]}
        />
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            flexWrap: "wrap",
            gap: 1.5,
          }}
        >
          <Box>
            <Typography
              variant="h4"
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                color: "#0f172a",
                fontSize: { xs: "22px", sm: "26px", md: "30px" },
              }}
            >
              Edit Profile
            </Typography>
            <Typography
              sx={{
                color: "#64748b",
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "13px", sm: "14px" },
              }}
            >
              Update your personal information and addresses
            </Typography>
          </Box>
          <CustomerBackButton label="Back to Profile" href="/customer/profile" />
        </Box>
      </Box>

      <Grid container spacing={{ xs: 2.5, md: 4 }}>
        {/* Left Sidebar Tabs (Horizontal segmented tabs on mobile, vertical sidebar on desktop) */}
        <Grid size={{ xs: 12, md: 3 }}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: "14px",
              border: "1px solid #e2e8f0",
              overflow: "hidden",
              display: "flex",
              flexDirection: { xs: "row", md: "column" },
            }}
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <Box
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  sx={{
                    flex: { xs: 1, md: "initial" },
                    display: "flex",
                    alignItems: "center",
                    justifyContent: { xs: "center", md: "flex-start" },
                    gap: { xs: 1, md: 2 },
                    p: { xs: 1.5, sm: 2, md: 2.5 },
                    cursor: "pointer",
                    borderBottom: {
                      xs: isActive ? "3px solid #FF6200" : "1px solid transparent",
                      md: "1px solid #e2e8f0",
                    },
                    borderLeft: {
                      xs: "none",
                      md: isActive ? "4px solid #FF6200" : "4px solid transparent",
                    },
                    bgcolor: isActive ? "#FFF0E6" : "white",
                    color: isActive ? COLORS.PRIMARY : "#475569",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      bgcolor: isActive ? "#FFF0E6" : "#f8fafc",
                    },
                  }}
                >
                  {tab.icon}
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: isActive ? 700 : 500,
                      fontSize: { xs: "13.5px", sm: "14.5px" },
                      whiteSpace: "nowrap",
                    }}
                  >
                    {tab.label}
                  </Typography>
                </Box>
              );
            })}
          </Paper>
        </Grid>

        {/* Right Content Area */}
        <Grid size={{ xs: 12, md: 9 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3, md: 4 },
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
            }}
          >
            {/* PERSONAL INFO TAB */}
            {activeTab === "personal" && (
              <Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 700,
                    mb: 4,
                  }}
                >
                  Personal Information
                </Typography>

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: { xs: 2, sm: 3 },
                    mb: { xs: 4, sm: 5 },
                  }}
                >
                  <Box sx={{ position: "relative" }}>
                    <Avatar
                      src={previewImage || undefined}
                      sx={{
                        width: 100,
                        height: 100,
                        bgcolor: "#f1f5f9",
                        color: "#94a3b8",
                      }}
                    >
                      <PersonIcon sx={{ fontSize: 50 }} />
                    </Avatar>
                    <IconButton
                      component="label"
                      sx={{
                        position: "absolute",
                        bottom: -5,
                        right: -5,
                        bgcolor: COLORS.PRIMARY,
                        color: "white",
                        "&:hover": { bgcolor: "#ea580c" },
                        width: 36,
                        height: 36,
                        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                      }}
                    >
                      <PhotoCameraIcon sx={{ fontSize: 18 }} />
                      <input
                        ref={fileInputRef}
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={handleImageChange}
                      />
                    </IconButton>
                  </Box>
                  <Box>
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 600,
                        color: "#1e293b",
                        mb: 0.5,
                      }}
                    >
                      Profile Photo
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "0.875rem",
                        color: "#64748b",
                      }}
                    >
                      JPG, PNG or GIF. Max size 2MB.
                    </Typography>
                    {previewImage && (
                      <Button
                        type="button"
                        size="small"
                        variant="outlined"
                        onClick={handleRemoveImage}
                        disabled={saving}
                        startIcon={
                          <DeleteIcon sx={{ fontSize: "15px !important" }} />
                        }
                        sx={{
                          mt: 1,
                          color: "#dc2626",
                          borderColor: "#fecaca",
                          bgcolor: "#fef2f2",
                          fontFamily: FONTS.OUTFIT,
                          fontWeight: 600,
                          fontSize: "12px",
                          textTransform: "none",
                          borderRadius: "8px",
                          px: 1.5,
                          py: 0.4,
                          "&:hover": {
                            bgcolor: "#fee2e2",
                            borderColor: "#ef4444",
                          },
                        }}
                      >
                        Remove Image
                      </Button>
                    )}
                  </Box>
                </Box>

                <Grid container spacing={{ xs: 2, sm: 2.5 }}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="First Name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Last Name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      label="Date of Birth"
                      slotProps={{
                        inputLabel: { shrink: true },
                        htmlInput: { max: maxDobDate },
                      }}
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Birth Place"
                      value={birthPlace}
                      onChange={(e) => setBirthPlace(e.target.value)}
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Rashi"
                      value={rashi}
                      onChange={(e) => setRashi(e.target.value)}
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Gotra"
                      value={gotra}
                      onChange={(e) => setGotra(e.target.value)}
                      sx={fieldSx}
                    />
                  </Grid>
                </Grid>

                <Box
                  sx={{
                    mt: { xs: 3, sm: 4 },
                    display: "flex",
                    flexDirection: { xs: "column-reverse", sm: "row" },
                    justifyContent: "flex-end",
                    gap: 1.5,
                  }}
                >
                  <Box
                    component="button"
                    type="button"
                    onClick={() => router.push("/customer/profile")}
                    disabled={saving}
                    sx={{
                      bgcolor: "white",
                      color: "#64748b",
                      px: 3.5,
                      py: { xs: 1.25, sm: 1.4 },
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      cursor: saving ? "not-allowed" : "pointer",
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 600,
                      fontSize: "0.92rem",
                      transition: "all 0.2s",
                      "&:hover": {
                        bgcolor: "#f8fafc",
                        color: "#1e293b",
                        borderColor: "#94a3b8",
                      },
                    }}
                  >
                    Cancel
                  </Box>
                  <Box
                    component="button"
                    onClick={handleSavePersonal}
                    disabled={isSavePersonalDisabled}
                    sx={{
                      bgcolor: isSavePersonalDisabled
                        ? "#cbd5e1 !important"
                        : "#FF6200 !important",
                      color: isSavePersonalDisabled
                        ? "#64748b !important"
                        : "white !important",
                      px: 4,
                      py: { xs: 1.25, sm: 1.4 },
                      borderRadius: "10px",
                      border: "none",
                      cursor: isSavePersonalDisabled
                        ? "not-allowed"
                        : "pointer",
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: "0.92rem",
                      transition: "background-color 0.2s",
                      opacity: isSavePersonalDisabled ? 0.7 : 1,
                      "&:hover": {
                        bgcolor: isSavePersonalDisabled
                          ? "#cbd5e1 !important"
                          : "#ea580c !important",
                      },
                    }}
                  >
                    {saving ? (
                      <CircularProgress size={22} color="inherit" />
                    ) : (
                      "Update Changes"
                    )}
                  </Box>
                </Box>
              </Box>
            )}

            {activeTab === "location" && (
              <Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1.5,
                    mb: { xs: 2.5, sm: 3.5 },
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: { xs: "17px", sm: "20px" },
                    }}
                  >
                    My Addresses
                  </Typography>
                  <Box
                    component="button"
                    onClick={() => handleOpenAddressModal()}
                    sx={{
                      bgcolor: "#FF6200 !important",
                      color: "white !important",
                      border: "none",
                      cursor: "pointer",
                      px: { xs: 2, sm: 3 },
                      py: { xs: 0.85, sm: 1 },
                      fontSize: { xs: "13px", sm: "14px" },
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 600,
                      borderRadius: "10px",
                      whiteSpace: "nowrap",
                      transition: "background-color 0.2s",
                      "&:hover": { bgcolor: "#ea580c !important" },
                    }}
                  >
                    Add Address
                  </Box>
                </Box>

                <Grid container spacing={{ xs: 2, sm: 2.5 }}>
                  {addresses.length === 0 ? (
                    <Grid size={{ xs: 12 }}>
                      <Box
                        sx={{
                          textAlign: "center",
                          py: 8,
                          bgcolor: "#f8fafc",
                          borderRadius: "12px",
                          border: "1px dashed #cbd5e1",
                        }}
                      >
                        <LocationOnIcon
                          sx={{ fontSize: 48, color: "#94a3b8", mb: 2 }}
                        />
                        <Typography
                          sx={{
                            fontFamily: FONTS.OUTFIT,
                            color: "#64748b",
                          }}
                        >
                          No addresses found. Add one to get started.
                        </Typography>
                      </Box>
                    </Grid>
                  ) : (
                    addresses.map((address: any) => (
                      <Grid size={{ xs: 12 }} key={address.id}>
                        <Card
                          elevation={0}
                          onClick={() =>
                            !address.isDefault &&
                            handleSetDefaultAddress(address)
                          }
                          sx={{
                            border: "1.5px solid",
                            borderColor: address.isDefault
                              ? COLORS.PRIMARY
                              : "#e2e8f0",
                            bgcolor: address.isDefault ? "#FFFDF9" : "#FFFFFF",
                            borderRadius: "12px",
                            position: "relative",
                            overflow: "visible",
                            cursor: address.isDefault ? "default" : "pointer",
                            transition: "all 0.2s ease",
                            "&:hover": {
                              borderColor: address.isDefault
                                ? COLORS.PRIMARY
                                : "#FFD4BC",
                            },
                          }}
                        >
                          <CardContent
                            sx={{
                              p: { xs: 2, sm: 2.75 },
                              display: "flex",
                              flexDirection: { xs: "column", sm: "row" },
                              justifyContent: "space-between",
                              alignItems: { xs: "flex-start", sm: "center" },
                              gap: { xs: 1.75, sm: 2.5 },
                            }}
                          >
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                component="div"
                                sx={{
                                  fontFamily: FONTS.OUTFIT,
                                  fontWeight: 700,
                                  color: "#1e293b",
                                  mb: 1,
                                  fontSize: "1.1rem",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1.5,
                                }}
                              >
                                {address.addressLabel || "Home"}
                                {address.isDefault && (
                                  <Chip
                                    label="Default"
                                    size="small"
                                    sx={{
                                      bgcolor: "#e6f4ea",
                                      color: "#1e8e3e",
                                      fontWeight: 700,
                                      fontFamily: FONTS.OUTFIT,
                                      height: "22px",
                                      fontSize: "0.75rem",
                                    }}
                                  />
                                )}
                              </Typography>
                              <Typography
                                sx={{
                                  fontFamily: FONTS.OUTFIT,
                                  color: "#475569",
                                  mb: 1,
                                }}
                              >
                                {address.fullAddress}
                              </Typography>
                              <Box
                                sx={{
                                  display: "flex",
                                  gap: 2,
                                  flexWrap: "wrap",
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontFamily: FONTS.OUTFIT,
                                    color: "#64748b",
                                    fontSize: "0.875rem",
                                  }}
                                >
                                  City:{" "}
                                  <span
                                    style={{
                                      color: "#1e293b",
                                      fontWeight: 500,
                                    }}
                                  >
                                    {address.city}
                                  </span>
                                </Typography>
                                {address.state && (
                                  <Typography
                                    sx={{
                                      fontFamily: FONTS.OUTFIT,
                                      color: "#64748b",
                                      fontSize: "0.875rem",
                                    }}
                                  >
                                    State:{" "}
                                    <span
                                      style={{
                                        color: "#1e293b",
                                        fontWeight: 500,
                                      }}
                                    >
                                      {address.state}
                                    </span>
                                  </Typography>
                                )}
                                <Typography
                                  sx={{
                                    fontFamily: FONTS.OUTFIT,
                                    color: "#64748b",
                                    fontSize: "0.875rem",
                                  }}
                                >
                                  Pincode:{" "}
                                  <span
                                    style={{
                                      color: "#1e293b",
                                      fontWeight: 500,
                                    }}
                                  >
                                    {address.pincode}
                                  </span>
                                </Typography>
                              </Box>
                            </Box>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                flexWrap: "nowrap",
                                flexShrink: 0,
                                gap: 1,
                                width: { xs: "100%", sm: "auto" },
                                justifyContent: {
                                  xs: "flex-end",
                                  sm: "flex-end",
                                },
                              }}
                            >
                              {!address.isDefault && (
                                <Button
                                  type="button"
                                  size="small"
                                  variant="outlined"
                                  disabled={settingDefaultId !== null}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSetDefaultAddress(address);
                                  }}
                                  sx={{
                                    borderColor: "#FFD4BC",
                                    color: COLORS.PRIMARY,
                                    bgcolor: "#FFF8F2",
                                    fontFamily: FONTS.OUTFIT,
                                    fontWeight: 700,
                                    fontSize: "12px",
                                    textTransform: "none",
                                    borderRadius: "8px",
                                    px: 1.5,
                                    py: 0.55,
                                    whiteSpace: "nowrap",
                                    "&:hover": {
                                      bgcolor: "#FFEFE2",
                                      borderColor: COLORS.PRIMARY,
                                    },
                                  }}
                                >
                                  {settingDefaultId === address.id ? (
                                    <CircularProgress
                                      size={14}
                                      sx={{ color: COLORS.PRIMARY }}
                                    />
                                  ) : (
                                    "Set as Default"
                                  )}
                                </Button>
                              )}
                              <IconButton
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenAddressModal(address);
                                }}
                                sx={{
                                  color: "#3b82f6",
                                  bgcolor: "#eff6ff",
                                  "&:hover": { bgcolor: "#dbeafe" },
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                              <IconButton
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteAddressClick(address.id);
                                }}
                                sx={{
                                  color: "#ef4444",
                                  bgcolor: "#fef2f2",
                                  "&:hover": { bgcolor: "#fee2e2" },
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))
                  )}
                </Grid>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* REUSABLE ADDRESS MODAL */}
      <AddAddressModal
        open={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        initialData={addresses.find((a) => a.id === selectedAddressId) || null}
        onSuccess={() => fetchProfile(true)}
      />

      {/* DELETE CONFIRMATION MODAL */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: "16px" } } }}
      >
        <DialogTitle
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            pb: 1,
            color: "#ef4444",
          }}
        >
          Delete Address
        </DialogTitle>
        <DialogContent dividers>
          <Typography sx={{ fontFamily: FONTS.OUTFIT, color: "#475569" }}>
            Are you sure you want to delete this address? This action cannot be
            undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 2 }}>
          <Button
            onClick={() => setDeleteConfirmOpen(false)}
            sx={{
              color: "#64748b",
              fontFamily: FONTS.OUTFIT,
              fontWeight: 600,
            }}
          >
            Cancel
          </Button>
          <Box
            component="button"
            onClick={confirmDeleteAddress}
            sx={{
              bgcolor: "#ef4444 !important",
              color: "white !important",
              fontFamily: FONTS.OUTFIT,
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
              px: 2.5,
              py: 1,
              borderRadius: "6px",
              transition: "background-color 0.2s",
              "&:hover": { bgcolor: "#dc2626 !important" },
            }}
          >
            Delete
          </Box>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default function CustomerEditProfileContent() {
  return (
    <Suspense
      fallback={<Box sx={{ p: 4, textAlign: "center" }}>Loading...</Box>}
    >
      <CustomerEditProfileContentInner />
    </Suspense>
  );
}
