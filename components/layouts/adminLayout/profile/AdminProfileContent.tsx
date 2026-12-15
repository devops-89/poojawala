"use client";

import { getMeAPI } from "@/api/authControllers";
import { updateProfileAPI } from "@/api/userControllers";
import AdminDetailsHeader from "@/components/layouts/adminLayout/common/AdminDetailsHeader";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { useUserStore } from "@/stores/userStore";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import { convertImageToWebP } from "@/utils/imageHelper";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import moment from "moment";
import React, { useEffect, useRef, useState } from "react";

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "16px", sm: "14px" },
    borderRadius: "12px",
    bgcolor: "#FFFFFF",
    "& .MuiInputBase-input": {
      fontSize: { xs: "16px", sm: "14px" },
    },
    "& fieldset": { borderColor: "#E2E8F0" },
    "&:hover fieldset": { borderColor: COLORS.PRIMARY },
    "&.Mui-focused fieldset": { borderColor: COLORS.PRIMARY },
  },
  "& .MuiInputLabel-root": {
    fontFamily: FONTS.OUTFIT,
    fontSize: "13.5px",
  },
};

export default function AdminProfileContent() {
  const showSnackbar = useSnackbarStore((state) => state.showSnackbar);
  const { profile, setProfile } = useUserStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [userMeta, setUserMeta] = useState<{
    role: string;
    status: string;
    phone: string;
  }>({
    role: "ADMIN",
    status: "ACTIVE",
    phone: "",
  });

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    username: "",
    dob: "",
    birthPlace: "",
    rashi: "",
    gotra: "",
  });

  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const populateFromUser = (u: any) => {
    if (!u || typeof u !== "object") return;
    setForm({
      firstName: u.firstName || "",
      lastName: u.lastName || "",
      email: u.email || "",
      username: u.username || "",
      dob: u.dob ? String(u.dob).slice(0, 10) : "",
      birthPlace: u.birthPlace || "",
      rashi: u.rashi || "",
      gotra: u.gotra || "",
    });
    setUserMeta({
      role: String(u.role || "ADMIN").toUpperCase(),
      status: String(u.status || "ACTIVE").toUpperCase(),
      phone: u.phone ? `${u.countryCode ? `+${u.countryCode} ` : ""}${u.phone}` : "",
    });
    setAvatarPreview(u.profileImage || u.avatar || "");
    setAvatarFile(null);
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await getMeAPI();
      const userObj = res?.data?.user || res?.user || res?.data || res;
      if (userObj && typeof userObj === "object") {
        populateFromUser(userObj);
        setProfile(userObj);
        if (typeof window !== "undefined") {
          sessionStorage.setItem("user", JSON.stringify(userObj));
        }
      }
    } catch (err: any) {
      showSnackbar(
        err?.response?.data?.message || "Failed to load admin profile",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile && typeof profile === "object") {
      populateFromUser(profile);
      setLoading(false);
    } else {
      fetchProfile();
    }
  }, [profile]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    if (!isEditing) setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim()) {
      showSnackbar("First Name is required", "warning");
      return;
    }
    if (!form.email.trim() || !form.email.includes("@")) {
      showSnackbar("Valid Email is required", "warning");
      return;
    }

    try {
      setSaving(true);
      const fd = new FormData();
      fd.append("firstName", form.firstName.trim());
      fd.append("lastName", form.lastName.trim());
      fd.append("email", form.email.trim());
      if (form.username.trim()) fd.append("username", form.username.trim());
      if (form.dob.trim()) fd.append("dob", form.dob.trim());
      if (form.birthPlace.trim()) fd.append("birthPlace", form.birthPlace.trim());
      if (form.rashi.trim()) fd.append("rashi", form.rashi.trim());
      if (form.gotra.trim()) fd.append("gotra", form.gotra.trim());
      if (avatarFile) {
        const webpFile = await convertImageToWebP(avatarFile);
        fd.append("profileImage", webpFile);
      }

      const res = await updateProfileAPI(fd);
      const updatedUser =
        res?.data?.data || res?.data?.user || res?.data || res?.user;
      if (res?.success || res?.statusCode === 200 || updatedUser) {
        if (updatedUser && typeof updatedUser === "object") {
          populateFromUser(updatedUser);
          setProfile(updatedUser);
          if (typeof window !== "undefined") {
            sessionStorage.setItem("user", JSON.stringify(updatedUser));
          }
        } else {
          await fetchProfile();
        }
        setIsEditing(false);
        showSnackbar("Admin profile updated successfully", "success");
      } else {
        showSnackbar(res?.message || "Failed to update profile", "error");
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Error updating profile";
      showSnackbar(Array.isArray(msg) ? msg[0] : msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const initials =
    `${form.firstName?.[0] || ""}${form.lastName?.[0] || ""}`.toUpperCase() ||
    "AD";

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
        <CircularProgress sx={{ color: COLORS.PRIMARY }} />
      </Box>
    );
  }

  const infoItems = [
    { label: "First Name", value: form.firstName || "-" },
    { label: "Last Name", value: form.lastName || "-" },
    { label: "Email Address", value: form.email || "-" },
    { label: "Username", value: form.username ? `@${form.username}` : "-" },
    {
      label: "Date of Birth",
      value: form.dob ? moment(form.dob, "YYYY-MM-DD").format("DD MMM YYYY") : "-",
    },
    { label: "Birth Place", value: form.birthPlace || "-" },
    { label: "Rashi", value: form.rashi || "-" },
    { label: "Gotra", value: form.gotra || "-" },
  ];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: 2, sm: 2.5, md: 3 },
        pb: { xs: 4, sm: 6 },
      }}
    >
      <AdminDetailsHeader
        title="Admin Profile"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin/dashboard" },
          { label: "Profile" },
        ]}
        backHref="/admin/dashboard"
        backLabel="Back"
      >
        <Chip
          label={userMeta.role}
          size="small"
          sx={{
            bgcolor: "#FFF0E6",
            color: COLORS.PRIMARY,
            fontFamily: FONTS.OUTFIT,
            fontWeight: 700,
            fontSize: "11px",
            height: 22,
          }}
        />
      </AdminDetailsHeader>

      <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
        {/* Left Summary Card */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: { xs: "14px", sm: "16px" },
              border: "1px solid #EFE6D5",
              bgcolor: "#FFFFFF",
              overflow: "hidden",
              textAlign: "center",
              height: "100%",
            }}
          >
            <Box
              sx={{
                height: { xs: 76, sm: 88 },
                background: "linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)",
                borderBottom: "1px solid #FDE6D0",
              }}
            />
            <Box sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2.5, sm: 3 }, mt: -6 }}>
              <Box sx={{ position: "relative", display: "inline-block", mb: 1.5 }}>
                <Avatar
                  src={avatarPreview || undefined}
                  sx={{
                    width: { xs: 88, sm: 96 },
                    height: { xs: 88, sm: 96 },
                    bgcolor: COLORS.PRIMARY,
                    color: "#FFFFFF",
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 800,
                    fontSize: "28px",
                    border: "4px solid #FFFFFF",
                    boxShadow: "0 6px 20px rgba(255, 98, 0, 0.18)",
                  }}
                >
                  {initials}
                </Avatar>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleImageSelect}
                />
                <IconButton
                  size="small"
                  aria-label="Upload profile photo"
                  onClick={() => fileInputRef.current?.click()}
                  sx={{
                    position: "absolute",
                    bottom: 2,
                    right: 2,
                    bgcolor: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                    color: COLORS.PRIMARY,
                    "&:hover": { bgcolor: "#FFF7ED" },
                  }}
                >
                  <CameraAltIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>

              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  fontSize: { xs: "17px", sm: "19px" },
                  color: "#0F172A",
                }}
              >
                {`${form.firstName} ${form.lastName}`.trim() || "Admin User"}
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "13px",
                  color: "#64748B",
                  mb: 1.5,
                  wordBreak: "break-all",
                }}
              >
                {form.email}
              </Typography>

              <Box sx={{ display: "flex", justifyContent: "center", gap: 1, flexWrap: "wrap" }}>
                <Chip
                  label={userMeta.role}
                  size="small"
                  sx={{
                    bgcolor: "#FFF0E6",
                    color: COLORS.PRIMARY,
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 700,
                    fontSize: "11px",
                  }}
                />
                <Chip
                  label={userMeta.status}
                  size="small"
                  sx={{
                    bgcolor: "#DCFCE7",
                    color: "#15803D",
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 700,
                    fontSize: "11px",
                  }}
                />
              </Box>

              {userMeta.phone && (
                <Typography
                  sx={{
                    mt: 2,
                    pt: 2,
                    borderTop: "1px solid #F1F5F9",
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "13px",
                    color: "#475569",
                    fontWeight: 600,
                  }}
                >
                  {userMeta.phone}
                </Typography>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Right Details / Edit Form */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper
            component={isEditing ? "form" : "div"}
            onSubmit={isEditing ? handleSave : undefined}
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: { xs: "14px", sm: "16px" },
              border: "1px solid #EFE6D5",
              bgcolor: "#FFFFFF",
              height: "100%",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.5,
                pb: 2,
                mb: 2.5,
                borderBottom: "1px solid #F1F5F9",
              }}
            >
              <Box>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 800,
                    fontSize: { xs: "16px", sm: "17px" },
                    color: "#0F172A",
                  }}
                >
                  Account Information
                </Typography>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "12.5px",
                    color: "#64748B",
                  }}
                >
                  {isEditing
                    ? "Update your personal and spiritual profile details"
                    : "Your verified administrator account details"}
                </Typography>
              </Box>

              {!isEditing && (
                <IconButton
                  aria-label="Edit Profile"
                  onClick={() => setIsEditing(true)}
                  sx={{
                    bgcolor: "#FFF7ED",
                    color: COLORS.PRIMARY,
                    border: "1px solid #FED7AA",
                    borderRadius: "10px",
                    width: 38,
                    height: 38,
                    flexShrink: 0,
                    "&:hover": {
                      bgcolor: COLORS.PRIMARY,
                      color: "#FFFFFF",
                      borderColor: COLORS.PRIMARY,
                    },
                  }}
                >
                  <EditIcon sx={{ fontSize: 18 }} />
                </IconButton>
              )}
            </Box>

            {!isEditing ? (
              <Grid container spacing={{ xs: 1.5, sm: 2 }}>
                {infoItems.map((item) => (
                  <Grid key={item.label} size={{ xs: 12, sm: 6 }}>
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: "12px",
                        bgcolor: "#FAF8F5",
                        border: "1px solid #F2ECE4",
                      }}
                    >
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: "11px",
                          fontWeight: 700,
                          color: "#8C7A6B",
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                          mb: 0.35,
                        }}
                      >
                        {item.label}
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: "14px",
                          fontWeight: 600,
                          color: "#0F172A",
                          wordBreak: "break-word",
                        }}
                      >
                        {item.value}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <>
                <Grid container spacing={{ xs: 1.75, sm: 2.2 }}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      required
                      label="First Name"
                      value={form.firstName}
                      disabled={saving}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, firstName: e.target.value }))
                      }
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Last Name"
                      value={form.lastName}
                      disabled={saving}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, lastName: e.target.value }))
                      }
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      required
                      type="email"
                      label="Email Address"
                      value={form.email}
                      disabled={saving}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Username"
                      value={form.username}
                      disabled={saving}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, username: e.target.value }))
                      }
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <LocalizationProvider dateAdapter={AdapterMoment}>
                      <DatePicker
                        label="Date of Birth"
                        format="DD-MM-YYYY"
                        disableFuture
                        disabled={saving}
                        value={form.dob ? moment(form.dob, "YYYY-MM-DD") : null}
                        onChange={(newVal) =>
                          setForm((prev) => ({
                            ...prev,
                            dob:
                              newVal && moment(newVal).isValid()
                                ? moment(newVal).format("YYYY-MM-DD")
                                : "",
                          }))
                        }
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            size: "small",
                            sx: fieldSx,
                          },
                        }}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Birth Place"
                      value={form.birthPlace}
                      disabled={saving}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, birthPlace: e.target.value }))
                      }
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Rashi"
                      value={form.rashi}
                      disabled={saving}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, rashi: e.target.value }))
                      }
                      sx={fieldSx}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Gotra"
                      value={form.gotra}
                      disabled={saving}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, gotra: e.target.value }))
                      }
                      sx={fieldSx}
                    />
                  </Grid>
                </Grid>

                <Box
                  sx={{
                    mt: 3,
                    display: "flex",
                    flexDirection: { xs: "column-reverse", sm: "row" },
                    justifyContent: "flex-end",
                    gap: 1.5,
                  }}
                >
                  <Button
                    variant="outlined"
                    disabled={saving}
                    onClick={() => {
                      setIsEditing(false);
                      fetchProfile();
                    }}
                    sx={{
                      textTransform: "none",
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 600,
                      borderRadius: "10px",
                      borderColor: "#CBD5E1",
                      color: "#475569",
                      width: { xs: "100%", sm: "auto" },
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving}
                    startIcon={
                      saving ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <SaveIcon sx={{ fontSize: 18 }} />
                      )
                    }
                    sx={{
                      bgcolor: COLORS.PRIMARY,
                      textTransform: "none",
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      borderRadius: "10px",
                      px: 3,
                      width: { xs: "100%", sm: "auto" },
                      boxShadow: "none",
                      "&:hover": { bgcolor: COLORS.PRIMARY_DARK, boxShadow: "none" },
                    }}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </Box>
              </>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
