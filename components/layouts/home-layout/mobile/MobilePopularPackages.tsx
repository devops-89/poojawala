"use client";

import MobileServiceCard from "@/components/layouts/servicesLayout/mobile/MobileServiceCard";
import EmptyStateCard from "@/components/widgets/EmptyStateCard";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import { Box, Skeleton } from "@mui/material";
import { useRouter } from "next/navigation";
import React, { useCallback } from "react";
import { usePopularPackages } from "../popularPackages/usePopularPackages";
import MobileSectionHeader from "./MobileSectionHeader";

const MobilePopularPackages = () => {
  const router = useRouter();
  const { packages, loading } = usePopularPackages();

  const handleViewAll = useCallback(() => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("home_restore_section", "popular-packages");
    }
    router.push("/services");
  }, [router]);

  return (
    <Box component="section" id="popular-packages" sx={{ px: 2, pt: 3.5 }}>
      <MobileSectionHeader
        eyebrow="MOST BOOKED"
        title="Popular Pooja Packages"
        actionLabel={packages.length > 0 ? "View all" : undefined}
        onAction={handleViewAll}
      />

      {loading && packages.length === 0 ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {[1, 2, 3].map((item) => (
            <Skeleton
              key={item}
              variant="rounded"
              height={168}
              sx={{ borderRadius: "20px" }}
            />
          ))}
        </Box>
      ) : packages.length === 0 ? (
        <EmptyStateCard
          icon={<AutoAwesomeOutlinedIcon sx={{ fontSize: 32 }} />}
          title="No Pooja Packages Available"
          description="Currently, there are no active pooja packages available. Check back soon or request a custom ceremony!"
          actionText="Request Custom Pooja"
          actionHref="/sign-in"
        />
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.75 }}>
          {packages.map((pkg) => (
            <MobileServiceCard
              key={pkg.id}
              id={pkg.id}
              slug={pkg.slug}
              title={pkg.title}
              image={pkg.image}
              description={pkg.description}
              price={pkg.price}
              duration={pkg.duration}
              isOnline={pkg.isOnline}
              isOffline={pkg.isOffline}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default React.memo(MobilePopularPackages);
