"use client";
import { COLORS } from "@/utils/enums";

import { getServiceByIdAPI, registerServiceSlugMapping } from "@/api/serviceControllers";
import AdminDetailsHeader from "@/components/layouts/adminLayout/common/AdminDetailsHeader";
import ServiceCitiesCard from "@/components/layouts/adminLayout/services/ServiceCitiesCard";
import ServiceDescriptionCard from "@/components/layouts/adminLayout/services/ServiceDescriptionCard";
import ServiceHeaderCard from "@/components/layouts/adminLayout/services/ServiceHeaderCard";
import ServiceSpecsPricingCard from "@/components/layouts/adminLayout/services/ServiceSpecsPricingCard";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import NextLink from "next/link";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";

const parseJsonIfNeeded = (val: any) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }
  return [];
};

export default function AdminServiceDetailsContent() {
  const params = useParams();
  const [service, setService] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { showSnackbar } = useSnackbarStore();

  useEffect(() => {
    const identifier = (params.slug || params.id) as string;
    if (!identifier) return;

    const fetchServiceDetails = async () => {
      try {
        setLoading(true);
        const response = await getServiceByIdAPI(identifier);
        let data = response?.data;
        while (data?.data && !data?.id) {
          data = data.data;
        }

        if (data?.id) {
          setService(data);
          if (data?.slug) {
            registerServiceSlugMapping(data.slug, data.id);
            if (/^\d+$/.test(String(identifier))) {
              window.history.replaceState(null, "", `/admin/services/${data.slug}`);
            }
          }
        } else {
          showSnackbar(
            response?.message || "Failed to fetch service details",
            "error"
          );
        }
      } catch (error) {
        console.error("Error fetching service:", error);
        showSnackbar("Error fetching service details", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchServiceDetails();
  }, [params.id, params.slug, showSnackbar]);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "50vh",
        }}
      >
        <CircularProgress sx={{ color: COLORS.PRIMARY }} />
      </Box>
    );
  }

  if (!service) {
    return (
      <Box sx={{ textAlign: "center", py: 10 }}>
        <Typography variant="h5" color="text.secondary">
          Service not found
        </Typography>
        <Button
          component={NextLink}
          href="/admin/services"
          sx={{ mt: 2, color: COLORS.PRIMARY }}
        >
          Back to Services
        </Button>
      </Box>
    );
  }

  const benefitsList = parseJsonIfNeeded(service.benefits);
  const citiesList = parseJsonIfNeeded(service.cities);
  const languagesList = parseJsonIfNeeded(service.languages);
  const languagesText = languagesList
    .map((lang: any) =>
      typeof lang === "string" ? lang : lang.name || lang.code || ""
    )
    .filter(Boolean)
    .join(", ");

  const backServicesHref =
    service.templeId || service.temple
      ? "/admin/services?type=temple"
      : service.isOffline
        ? "/admin/services?type=offline_pooja"
        : "/admin/services";

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5, md: 3 } }}>
      <AdminDetailsHeader
        title="Service Details"
        breadcrumbs={[
          { label: "Services", href: backServicesHref },
          { label: service.name || "Service Details" },
        ]}
        backHref={backServicesHref}
        backLabel="Back to Services"
      />

      <ServiceHeaderCard
        service={service}
        languagesList={languagesList}
        languagesText={languagesText}
      />

      <ServiceDescriptionCard
        description={service.description}
        benefitsList={benefitsList}
      />

      <ServiceCitiesCard citiesList={citiesList} />

      <ServiceSpecsPricingCard service={service} />
    </Box>
  );
}
