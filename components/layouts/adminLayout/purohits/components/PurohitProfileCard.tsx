"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import AdminStatusSelect from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import DownloadIcon from "@mui/icons-material/Download";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import StarIcon from "@mui/icons-material/Star";
import {
  Avatar,
  Box,
  Chip,
  Divider,
  Grid,
  IconButton,
  Paper,
  Typography,
} from "@mui/material";
import React from "react";

export interface PurohitProfileCardProps {
  purohit: any;
  profile: any;
  statusLabel: string;
  statusColor: { bg: string; text: string };
  onPreviewDoc: (url: string) => void;
  onStatusChange?: (newStatus: string) => void;
}

export default function PurohitProfileCard({
  purohit,
  profile,
  statusLabel,
  statusColor,
  onPreviewDoc,
  onStatusChange,
}: PurohitProfileCardProps) {
  const isAstrologer =
    purohit?.role === "ASTROLOGER" || Boolean(purohit?.astrologerProfile);

  const fullName =
    `${purohit.firstName || ""} ${purohit.lastName || ""}`.trim() ||
    purohit.username ||
    (isAstrologer ? "Astrologer" : "Purohit");
  const initials =
    `${purohit.firstName?.[0] || ""}${purohit.lastName?.[0] || ""}`.toUpperCase() ||
    (isAstrologer ? "A" : "P");

  // Parse JSON-stringified arrays, comma-separated strings or native arrays
  const parseList = (data: any): string[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data.map(String).map((s) => s.trim()).filter(Boolean);
    if (typeof data === "string") {
      const trimmed = data.trim();
      if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            return parsed.map(String).map((s) => s.trim()).filter(Boolean);
          }
        } catch {
          // ignore error and fallback below
        }
      }
      return trimmed
        .replace(/^\[|\]$/g, "")
        .split(",")
        .map((s) => s.replace(/^["']|["']$/g, "").trim())
        .filter(Boolean);
    }
    return [];
  };

  const formatQualification = (q: any): string => {
    if (!q) return "N/A";
    if (Array.isArray(q)) {
      return q.map(String).map((s) => s.trim()).filter(Boolean).join(", ") || "N/A";
    }
    if (typeof q === "string") {
      const trimmed = q.trim();
      if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            return parsed.map(String).map((s) => s.trim()).filter(Boolean).join(", ") || "N/A";
          }
        } catch {
          // fallback
        }
      }
      return trimmed || "N/A";
    }
    return String(q);
  };

  const specializationsList = parseList(profile.specializations);
  const languagesList = parseList(profile.languages);
  const serviceAreas = Array.isArray(purohit.serviceAreas)
    ? purohit.serviceAreas
    : [];

  // Location display
  const primaryArea = serviceAreas.find((a: any) => a.isDefault);
  const locationParts = [profile.city, profile.state].filter(Boolean);
  const formattedCityState = locationParts.join(", ");
  const displayCity =
    (isAstrologer ? formattedCityState : null) ||
    primaryArea?.city ||
    formattedCityState ||
    profile.city ||
    purohit.birthPlace ||
    "No City specified";

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 3, md: 3.5 },
        borderRadius: { xs: "14px", sm: "16px" },
        border: "1px solid #EFEAE3",
        bgcolor: "white",
        height: "100%",
      }}
    >
      {/* Basic Profile Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          gap: { xs: 2, sm: 2.5 },
          mb: { xs: 2.5, sm: 3.5 },
        }}
      >
        <Avatar
          src={purohit.profileImage || ""}
          sx={{
            width: { xs: 64, sm: 80 },
            height: { xs: 64, sm: 80 },
            bgcolor: COLORS.PRIMARY,
            fontSize: { xs: "1.5rem", sm: "1.85rem" },
            fontWeight: 700,
            fontFamily: FONTS.OUTFIT,
            border: "3px solid #fff",
            boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
            flexShrink: 0,
          }}
        >
          {initials}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0, width: "100%" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1, flexWrap: "wrap" }}>
            {onStatusChange ? (
              <AdminStatusSelect
                value={statusLabel}
                options={
                  statusLabel === "Approved"
                    ? [
                        { value: "Approved", label: "Approved" },
                        { value: "Rejected", label: "Rejected" },
                      ]
                    : statusLabel === "Rejected"
                    ? [
                        { value: "Rejected", label: "Rejected" },
                        { value: "Approved", label: "Approved" },
                      ]
                    : [
                        { value: "Pending Approval", label: "Pending Approval" },
                        { value: "Approved", label: "Approved" },
                        { value: "Rejected", label: "Rejected" },
                      ]
                }
                onChange={(newStatus) => {
                  if (newStatus !== statusLabel) {
                    onStatusChange(newStatus);
                  }
                }}
              />
            ) : (
              <Chip
                label={statusLabel}
                sx={{
                  bgcolor: statusColor.bg,
                  color: statusColor.text,
                  fontWeight: 700,
                  fontFamily: FONTS.OUTFIT,
                  borderRadius: "8px",
                  height: "28px",
                  fontSize: "0.75rem",
                }}
              />
            )}

            {/* Rating badge beside Approved status: Star icon and number only */}
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
                px: 1,
                height: "28px",
                bgcolor: "#fffbeb",
                borderRadius: "8px",
                border: "1px solid #fde68a",
                boxSizing: "border-box",
              }}
            >
              <StarIcon sx={{ color: "#f59e0b", fontSize: 16 }} />
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  color: "#92400e",
                  fontSize: "0.85rem",
                  lineHeight: 1,
                }}
              >
                {purohit.avgRating || profile.avgRating || "0.0"}
              </Typography>
            </Box>
          </Box>
          <Typography
            variant="h5"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#0F172A",
              fontSize: { xs: "1.2rem", sm: "1.35rem", md: "1.5rem" },
              wordBreak: "break-word",
              lineHeight: 1.3,
            }}
          >
            {fullName}
          </Typography>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              color: "#64748B",
              fontSize: { xs: "0.825rem", sm: "0.875rem" },
              mt: 0.5,
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              flexWrap: "wrap",
            }}
          >
            <LocationOnIcon sx={{ fontSize: 16, color: COLORS.PRIMARY, flexShrink: 0 }} />
            <span>{displayCity}</span>
            {profile.experienceYears
              ? ` • ${profile.experienceYears} Years Experience`
              : ""}
          </Typography>

          {/* Astrology Price directly below name & city */}
          {isAstrologer && (
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.8,
                px: 1.5,
                py: 0.5,
                mt: 1.2,
                bgcolor: "#FFF0E6",
                borderRadius: "8px",
                border: "1px solid #FFD8BF",
              }}
            >
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "#9a3412",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Astrology Price:
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  color: COLORS.PRIMARY,
                  fontSize: "1rem",
                  lineHeight: 1,
                }}
              >
                ₹
                {profile.astrologyPrice !== undefined &&
                profile.astrologyPrice !== null
                  ? profile.astrologyPrice
                  : "0.00"}
              </Typography>
            </Box>
          )}
        </Box>
      </Box>

      <Divider sx={{ mb: { xs: 2.5, sm: 3.5 }, borderColor: "#EFEAE3" }} />

      {/* Professional Details */}
      <Typography
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 700,
          color: "#0F172A",
          fontSize: { xs: "1rem", sm: "1.05rem" },
          mb: { xs: 2, sm: 2.5 },
        }}
      >
        Professional Profile
      </Typography>

      <Grid container spacing={{ xs: 2, sm: 2.5 }} sx={{ mb: { xs: 3, sm: 3.5 } }}>
        <Grid size={{ xs: 12 }}>
          <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
            Bio
          </Typography>
          <Typography sx={{ color: "#1E293B", mt: 0.5, fontSize: "0.875rem", lineHeight: 1.6, fontFamily: FONTS.OUTFIT, wordBreak: "break-word" }}>
            {profile.bio || "No bio provided."}
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, sm: isAstrologer ? 12 : 6 }}>
          <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
            Qualification
          </Typography>
          <Typography sx={{ color: "#1E293B", mt: 0.5, fontWeight: 600, fontSize: "0.875rem", fontFamily: FONTS.OUTFIT, wordBreak: "break-word" }}>
            {formatQualification(profile.qualification)}
          </Typography>
        </Grid>

        {!isAstrologer && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
              Average Rating
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
              <StarIcon sx={{ color: "#f59e0b", fontSize: 18 }} />
              <Typography sx={{ color: "#1E293B", fontWeight: 700, fontSize: "0.875rem", fontFamily: FONTS.OUTFIT }}>
                {purohit.avgRating || profile.avgRating || "0.0"}
              </Typography>
            </Box>
          </Grid>
        )}

        {isAstrologer ? (
          <>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
                Commission Percentage
              </Typography>
              <Typography sx={{ color: "#ea580c", mt: 0.5, fontWeight: 700, fontSize: "1rem", fontFamily: FONTS.OUTFIT }}>
                {profile.commissionPercentage !== undefined && profile.commissionPercentage !== null
                  ? `${profile.commissionPercentage}%`
                  : "0%"}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
                Astrologer Payout
              </Typography>
              <Typography sx={{ color: "#059669", mt: 0.5, fontWeight: 700, fontSize: "1rem", fontFamily: FONTS.OUTFIT }}>
                ₹{profile.astrologerPayout !== undefined && profile.astrologerPayout !== null
                  ? profile.astrologerPayout
                  : "0.00"}
              </Typography>
            </Grid>
          </>
        ) : (
          <Grid size={{ xs: 12 }}>
            <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, mb: 0.75, fontFamily: FONTS.OUTFIT }}>
              Service Availability
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {profile.isOnlineAvailable && (
                <Chip
                  label="Online Pooja Available"
                  size="small"
                  sx={{ bgcolor: "#d1fae5", color: "#059669", fontWeight: 600, fontFamily: FONTS.OUTFIT, fontSize: "0.75rem", height: "26px", borderRadius: "6px" }}
                />
              )}
              {profile.isOfflineAvailable && (
                <Chip
                  label="Offline / In-Person Available"
                  size="small"
                  sx={{ bgcolor: "#e0e7ff", color: "#4338ca", fontWeight: 600, fontFamily: FONTS.OUTFIT, fontSize: "0.75rem", height: "26px", borderRadius: "6px" }}
                />
              )}
              {!profile.isOnlineAvailable && !profile.isOfflineAvailable && (
                <Typography sx={{ color: "#1E293B", fontSize: "0.875rem", fontFamily: FONTS.OUTFIT }}>N/A</Typography>
              )}
            </Box>
          </Grid>
        )}

        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, mb: 0.75, fontFamily: FONTS.OUTFIT }}>
            Specializations
          </Typography>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            {specializationsList.length > 0 ? (
              specializationsList.map((s: string, i: number) => (
                <Chip
                  key={i}
                  label={s}
                  size="small"
                  sx={{ bgcolor: "#FFF0E6", color: COLORS.PRIMARY, fontWeight: 600, fontFamily: FONTS.OUTFIT, fontSize: "0.75rem", height: "26px", borderRadius: "6px" }}
                />
              ))
            ) : (
              <Typography sx={{ color: "#1E293B", fontSize: "0.875rem", fontFamily: FONTS.OUTFIT }}>N/A</Typography>
            )}
          </Box>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, mb: 0.75, fontFamily: FONTS.OUTFIT }}>
            Languages Spoken
          </Typography>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            {languagesList.length > 0 ? (
              languagesList.map((l: string, i: number) => (
                <Chip
                  key={i}
                  label={l}
                  size="small"
                  sx={{ bgcolor: "#f1f5f9", color: "#475569", fontWeight: 600, fontFamily: FONTS.OUTFIT, fontSize: "0.75rem", height: "26px", borderRadius: "6px" }}
                />
              ))
            ) : (
              <Typography sx={{ color: "#1E293B", fontSize: "0.875rem", fontFamily: FONTS.OUTFIT }}>N/A</Typography>
            )}
          </Box>
        </Grid>
      </Grid>

      {/* Services Offered and Service Areas (Only for Purohit) */}
      {!isAstrologer && (
        <>
          <Divider sx={{ mb: { xs: 2.5, sm: 3.5 }, borderColor: "#EFEAE3" }} />

          {/* Services Offered */}
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              color: "#0F172A",
              fontSize: { xs: "1rem", sm: "1.05rem" },
              mb: { xs: 2, sm: 2.5 },
            }}
          >
            Services Offered ({profile.purohitServices?.length || 0})
          </Typography>
          {profile.purohitServices && profile.purohitServices.length > 0 ? (
            <Grid container spacing={{ xs: 1.5, sm: 2 }} sx={{ mb: { xs: 3, sm: 3.5 }, alignItems: "stretch" }}>
              {profile.purohitServices.map((ps: any, index: number) => {
                const duration = ps.durationMinutes || ps.service?.durationMinutes || "N/A";
                const offlinePrice = ps.offlinePrice || ps.customPrice;
                const onlinePrice = ps.onlinePrice;
                const iconImg = ps.service?.iconDownloadurl || ps.service?.iconUrl || "";

                return (
                  <Grid size={{ xs: 12, sm: 6 }} key={ps.id || index} sx={{ display: "flex" }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: { xs: 1.75, sm: 2.25 },
                        bgcolor: "#FAF4EE",
                        borderRadius: "12px",
                        border: "1px solid #EFEAE3",
                        width: "100%",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 1.5 }}>
                        <Avatar
                          src={iconImg}
                          sx={{
                            width: { xs: 38, sm: 42 },
                            height: { xs: 38, sm: 42 },
                            borderRadius: "10px",
                            bgcolor: "#fff",
                            border: "1px solid #EFEAE3",
                            fontFamily: FONTS.OUTFIT,
                            fontWeight: 700,
                            color: COLORS.PRIMARY,
                            flexShrink: 0,
                          }}
                        >
                          {ps.service?.name?.[0] || "P"}
                        </Avatar>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.925rem", fontFamily: FONTS.OUTFIT, wordBreak: "break-word" }}>
                            {ps.service?.name || "Pooja Service"}
                          </Typography>
                          <Typography sx={{ fontSize: "0.78rem", color: "#64748B", mt: 0.3, fontFamily: FONTS.OUTFIT }}>
                            Duration: <b>{duration} mins</b>
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, mb: 1.5 }}>
                        {offlinePrice && (
                          <Typography sx={{ fontSize: "0.825rem", color: "#1E293B", fontFamily: FONTS.OUTFIT }}>
                            Offline Price: <b style={{ color: COLORS.PRIMARY }}>₹{offlinePrice}</b>
                          </Typography>
                        )}
                        {onlinePrice && (
                          <Typography sx={{ fontSize: "0.825rem", color: "#1E293B", fontFamily: FONTS.OUTFIT }}>
                            Online Price: <b style={{ color: "#059669" }}>₹{onlinePrice}</b>
                          </Typography>
                        )}
                        {!offlinePrice && !onlinePrice && (
                          <Typography sx={{ fontSize: "0.825rem", color: "#64748B", fontFamily: FONTS.OUTFIT }}>
                            Price: ₹{ps.customPrice || "N/A"}
                          </Typography>
                        )}
                      </Box>

                      <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap", alignItems: "center" }}>
                        {ps.isOffline && (
                          <Chip
                            label="Offline"
                            size="small"
                            sx={{ bgcolor: "#e0e7ff", color: "#4338ca", fontSize: "0.72rem", height: "22px", borderRadius: "5px", fontWeight: 700, fontFamily: FONTS.OUTFIT }}
                          />
                        )}
                        {ps.isOnline && (
                          <Chip
                            label="Online"
                            size="small"
                            sx={{ bgcolor: "#d1fae5", color: "#059669", fontSize: "0.72rem", height: "22px", borderRadius: "5px", fontWeight: 700, fontFamily: FONTS.OUTFIT }}
                          />
                        )}
                        {ps.isActive && (
                          <Chip
                            label="Active"
                            size="small"
                            sx={{ bgcolor: "#d1fae5", color: "#047857", fontSize: "0.72rem", height: "22px", borderRadius: "5px", fontWeight: 700, fontFamily: FONTS.OUTFIT }}
                          />
                        )}
                      </Box>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          ) : (
            <Typography sx={{ color: "#64748B", fontSize: "0.875rem", fontFamily: FONTS.OUTFIT, mb: { xs: 3, sm: 3.5 } }}>
              No services offered yet.
            </Typography>
          )}

          <Divider sx={{ mb: { xs: 2.5, sm: 3.5 }, borderColor: "#EFEAE3" }} />

          {/* Service Areas / Operating Locations */}
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              color: "#0F172A",
              fontSize: { xs: "1rem", sm: "1.05rem" },
              mb: { xs: 2, sm: 2.5 },
            }}
          >
            Service Areas & Locations ({serviceAreas.length})
          </Typography>

          {serviceAreas.length > 0 ? (
            <Grid container spacing={{ xs: 1.5, sm: 2 }} sx={{ mb: { xs: 3, sm: 3.5 }, alignItems: "stretch" }}>
              {serviceAreas.map((area: any, index: number) => (
                <Grid size={{ xs: 12, sm: 6 }} key={area.id || index} sx={{ display: "flex" }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 1.75, sm: 2.25 },
                      bgcolor: "#FAF4EE",
                      borderRadius: "12px",
                      border: "1px solid #EFEAE3",
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1, gap: 1, flexWrap: "wrap" }}>
                        <Typography sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.925rem", fontFamily: FONTS.OUTFIT }}>
                          {area.addressLabel || "Location"}
                        </Typography>
                        {area.isDefault && (
                          <Chip
                            label="Primary Location"
                            size="small"
                            sx={{ bgcolor: "#ffedd5", color: "#c2410c", fontWeight: 700, fontSize: "0.72rem", height: "22px", borderRadius: "5px", fontFamily: FONTS.OUTFIT }}
                          />
                        )}
                      </Box>
                      <Typography sx={{ fontSize: "0.825rem", color: "#334155", mb: 1.5, lineHeight: 1.5, fontFamily: FONTS.OUTFIT, wordBreak: "break-word" }}>
                        {area.fullAddress || `${area.streetName || ""}, ${area.city || ""}`}
                      </Typography>
                    </Box>
                    <Box sx={{ display: "flex", gap: 1.5, color: "#64748B", fontSize: "0.78rem", flexWrap: "wrap", borderTop: "1px dashed #CBD5E1", pt: 1.25, mt: 1, fontFamily: FONTS.OUTFIT }}>
                      <span>City: <b style={{ color: "#0F172A" }}>{area.city || "N/A"}</b></span>
                      <span>Pincode: <b style={{ color: "#0F172A" }}>{area.pincode || "N/A"}</b></span>
                      {area.serviceRadiusKm && (
                        <span>Radius: <b style={{ color: "#0F172A" }}>{area.serviceRadiusKm} km</b></span>
                      )}
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Typography sx={{ color: "#64748B", fontSize: "0.875rem", fontFamily: FONTS.OUTFIT, mb: { xs: 3, sm: 3.5 } }}>
              No service areas added yet.
            </Typography>
          )}
        </>
      )}

      <Divider sx={{ mb: { xs: 2.5, sm: 3.5 }, borderColor: "#EFEAE3" }} />

      {/* Verification Documents */}
      <Typography
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 700,
          color: "#0F172A",
          fontSize: { xs: "1rem", sm: "1.05rem" },
          mb: { xs: 2, sm: 2.5 },
        }}
      >
        Verification Documents
      </Typography>

      <Grid container spacing={{ xs: 1.5, sm: 2 }}>
        {profile.aadhaarDocUrl && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                p: { xs: 1.5, sm: 2 },
                bgcolor: "#FAF4EE",
                borderRadius: "12px",
                border: "1px solid #EFEAE3",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.9rem", fontFamily: FONTS.OUTFIT }}>
                  Aadhaar Card
                </Typography>
                <Typography sx={{ fontSize: "0.78rem", color: "#64748B", mt: 0.3, fontFamily: FONTS.OUTFIT, wordBreak: "break-all" }}>
                  {profile.aadhaarNumber || "Uploaded"}
                </Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 1, flexShrink: 0 }}>
                <IconButton
                  size="small"
                  onClick={() => onPreviewDoc(profile.aadhaarDocUrl)}
                  title="Preview Document"
                  sx={{
                    color: COLORS.PRIMARY,
                    bgcolor: "#FFF",
                    border: "1px solid #EFEAE3",
                    width: 34,
                    height: 34,
                    borderRadius: "8px",
                    "&:hover": { bgcolor: "#FFF0E6", borderColor: COLORS.PRIMARY },
                  }}
                >
                  <VisibilityIcon sx={{ fontSize: 18 }} />
                </IconButton>
                <IconButton
                  size="small"
                  component="a"
                  href={profile.aadhaarDocDownloadUrl || profile.aadhaarDocUrl}
                  target="_blank"
                  download
                  title="Download Document"
                  sx={{
                    color: COLORS.PRIMARY,
                    bgcolor: "#FFF",
                    border: "1px solid #EFEAE3",
                    width: 34,
                    height: 34,
                    borderRadius: "8px",
                    "&:hover": { bgcolor: "#FFF0E6", borderColor: COLORS.PRIMARY },
                  }}
                >
                  <DownloadIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            </Box>
          </Grid>
        )}

        {profile.panDocUrl && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                p: { xs: 1.5, sm: 2 },
                bgcolor: "#FAF4EE",
                borderRadius: "12px",
                border: "1px solid #EFEAE3",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.9rem", fontFamily: FONTS.OUTFIT }}>
                  PAN Card
                </Typography>
                <Typography sx={{ fontSize: "0.78rem", color: "#64748B", mt: 0.3, fontFamily: FONTS.OUTFIT }}>
                  Uploaded
                </Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 1, flexShrink: 0 }}>
                <IconButton
                  size="small"
                  onClick={() => onPreviewDoc(profile.panDocUrl)}
                  title="Preview Document"
                  sx={{
                    color: COLORS.PRIMARY,
                    bgcolor: "#FFF",
                    border: "1px solid #EFEAE3",
                    width: 34,
                    height: 34,
                    borderRadius: "8px",
                    "&:hover": { bgcolor: "#FFF0E6", borderColor: COLORS.PRIMARY },
                  }}
                >
                  <VisibilityIcon sx={{ fontSize: 18 }} />
                </IconButton>
                <IconButton
                  size="small"
                  component="a"
                  href={profile.panDocDownloadUrl || profile.panDocUrl}
                  target="_blank"
                  download
                  title="Download Document"
                  sx={{
                    color: COLORS.PRIMARY,
                    bgcolor: "#FFF",
                    border: "1px solid #EFEAE3",
                    width: 34,
                    height: 34,
                    borderRadius: "8px",
                    "&:hover": { bgcolor: "#FFF0E6", borderColor: COLORS.PRIMARY },
                  }}
                >
                  <DownloadIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            </Box>
          </Grid>
        )}

        {profile.certificateUrl && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                p: { xs: 1.5, sm: 2 },
                bgcolor: "#FAF4EE",
                borderRadius: "12px",
                border: "1px solid #EFEAE3",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.9rem", fontFamily: FONTS.OUTFIT }}>
                  Certificate
                </Typography>
                <Typography sx={{ fontSize: "0.78rem", color: "#64748B", mt: 0.3, fontFamily: FONTS.OUTFIT, wordBreak: "break-word" }}>
                  {formatQualification(profile.qualification) !== "N/A"
                    ? formatQualification(profile.qualification)
                    : "Uploaded"}
                </Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 1, flexShrink: 0 }}>
                <IconButton
                  size="small"
                  onClick={() => onPreviewDoc(profile.certificateUrl)}
                  title="Preview Document"
                  sx={{
                    color: COLORS.PRIMARY,
                    bgcolor: "#FFF",
                    border: "1px solid #EFEAE3",
                    width: 34,
                    height: 34,
                    borderRadius: "8px",
                    "&:hover": { bgcolor: "#FFF0E6", borderColor: COLORS.PRIMARY },
                  }}
                >
                  <VisibilityIcon sx={{ fontSize: 18 }} />
                </IconButton>
                <IconButton
                  size="small"
                  component="a"
                  href={profile.certificateDownloadUrl || profile.certificateUrl}
                  target="_blank"
                  download
                  title="Download Document"
                  sx={{
                    color: COLORS.PRIMARY,
                    bgcolor: "#FFF",
                    border: "1px solid #EFEAE3",
                    width: 34,
                    height: 34,
                    borderRadius: "8px",
                    "&:hover": { bgcolor: "#FFF0E6", borderColor: COLORS.PRIMARY },
                  }}
                >
                  <DownloadIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            </Box>
          </Grid>
        )}

        {profile.templeAffiliationProofUrl && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                p: { xs: 1.5, sm: 2 },
                bgcolor: "#FAF4EE",
                borderRadius: "12px",
                border: "1px solid #EFEAE3",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.9rem", fontFamily: FONTS.OUTFIT }}>
                  Temple Affiliation
                </Typography>
                <Typography sx={{ fontSize: "0.78rem", color: "#64748B", mt: 0.3, fontFamily: FONTS.OUTFIT }}>
                  Uploaded
                </Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 1, flexShrink: 0 }}>
                <IconButton
                  size="small"
                  onClick={() => onPreviewDoc(profile.templeAffiliationProofUrl)}
                  title="Preview Document"
                  sx={{
                    color: COLORS.PRIMARY,
                    bgcolor: "#FFF",
                    border: "1px solid #EFEAE3",
                    width: 34,
                    height: 34,
                    borderRadius: "8px",
                    "&:hover": { bgcolor: "#FFF0E6", borderColor: COLORS.PRIMARY },
                  }}
                >
                  <VisibilityIcon sx={{ fontSize: 18 }} />
                </IconButton>
                <IconButton
                  size="small"
                  component="a"
                  href={profile.templeAffiliationProofDownloadUrl || profile.templeAffiliationProofUrl}
                  target="_blank"
                  download
                  title="Download Document"
                  sx={{
                    color: COLORS.PRIMARY,
                    bgcolor: "#FFF",
                    border: "1px solid #EFEAE3",
                    width: 34,
                    height: 34,
                    borderRadius: "8px",
                    "&:hover": { bgcolor: "#FFF0E6", borderColor: COLORS.PRIMARY },
                  }}
                >
                  <DownloadIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            </Box>
          </Grid>
        )}

        {!profile.aadhaarDocUrl &&
          !profile.panDocUrl &&
          !profile.certificateUrl &&
          !profile.templeAffiliationProofUrl && (
            <Grid size={{ xs: 12 }}>
              <Typography sx={{ color: "#64748B", fontSize: "0.875rem", fontFamily: FONTS.OUTFIT }}>
                No documents uploaded yet.
              </Typography>
            </Grid>
          )}
      </Grid>
    </Paper>
  );
}
