"use client";
import React from "react";
import CustomerPageHeader from "../CustomerPageHeader";

export default function CustomerAstrologersHeader() {
  return (
    <CustomerPageHeader
      title="Verified Vedic Astrologers"
      subtitle="Connect with certified astrologers for Kundali matching, horoscope analysis, vastu consultations, and career guidance."
      backHref="/customer/dashboard"
      titleSx={{
        color: "#2C1810",
        fontSize: { xs: "1.45rem", sm: "2.1rem", md: "2.4rem" },
      }}
      subtitleSx={{
        color: "#7C6A60",
        fontSize: { xs: "13.5px", sm: "15px" },
        maxWidth: 620,
      }}
      sx={{ mb: { xs: 2.5, sm: 3.5 } }}
    />
  );
}
