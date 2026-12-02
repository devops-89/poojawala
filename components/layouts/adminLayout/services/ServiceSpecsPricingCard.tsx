"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import { Box, Grid, Paper, Typography } from "@mui/material";
import React from "react";
import ServicePlanCard from "./ServicePlanCard";
import ServicePricingSummaryCard from "./ServicePricingSummaryCard";
import ServiceSpecsAvailabilityCard from "./ServiceSpecsAvailabilityCard";

export interface ServiceSpecsPricingCardProps {
  service: any;
}

const formatFeatureName = (key: string) => {
  if (!key) return "";
  const formatMap: Record<string, string> = {
    kalashSthapana: "Kalash Sthapana",
    durgaSaptashatiPath: "Durga Saptashati Path",
    decorativeKalash: "Decorative Kalash",
    specialNaivedyam: "Special Naivedyam",
    additionalMantraChanting: "Additional Mantra Chanting",
    fruits: "Fruits",
    flowers: "Flowers",
    prasad: "Prasad",
    havan: "Havan",
    aarti: "Aarti",
    durgaPuja: "Durga Pooja",
    abhishekam: "Abhishekam",
    pujaSamagri: "Pooja Samagri",
    durationMinutes: "Duration (Mins)",
    numberOfPurohits: "Number of Purohits",
  };
  if (formatMap[key]) return formatMap[key];
  if (key.includes(" ")) return key;
  const result = key.replace(/([A-Z])/g, " $1");
  return result.charAt(0).toUpperCase() + result.slice(1);
};

