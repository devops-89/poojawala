"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import EmailIcon from "@mui/icons-material/Email";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import { Avatar, Box, Card, Divider, Typography } from "@mui/material";
import React from "react";

export interface OrderCustomerCardProps {
  customer: any;
  shippingAddr: any;
  orderCustomerId?: any;
}

export default function OrderCustomerCard({
  customer,
  shippingAddr,
  orderCustomerId,
}: OrderCustomerCardProps) {
  const customerName = customer
    ? `${customer.firstName || ""} ${customer.lastName || ""}`.trim() ||
      customer.username ||
      customer.email ||
      "Customer"
    : shippingAddr?.name || "Customer";

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5, md: 3 },
        borderRadius: { xs: "14px", sm: "16px" },
        height: "100%",
        border: "1px solid #EFEAE3",
        boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          mb: { xs: 2, sm: 2.5 },
          pb: { xs: 1.5, sm: 2 },
          borderBottom: "1px dashed #e2e8f0",
        }}
      >
        <Box
          sx={{
            p: { xs: 0.85, sm: 1 },
            borderRadius: "10px",
            backgroundColor: "#fff7ed",
            display: "flex",
          }}
        >
          <PersonIcon sx={{ fontSize: { xs: 20, sm: 22 }, color: COLORS.PRIMARY }} />
        </Box>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            fontSize: { xs: "1rem", sm: "1.125rem" },
            color: "#0f172a",
            fontFamily: FONTS.OUTFIT,
          }}
        >
          Customer Details
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.5, sm: 2 } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1.5, sm: 2 } }}>
          {customer?.profileImage ? (
            <Avatar
              src={customer.profileImage}
              sx={{ width: { xs: 44, sm: 50 }, height: { xs: 44, sm: 50 }, flexShrink: 0 }}
            />
          ) : (
            <Avatar
              sx={{
                width: { xs: 44, sm: 50 },
                height: { xs: 44, sm: 50 },
                bgcolor: COLORS.PRIMARY,
                fontWeight: 700,
                fontSize: { xs: "1rem", sm: "1.15rem" },
                flexShrink: 0,
              }}
            >
              {customerName.charAt(0).toUpperCase()}
            </Avatar>
          )}
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontWeight: 700,
                color: "#0f172a",
                fontSize: { xs: "15px", sm: "1.05rem" },
                fontFamily: FONTS.OUTFIT,
                wordBreak: "break-word",
              }}
            >
              {customerName}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "#64748b",
                fontSize: { xs: "12.5px", sm: "0.85rem" },
                fontFamily: FONTS.OUTFIT,
              }}
            >
              Customer ID: CM-{customer?.id || orderCustomerId || "N/A"}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 0.5 }} />

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <PhoneIcon sx={{ fontSize: 17, color: "#64748b", flexShrink: 0 }} />
          <Typography
            sx={{
              fontWeight: 500,
              fontSize: { xs: "13.5px", sm: "0.95rem" },
              color: "#334155",
              fontFamily: FONTS.OUTFIT,
            }}
          >
            {customer?.phone || shippingAddr?.phone || "N/A"}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
          <EmailIcon sx={{ fontSize: 17, color: "#64748b", flexShrink: 0, mt: 0.25 }} />
          <Typography
            sx={{
              fontWeight: 500,
              fontSize: { xs: "13.5px", sm: "0.95rem" },
              color: "#334155",
              fontFamily: FONTS.OUTFIT,
              wordBreak: "break-word",
              minWidth: 0,
            }}
          >
            {customer?.email || "N/A"}
          </Typography>
        </Box>
      </Box>
    </Card>
  );
}
