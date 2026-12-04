"use client";
import CustomerHeader from "@/components/layouts/customerLayout/CustomerHeader";
import SocketProvider from "@/components/providers/SocketProvider";
import CustomerCartDrawer from "@/components/widgets/CustomerCartDrawer";
import RaiseTicketModal from "@/components/widgets/RaiseTicketModal";
import { Box } from "@mui/material";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

const hasValidCustomerSession = (): boolean => {
  if (typeof window === "undefined") return false;
  const userStr = sessionStorage.getItem("user");
  if (!userStr) return false;
  try {
    const userObj = JSON.parse(userStr);
    return String(userObj?.role || "").toUpperCase() === "CUSTOMER";
  } catch {
    return false;
  }
};

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const valid = hasValidCustomerSession();
      if (valid) {
        sessionStorage.setItem("activeRole", "CUSTOMER");
        sessionStorage.setItem("role", "CUSTOMER");
      }
      setIsAuthorized(valid);

      if (!valid) {
        router.replace("/sign-in");
      }
    };

    checkAuth();

    // Prevent browser back/forward cache (bfcache) from showing protected customer pages after logout
    const handlePageShow = () => {
      const valid = hasValidCustomerSession();
      setIsAuthorized(valid);
      if (!valid) {
        window.location.replace("/sign-in");
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [pathname, router]);

  if (!isAuthorized) {
    return null;
  }

  return (
    <SocketProvider>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          bgcolor: "#ffffff",
        }}
      >
        <React.Suspense fallback={null}>
          <CustomerHeader />
        </React.Suspense>

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 1.5, sm: 3, md: 4 },
            mt: { xs: "60px", md: "80px" },
            width: "100%",
            maxWidth: 1200,
            mx: "auto",
            boxSizing: "border-box",
          }}
        >
          {children}
        </Box>
        <RaiseTicketModal />
        <CustomerCartDrawer />
      </Box>
    </SocketProvider>
  );
}