export default function ServiceSpecsPricingCard({
  service,
}: ServiceSpecsPricingCardProps) {
  const isOnlineService = Boolean(service?.isOnline && !service?.isOffline);
  // Extract Basic Plan details
  const basicPrice =
    service.plans?.basic?.price ?? service.priceWithoutSamagri ?? service.minPrice ?? 0;
  const basicTokenAmount =
    service.plans?.basic?.tokenAmount ||
    Math.round(Number(basicPrice) * (Number(service.tokenPercentage || 40) / 100));
  const basicPayoutAmount =
    service.plans?.basic?.basicPurohitPayoutAmount ??
    service.plans?.basic?.purohitPayoutAmount ??
    Math.round(
      Number(basicPrice) * (1 - Number(service.commissionPercentage || 10) / 100)
    );

  const rawBasicFeatures =
    service.plans?.basic?.features ||
    service.serviceFeatures?.filter((sf: any) => sf.plan === "BASIC") ||
    (typeof service.plans?.basic === "object" ? service.plans.basic : {});
  const basicFeatureList: string[] = Array.isArray(rawBasicFeatures)
    ? rawBasicFeatures
        .filter((f: any) => f && f.isActive !== false)
        .map((f: any) => {
          const t = formatFeatureName(f.title || f.name || f.key || "");
          if (f.type === "PRICE" && f.value) {
            return `${t} (+₹${f.value})`;
          }
          return t;
        })
        .filter(Boolean)
    : typeof rawBasicFeatures === "object" && rawBasicFeatures !== null
    ? Object.keys(rawBasicFeatures)
        .filter(
          (k) =>
            k !== "price" &&
            k !== "tokenAmount" &&
            k !== "basicPurohitPayoutAmount" &&
            k !== "standardPurohitPayoutAmount" &&
            k !== "purohitPayoutAmount" &&
            k !== "features" &&
            k !== "bulletPoints"
        )
        .map((k) => formatFeatureName(k))
    : [];

  // Extract Standard Plan details
  const standardPrice =
    service.plans?.standard?.price ?? service.priceWithSamagri ?? service.maxPrice ?? 0;
  const standardTokenAmount =
    service.plans?.standard?.tokenAmount ||
    Math.round(Number(standardPrice) * (Number(service.tokenPercentage || 40) / 100));
  const standardPayoutAmount =
    service.plans?.standard?.standardPurohitPayoutAmount ??
    service.plans?.standard?.purohitPayoutAmount ??
    Math.round(
      Number(standardPrice) * (1 - Number(service.commissionPercentage || 10) / 100)
    );

  const rawStandardFeatures =
    service.plans?.standard?.features ||
    service.serviceFeatures?.filter((sf: any) => sf.plan === "STANDARD") ||
    (typeof service.plans?.standard === "object" ? service.plans.standard : {});
  const standardFeatureList: string[] = Array.isArray(rawStandardFeatures)
    ? rawStandardFeatures
        .filter((f: any) => f && f.isActive !== false)
        .map((f: any) => {
          const t = formatFeatureName(f.title || f.name || f.key || "");
          if (f.type === "PRICE" && f.value) {
            return `${t} (+₹${f.value})`;
          }
          return t;
        })
        .filter(Boolean)
    : typeof rawStandardFeatures === "object" && rawStandardFeatures !== null
    ? Object.keys(rawStandardFeatures)
        .filter(
          (k) =>
            k !== "price" &&
            k !== "tokenAmount" &&
            k !== "basicPurohitPayoutAmount" &&
            k !== "standardPurohitPayoutAmount" &&
            k !== "purohitPayoutAmount" &&
            k !== "features" &&
            k !== "bulletPoints"
        )
        .map((k) => formatFeatureName(k))
    : [];

  // Carry items
  const basicCarryItems: string[] = Array.isArray(service.purohitCarryItems?.basic)
    ? service.purohitCarryItems.basic
    : [];
  const standardCarryItems: string[] = Array.isArray(service.purohitCarryItems?.standard)
    ? service.purohitCarryItems.standard
    : [];

  return (
    <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
      {/* Specifications & Availability */}
      <Grid size={{ xs: 12, md: 8 }}>
        <ServiceSpecsAvailabilityCard service={service} />
      </Grid>

      {/* Pricing Details Summary */}
      <Grid size={{ xs: 12, md: 4 }}>
        <ServicePricingSummaryCard
          service={service}
          basicPrice={basicPrice}
          standardPrice={standardPrice}
        />
      </Grid>

      {/* Detailed Service Plans & Purohit Carry Items */}
      <Grid size={{ xs: 12 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3, md: 3.5 },
            borderRadius: { xs: "16px", sm: "20px" },
            border: "1px solid #EFEAE3",
            boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
            bgcolor: "white",
          }}
        >
          <Typography
            variant="h5"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#1e293b",
              fontSize: { xs: "1.05rem", sm: "1.2rem" },
              mb: { xs: 2, sm: 2.5 },
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Box
              component="span"
              sx={{
                width: 6,
                height: { xs: 18, sm: 22 },
                bgcolor: COLORS.PRIMARY,
                borderRadius: 4,
                display: "inline-block",
              }}
            />
            {isOnlineService
              ? "Online Pooja Package"
              : "Service Plans & Purohit Carry Items"}
          </Typography>

          <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
            {/* Basic Plan Box */}
            <Grid size={{ xs: 12, md: isOnlineService ? 8 : 6 }}>
              <ServicePlanCard
                planType="basic"
                planBadgeLabel={isOnlineService ? "ONLINE POOJA PACKAGE" : "BASIC PLAN"}
                planTitle={isOnlineService ? "Online Virtual Ritual Package" : "Basic Ritual Package"}
                price={basicPrice}
                tokenAmount={basicTokenAmount}
                purohitPayoutAmount={basicPayoutAmount}
                featureList={basicFeatureList}
                carryItems={isOnlineService ? [] : basicCarryItems}
                formatFeatureName={formatFeatureName}
              />
            </Grid>

            {/* Standard Plan Box */}
            {!isOnlineService && (
              <Grid size={{ xs: 12, md: 6 }}>
                <ServicePlanCard
                  planType="standard"
                  planBadgeLabel="STANDARD PLAN"
                  planTitle="Standard Complete Package"
                  price={standardPrice}
                  tokenAmount={standardTokenAmount}
                  purohitPayoutAmount={standardPayoutAmount}
                  featureList={standardFeatureList}
                  carryItems={standardCarryItems}
                  formatFeatureName={formatFeatureName}
                />
              </Grid>
            )}
          </Grid>
        </Paper>
      </Grid>
    </Grid>
  );
}
