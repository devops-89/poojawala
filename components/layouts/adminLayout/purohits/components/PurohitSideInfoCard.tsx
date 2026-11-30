"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { formatPhoneNumber } from "@/utils/helpers";

import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import PhoneIcon from "@mui/icons-material/Phone";
import PersonIcon from "@mui/icons-material/Person";
import { Box, Chip, Grid, Paper, Typography } from "@mui/material";
import React from "react";

export interface PurohitSideInfoCardProps {
  purohit: any;
  profile: any;
  bankAccount: any;
}

export default function PurohitSideInfoCard({
  purohit,
  profile,
  bankAccount,
}: PurohitSideInfoCardProps) {
  const isAstrologer =
    purohit?.role === "ASTROLOGER" || Boolean(purohit?.astrologerProfile);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "N/A";
    return `${String(d.getDate()).padStart(2, "0")}/${String(
      d.getMonth() + 1
    ).padStart(2, "0")}/${d.getFullYear()}`;
  };

  const bankAccounts = Array.isArray(purohit.bankAccounts)
    ? purohit.bankAccounts
    : bankAccount && Object.keys(bankAccount).length > 0
    ? [bankAccount]
    : [];

  return (
    <Grid container spacing={{ xs: 2, sm: 2.5 }}>
      {/* Contact Information */}
      <Grid size={{ xs: 12 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 2.5 },
            borderRadius: { xs: "12px", sm: "16px" },
            border: "1px solid #EFEAE3",
            bgcolor: "white",
          }}
        >
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              color: "#0F172A",
              mb: 2,
              fontSize: { xs: "0.95rem", sm: "1.05rem" },
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <PhoneIcon sx={{ color: COLORS.PRIMARY, fontSize: 18 }} />
            Contact Information
          </Typography>

          <Box sx={{ mb: 1.75 }}>
            <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
              Phone Number
            </Typography>
            <Typography sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.9rem", fontFamily: FONTS.OUTFIT, mt: 0.25 }}>
              {formatPhoneNumber(purohit.phone, purohit.countryCode)}
            </Typography>
          </Box>

          <Box sx={{ mb: purohit.emergencyContact ? 1.75 : 0 }}>
            <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
              Email Address
            </Typography>
            <Typography sx={{ fontWeight: 600, color: "#0F172A", fontSize: "0.875rem", fontFamily: FONTS.OUTFIT, wordBreak: "break-word", mt: 0.25 }}>
              {purohit.email || "N/A"}
            </Typography>
          </Box>

          {purohit.emergencyContact && (
            <Box>
              <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
                Emergency Contact
              </Typography>
              <Typography sx={{ fontWeight: 600, color: "#0F172A", fontSize: "0.875rem", fontFamily: FONTS.OUTFIT, mt: 0.25 }}>
                {purohit.emergencyContact}
              </Typography>
            </Box>
          )}
        </Paper>
      </Grid>

      {/* Personal Details */}
      <Grid size={{ xs: 12 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 2.5 },
            borderRadius: { xs: "12px", sm: "16px" },
            border: "1px solid #EFEAE3",
            bgcolor: "white",
          }}
        >
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              color: "#0F172A",
              mb: 2,
              fontSize: { xs: "0.95rem", sm: "1.05rem" },
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <PersonIcon sx={{ color: COLORS.PRIMARY, fontSize: 18 }} />
            Personal Details
          </Typography>

          <Grid container spacing={1.5}>
            <Grid size={{ xs: 6 }}>
              <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
                Date of Birth
              </Typography>
              <Typography sx={{ fontWeight: 600, color: "#0F172A", fontSize: "0.875rem", mt: 0.25, fontFamily: FONTS.OUTFIT }}>
                {formatDate(purohit.dob)}
              </Typography>
            </Grid>

            <Grid size={{ xs: 6 }}>
              <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
                {isAstrologer ? "Location / City" : "Birth Place"}
              </Typography>
              <Typography sx={{ fontWeight: 600, color: "#0F172A", fontSize: "0.875rem", mt: 0.25, fontFamily: FONTS.OUTFIT, wordBreak: "break-word" }}>
                {purohit.birthPlace ||
                  (profile.city
                    ? `${profile.city}${profile.state ? `, ${profile.state}` : ""}`
                    : "N/A")}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
                Aadhaar Number
              </Typography>
              <Typography sx={{ fontWeight: 600, color: "#0F172A", fontSize: "0.875rem", mt: 0.25, fontFamily: FONTS.OUTFIT, wordBreak: "break-all" }}>
                {profile.aadhaarNumber || "N/A"}
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      </Grid>

      {/* Bank & Payment Accounts */}
      <Grid size={{ xs: 12 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 2.5 },
            borderRadius: { xs: "12px", sm: "16px" },
            border: "1px solid #EFEAE3",
            bgcolor: "white",
          }}
        >
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              color: "#0F172A",
              mb: 2,
              fontSize: { xs: "0.95rem", sm: "1.05rem" },
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <AccountBalanceIcon sx={{ color: COLORS.PRIMARY, fontSize: 18 }} />
            Bank & Payment Accounts ({bankAccounts.length})
          </Typography>

          {bankAccounts.length > 0 ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {bankAccounts.map((acc: any, index: number) => (
                <Box
                  key={acc.id || index}
                  sx={{
                    p: { xs: 1.75, sm: 2 },
                    bgcolor: "#FAF4EE",
                    borderRadius: "12px",
                    border: "1px solid #EFEAE3",
                  }}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5, gap: 1, flexWrap: "wrap" }}>
                    <Chip
                      label={acc.paymentMethod || "BANK"}
                      size="small"
                      sx={{ bgcolor: "#e0f2fe", color: "#0369a1", fontWeight: 700, fontSize: "0.72rem", height: "22px", borderRadius: "5px", fontFamily: FONTS.OUTFIT }}
                    />
                    {acc.isPrimary && (
                      <Chip
                        label="Primary Account"
                        size="small"
                        sx={{ bgcolor: "#d1fae5", color: "#059669", fontWeight: 700, fontSize: "0.72rem", height: "22px", borderRadius: "5px", fontFamily: FONTS.OUTFIT }}
                      />
                    )}
                  </Box>

                  {acc.paymentMethod === "UPI" || acc.upiId ? (
                    <>
                      <Box sx={{ mb: 1 }}>
                        <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
                          UPI ID
                        </Typography>
                        <Typography sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.875rem", fontFamily: FONTS.OUTFIT, wordBreak: "break-all", mt: 0.25 }}>
                          {acc.upiId || "N/A"}
                        </Typography>
                      </Box>
                      {acc.accountType && (
                        <Box>
                          <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
                            Account Type
                          </Typography>
                          <Typography sx={{ fontWeight: 600, color: "#0F172A", fontSize: "0.85rem", fontFamily: FONTS.OUTFIT, mt: 0.25 }}>
                            {acc.accountType}
                          </Typography>
                        </Box>
                      )}
                    </>
                  ) : (
                    <>
                      {acc.bankName && (
                        <Box sx={{ mb: 1 }}>
                          <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
                            Bank Name
                          </Typography>
                          <Typography sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.875rem", fontFamily: FONTS.OUTFIT, mt: 0.25 }}>
                            {acc.bankName}
                          </Typography>
                        </Box>
                      )}
                      {acc.accountHolderName && (
                        <Box sx={{ mb: 1 }}>
                          <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
                            Account Holder Name
                          </Typography>
                          <Typography sx={{ fontWeight: 600, color: "#0F172A", fontSize: "0.875rem", fontFamily: FONTS.OUTFIT, mt: 0.25 }}>
                            {acc.accountHolderName}
                          </Typography>
                        </Box>
                      )}
                      <Box sx={{ mb: acc.ifscCode ? 1 : 0 }}>
                        <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
                          Account Number
                        </Typography>
                        <Typography sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.875rem", fontFamily: FONTS.OUTFIT, wordBreak: "break-all", mt: 0.25 }}>
                          {acc.accountNumber || "N/A"}
                        </Typography>
                      </Box>
                      {acc.ifscCode && (
                        <Box>
                          <Typography sx={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600, fontFamily: FONTS.OUTFIT }}>
                            IFSC Code
                          </Typography>
                          <Typography sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.85rem", fontFamily: FONTS.OUTFIT, mt: 0.25 }}>
                            {acc.ifscCode}
                          </Typography>
                        </Box>
                      )}
                    </>
                  )}
                </Box>
              ))}
            </Box>
          ) : (
            <Typography sx={{ color: "#64748B", fontSize: "0.875rem", fontFamily: FONTS.OUTFIT }}>
              No bank account added.
            </Typography>
          )}
        </Paper>
      </Grid>
    </Grid>
  );
}
