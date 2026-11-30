"use client";
import { FONTS } from "@/utils/fonts";

import { Box, MenuItem, Select } from "@mui/material";
import React from "react";

import { StatusOption, AdminStatusSelectProps } from "@/utils/types";
export type { StatusOption, AdminStatusSelectProps };

export const getStatusTheme = (statusStr?: string) => {
  const status = (statusStr || "").toUpperCase().replace(/_/g, " ").trim();

  if (
    ["DELIVERED", "COMPLETED", "APPROVED", "RESOLVED", "ACTIVE", "PUBLISHED", "READ", "SUCCESS", "PAID", "AVAILABLE", "IN STOCK", "ENABLED"].includes(status)
  ) {
    return { bg: "#d1fae5", text: "#059669" };
  }

  if (["CONFIRMED", "ACCEPTED"].includes(status)) {
    return { bg: "#dbeafe", text: "#1d4ed8" };
  }

  if (["PROCESSING", "UNDER REVIEW", "IN PROGRESS"].includes(status)) {
    return { bg: "#ffedd5", text: "#c2410c" };
  }

  if (["SHIPPED", "ENROUTE", "ARRIVED"].includes(status)) {
    return { bg: "#f3e8ff", text: "#7e22ce" };
  }

  if (["OUT FOR DELIVERY", "ONGOING"].includes(status)) {
    return { bg: "#cffafe", text: "#0e7490" };
  }

  if (
    ["PENDING", "PENDING PAYMENT", "PENDING APPROVAL", "DRAFT", "OPEN"].includes(status)
  ) {
    return { bg: "#fef3c7", text: "#d97706" };
  }

  if (
    ["CANCELLED", "BLOCKED", "REJECTED", "FAILED", "UNAVAILABLE", "OUT OF STOCK", "INACTIVE", "DISABLED", "EXPIRED"].includes(status)
  ) {
    return { bg: "#fee2e2", text: "#ef4444" };
  }

  if (["CLOSED", "ARCHIVED"].includes(status)) {
    return { bg: "#e2e8f0", text: "#475569" };
  }

  return { bg: "#f1f5f9", text: "#64748b" };
};

export default function AdminStatusSelect({
  value,
  options,
  onChange,
  readOnly = false,
  size = "medium",
  textTransform = "uppercase",
}: AdminStatusSelectProps) {
  const theme = getStatusTheme(value);
  const isSmall = size === "small";

  const matchedOption = options?.find(
    (o) =>
      String(o.value).toUpperCase().trim() ===
      String(value || "").toUpperCase().trim()
  );
  const selectValue = matchedOption ? String(matchedOption.value) : String(value || "");

  const getDisplayLabel = (val: any) => {
    const valUpper = String(val || "").toUpperCase().trim();
    const found = options?.find(
      (o) => String(o.value).toUpperCase().trim() === valUpper
    );
    const labelStr = found
      ? found.label
      : typeof val === "string"
      ? val.replace(/_/g, " ")
      : String(val || "");
    return textTransform === "none" || textTransform === "capitalize"
      ? labelStr.trim()
      : labelStr.toUpperCase().trim();
  };

  const displayLabel = getDisplayLabel(selectValue);

  if (readOnly || !options || options.length <= 1 || !onChange) {
    return (
      <Box
        sx={{
          bgcolor: theme.bg,
          color: theme.text,
          fontWeight: 700,
          fontFamily: FONTS.OUTFIT,
          borderRadius: isSmall ? "6px" : "8px",
          height: isSmall ? "22px" : "28px",
          px: isSmall ? 1 : 1.5,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: isSmall ? "10.5px" : "0.75rem",
          letterSpacing: isSmall ? "0.3px" : "0.5px",
          textTransform: textTransform,
          whiteSpace: "nowrap",
          boxSizing: "border-box",
        }}
      >
        {displayLabel}
      </Box>
    );
  }

  return (
    <Select
      size="small"
      value={selectValue}
      onChange={(e) => onChange(e.target.value)}
      renderValue={(selected) => getDisplayLabel(selected)}
      MenuProps={{
        disableScrollLock: true,
        anchorOrigin: {
          vertical: "bottom",
          horizontal: "left",
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "left",
        },
        slotProps: {
          paper: {
            sx: {
              mt: 0.5,
              borderRadius: "10px",
              border: "1px solid #E2E8F0",
              boxShadow:
                "0 8px 20px -4px rgba(0, 0, 0, 0.1), 0 4px 8px -2px rgba(0, 0, 0, 0.05)",
              p: 0.4,
              minWidth: isSmall ? "110px" : "130px",
            },
          },
        },
      }}
      sx={{
        bgcolor: theme.bg,
        color: theme.text,
        fontWeight: 700,
        fontFamily: FONTS.OUTFIT,
        borderRadius: isSmall ? "6px" : "8px",
        height: isSmall ? "22px" : "28px",
        fontSize: isSmall ? "10.5px" : "0.75rem",
        letterSpacing: isSmall ? "0.3px" : "0.5px",
        textTransform: textTransform,
        "& .MuiOutlinedInput-notchedOutline": { border: "none" },
        "& .MuiSelect-select": {
          display: "inline-flex",
          alignItems: "center",
          py: 0,
          pl: isSmall ? 1 : 1.5,
          pr: isSmall ? "22px !important" : "26px !important",
          height: isSmall ? "22px" : "28px",
          boxSizing: "border-box",
          fontWeight: 700,
          fontFamily: FONTS.OUTFIT,
          fontSize: isSmall ? "10.5px" : "0.75rem",
          letterSpacing: isSmall ? "0.3px" : "0.5px",
          textTransform: `${textTransform} !important`,
        },
        "& .MuiSvgIcon-root": {
          color: theme.text,
          right: "4px",
          fontSize: isSmall ? "0.95rem" : "1.1rem",
        },
      }}
    >
      {options.map((opt) => {
        const optTheme = getStatusTheme(String(opt.value));
        const isSelected =
          String(opt.value).toUpperCase().trim() ===
          selectValue.toUpperCase().trim();

        return (
          <MenuItem
            key={String(opt.value)}
            value={String(opt.value)}
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: isSmall ? "11px" : "12.5px",
              fontWeight: isSelected ? 700 : 600,
              letterSpacing: isSmall ? "0.3px" : "0.5px",
              textTransform: textTransform,
              py: isSmall ? 0.5 : 0.7,
              px: isSmall ? 1 : 1.4,
              minHeight: isSmall ? "26px" : "32px",
              borderRadius: "6px",
              my: 0.2,
              color: optTheme.text,
              display: "flex",
              alignItems: "center",
              gap: 0.8,
              transition: "all 0.15s ease",
              "&:hover": {
                bgcolor: optTheme.bg,
                color: optTheme.text,
              },
              "&.Mui-selected": {
                bgcolor: `${optTheme.bg} !important`,
                color: `${optTheme.text} !important`,
                fontWeight: 700,
              },
            }}
          >
            <Box
              sx={{
                width: isSmall ? 5 : 6,
                height: isSmall ? 5 : 6,
                borderRadius: "50%",
                bgcolor: optTheme.text,
                flexShrink: 0,
              }}
            />
            {textTransform === "uppercase"
              ? opt.label.toUpperCase()
              : opt.label}
          </MenuItem>
        );
      })}
    </Select>
  );
}
