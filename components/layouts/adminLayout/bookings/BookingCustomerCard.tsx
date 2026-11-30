"use client";
import { FONTS } from "@/utils/fonts";

import EmailIcon from "@mui/icons-material/Email";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import { Box, Card, Typography } from "@mui/material";
import React from "react";

export interface BookingCustomerCardProps {
  booking: any;
  customerName: string;
}

export default function BookingCustomerCard({
  booking,
  customerName,
}: BookingCustomerCardProps) {
  const isAstrology = booking?.bookingType === "ASTROLOGY";

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2.2, sm: 2.8, md: 3 },
        borderRadius: { xs: "14px", sm: "16px" },
        height: "100%",
        border: "1px solid #f1f5f9",
        boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
        transition: "transform 0.2s ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 8px 30px rgba(0,0,0,0.06)",
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          mb: { xs: 2, sm: 2.5 },
          pb: 1.5,
          borderBottom: "1px dashed #e2e8f0",
        }}
      >
        <Box
          sx={{
            p: 0.8,
            borderRadius: "8px",
            backgroundColor: "#f0fdf4",
            display: "flex",
          }}
        >
          <PersonIcon sx={{ fontSize: 22, color: "#059669" }} />
        </Box>
        <Typography
          sx={{
            fontWeight: 700,
            color: "#0f172a",
            fontFamily: FONTS.OUTFIT,
            fontSize: { xs: "15px", sm: "16px" },
          }}
        >
          Customer Profile
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.8, sm: 2 } }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: { xs: 0.3, sm: 1 },
            alignItems: { xs: "flex-start", sm: "baseline" },
          }}
        >
          <Typography
            sx={{
              fontWeight: 500,
              color: "#64748b",
              minWidth: { xs: "auto", sm: "80px" },
              fontSize: { xs: "12.5px", sm: "13px" },
              fontFamily: FONTS.OUTFIT,
            }}
          >
            Name:
          </Typography>
          <Typography
            sx={{
              fontWeight: 600,
              color: "#0f172a",
              fontSize: { xs: "13.5px", sm: "14.5px" },
              fontFamily: FONTS.OUTFIT,
              wordBreak: "break-word",
            }}
          >
            {customerName}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: { xs: 0.3, sm: 1 },
            alignItems: { xs: "flex-start", sm: "baseline" },
          }}
        >
          <Typography
            sx={{
              fontWeight: 500,
              color: "#64748b",
              minWidth: { xs: "auto", sm: "80px" },
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              fontSize: { xs: "12.5px", sm: "13px" },
              fontFamily: FONTS.OUTFIT,
            }}
          >
            <PhoneIcon sx={{ fontSize: 15 }} /> Phone:
          </Typography>
          <Typography
            sx={{
              fontWeight: 600,
              color: "#334155",
              fontSize: { xs: "13.5px", sm: "14px" },
              fontFamily: FONTS.OUTFIT,
            }}
          >
            {booking.customer?.phone || "N/A"}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: { xs: 0.3, sm: 1 },
            alignItems: { xs: "flex-start", sm: "baseline" },
          }}
        >
          <Typography
            sx={{
              fontWeight: 500,
              color: "#64748b",
              minWidth: { xs: "auto", sm: "80px" },
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              fontSize: { xs: "12.5px", sm: "13px" },
              fontFamily: FONTS.OUTFIT,
            }}
          >
            <EmailIcon sx={{ fontSize: 15 }} /> Email:
          </Typography>
          <Typography
            sx={{
              fontWeight: 600,
              color: "#334155",
              fontSize: { xs: "13.5px", sm: "14px" },
              fontFamily: FONTS.OUTFIT,
              wordBreak: "break-all",
            }}
          >
            {booking.customer?.email || "N/A"}
          </Typography>
        </Box>

        {!isAstrology && (
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: { xs: 0.3, sm: 1 },
              alignItems: "flex-start",
            }}
          >
            <Typography
              sx={{
                fontWeight: 500,
                color: "#64748b",
                minWidth: { xs: "auto", sm: "80px" },
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                mt: 0.2,
                fontSize: { xs: "12.5px", sm: "13px" },
                fontFamily: FONTS.OUTFIT,
              }}
            >
              <LocationOnIcon sx={{ fontSize: 15 }} /> Address:
            </Typography>
            <Typography
              sx={{
                fontWeight: 500,
                color: "#334155",
                flex: 1,
                lineHeight: 1.5,
                fontSize: { xs: "13px", sm: "13.5px" },
                fontFamily: FONTS.OUTFIT,
                wordBreak: "break-word",
              }}
            >
              {booking.customerAddress?.fullAddress ||
                booking.addressSnapshot?.city ||
                "Address unavailable"}
            </Typography>
          </Box>
        )}
      </Box>
    </Card>
  );
}
