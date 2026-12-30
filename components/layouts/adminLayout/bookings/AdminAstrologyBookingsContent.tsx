"use client";
import React, { useEffect, useState } from "react";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import {
  sanitizeAdminSearchTerm,
  formatScheduledDateTime,
} from "@/utils/helpers";

import {
  getAllBookingsByAdminAPI,
  updateBookingStatusAPI,
} from "@/api/bookingControllers";
import AdminDataTable, {
  Column,
} from "@/components/layouts/adminLayout/common/AdminDataTable";
import AdminPageHeader from "@/components/layouts/adminLayout/common/AdminPageHeader";
import AdminStatusSelect from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import ConfirmStatusDialog from "@/components/widgets/ConfirmStatusDialog";
import { useSnackbarStore } from "@/stores/snackbarStore";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Box, Typography, Paper, Chip } from "@mui/material";
import { useSearchParams, useRouter } from "next/navigation";
import AdminTableActionMenu from "../common/AdminTableActionMenu";
import { useSocketStore } from "@/stores/socketStore";
import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";

const STATUS_TABS = [
  { id: "All Bookings", label: "All Bookings" },
  { id: "PENDING", label: "Pending" },
  { id: "ACCEPTED", label: "Accepted" },
  { id: "COMPLETED", label: "Completed" },
  { id: "CANCELLED", label: "Cancelled" },
];

export default function AdminAstrologyBookingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPagination = getTablePaginationState(
    "admin_astrology_bookings_state",
    {
      defaultStatus: "All Bookings",
      defaultLimit: 10,
      searchParams,
    },
  );

  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialPagination.status);
  const [page, setPage] = useState(initialPagination.page);
  const [rowsPerPage, setRowsPerPage] = useState(initialPagination.rowsPerPage);

  useEffect(() => {
    syncTablePagination(
      "admin_astrology_bookings_state",
      { page, rowsPerPage, status: statusFilter },
      { defaultStatus: "All Bookings", defaultLimit: 10 },
    );
  }, [statusFilter, page, rowsPerPage]);

  const [bookings, setBookings] = useState<any[]>([]);
  const [totalBookings, setTotalBookings] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmStatusChange, setConfirmStatusChange] = useState<{
    id: string | number;
    status: string;
  } | null>(null);
  const { showSnackbar } = useSnackbarStore();
  const refreshTrigger = useSocketStore((state) => state.refreshTrigger);

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const cleanedSearch = sanitizeAdminSearchTerm(searchValue);
      const res = await getAllBookingsByAdminAPI(
        page + 1,
        rowsPerPage,
        statusFilter,
        cleanedSearch,
        "ASTROLOGY",
      );
      if (res.success) {
        let list = res.data.bookings || [];
        let total = res.data.pagination?.total || res.data.total || 0;

        if (cleanedSearch) {
          const q = cleanedSearch.toLowerCase();
          const filtered = list.filter((b: any) => {
            const idStr = String(b.id ?? "");
            const formattedId = `b-${idStr}`.toLowerCase();
            const astFormattedId = `ast-${idStr}`.toLowerCase();
            const custName = String(
              b.customer?.name ||
                (b.customer?.firstName
                  ? `${b.customer.firstName} ${b.customer.lastName || ""}`.trim()
                  : "") ||
                (b.user
                  ? `${b.user.firstName || ""} ${b.user.lastName || ""}`.trim()
                  : "") ||
                b.customerName ||
                "",
            ).toLowerCase();
            const phone = String(
              b.customer?.phone || b.customerPhone || b.user?.phone || "",
            );
            const serviceName = String(
              b.service?.name || b.serviceName || b.title || "",
            ).toLowerCase();
            const astro =
              b.astrologer || b.astrologerProfile?.user || b.purohit;
            const astroName = String(
              (astro?.user?.firstName
                ? `${astro.user.firstName} ${astro.user.lastName || ""}`.trim()
                : "") ||
                (astro?.firstName
                  ? `${astro.firstName} ${astro.lastName || ""}`.trim()
                  : "") ||
                astro?.name ||
                astro?.username ||
                "",
            ).toLowerCase();

            return (
              idStr.includes(q) ||
              formattedId.includes(q) ||
              astFormattedId.includes(q) ||
              custName.includes(q) ||
              phone.includes(q) ||
              serviceName.includes(q) ||
              astroName.includes(q)
            );
          });
          if (filtered.length < list.length) {
            list = filtered;
            total = filtered.length;
          }
        }

        setBookings(list);
        setTotalBookings(total);
      } else {
        showSnackbar(
          res.message || "Failed to fetch astrology bookings",
          "error",
        );
      }
    } catch (error: any) {
      showSnackbar(
        error.response?.data?.message || "Error fetching astrology bookings",
        "error",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [page, rowsPerPage, statusFilter, searchValue, refreshTrigger]);

  const confirmUpdateStatus = async () => {
    if (!confirmStatusChange) return;
    try {
      setIsLoading(true);
      const res = await updateBookingStatusAPI(
        confirmStatusChange.id,
        confirmStatusChange.status,
      );
      if (res.success) {
        showSnackbar("Booking status updated successfully", "success");
        setConfirmStatusChange(null);
        fetchBookings();
      } else {
        showSnackbar(res.message || "Failed to update status", "error");
      }
    } catch (error: any) {
      showSnackbar(
        error.response?.data?.message || "Error updating status",
        "error",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const columns: Column<any>[] = [
    {
      id: "id",
      label: "BOOKING ID",
      width: "11%",
      minWidth: 100,
      render: (booking) => (
        <Typography
          sx={{
            fontWeight: 700,
            color: COLORS.PRIMARY,
            fontFamily: FONTS.OUTFIT,
            fontSize: "13.5px",
            "&:hover": { textDecoration: "underline" },
          }}
        >
          B-{booking.id}
        </Typography>
      ),
    },
    {
      id: "customer",
      label: "CUSTOMER DETAILS",
      width: "20%",
      minWidth: 160,
      render: (booking) => {
        const customerName =
          booking.customer?.name ||
          (booking.customer?.firstName
            ? `${booking.customer.firstName} ${booking.customer.lastName || ""}`.trim()
            : null) ||
          (booking.user
            ? `${booking.user.firstName || ""} ${booking.user.lastName || ""}`.trim()
            : null) ||
          booking.customerName ||
          "Unknown";
        const customerPhone =
          booking.customer?.phone ||
          booking.user?.phone ||
          booking.customerPhone ||
          "-";

        return (
          <Box>
            <Typography
              sx={{
                fontWeight: 700,
                color: "#1e293b",
                fontFamily: FONTS.OUTFIT,
                fontSize: "13.5px",
              }}
            >
              {customerName}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "#64748b",
                fontFamily: FONTS.OUTFIT,
                fontSize: "12px",
              }}
            >
              {customerPhone}
            </Typography>
          </Box>
        );
      },
    },
    {
      id: "service",
      label: "CONSULTATION",
      width: "18%",
      minWidth: 160,
      render: (booking) => {
        const serviceName =
          booking.service?.name ||
          booking.serviceName ||
          booking.title ||
          "Astrology Consultation";

        return (
          <Typography
            sx={{
              color: "#1e293b",
              fontFamily: FONTS.OUTFIT,
              fontWeight: 600,
              fontSize: "13.5px",
            }}
          >
            {serviceName}
          </Typography>
        );
      },
    },
    {
      id: "astrologer",
      label: "ASTROLOGER",
      width: "17%",
      minWidth: 150,
      render: (booking) => {
        const astro =
          booking.astrologer ||
          booking.astrologerProfile?.user ||
          booking.purohit;
        const technicianName =
          (astro?.user?.firstName
            ? `${astro.user.firstName} ${astro.user.lastName || ""}`.trim()
            : null) ||
          (astro?.firstName
            ? `${astro.firstName} ${astro.lastName || ""}`.trim()
            : null) ||
          astro?.name ||
          astro?.username ||
          "Unassigned";
        const technicianPhone = astro?.phone || astro?.user?.phone || "-";

        if (technicianName === "Unassigned") {
          return (
            <Typography
              sx={{
                color: "#f59e0b",
                fontStyle: "italic",
                fontFamily: FONTS.OUTFIT,
                fontSize: "13px",
              }}
            >
              Unassigned
            </Typography>
          );
        }
        return (
          <Box>
            <Typography
              sx={{
                fontWeight: 600,
                color: "#1e293b",
                fontFamily: FONTS.OUTFIT,
                fontSize: "13.5px",
              }}
            >
              {technicianName}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "#64748b",
                fontFamily: FONTS.OUTFIT,
                fontSize: "12px",
              }}
            >
              {technicianPhone}
            </Typography>
          </Box>
        );
      },
    },
    {
      id: "date",
      label: "BOOKING DATE",
      width: "15%",
      minWidth: 140,
      render: (booking) => (
        <Typography
          sx={{
            color: "#64748b",
            fontFamily: FONTS.OUTFIT,
            fontSize: "13px",
          }}
        >
          {booking.scheduledAt
            ? formatScheduledDateTime(booking.scheduledAt)
            : booking.createdAt
              ? new Date(booking.createdAt).toLocaleDateString()
              : "-"}
        </Typography>
      ),
    },
    {
      id: "amount",
      label: "AMOUNT",
      width: "9%",
      minWidth: 85,
      render: (booking) => (
        <Typography
          sx={{
            fontWeight: 700,
            color: "#1e293b",
            fontFamily: FONTS.OUTFIT,
            fontSize: "13.5px",
          }}
        >
          {booking.finalAmount
            ? `₹${Math.round(Number(booking.finalAmount)).toLocaleString("en-IN")}`
            : "-"}
        </Typography>
      ),
    },
    {
      id: "status",
      label: "STATUS",
      width: "12%",
      minWidth: 120,
      render: (booking) =>
        booking.status === "PENDING" ? (
          <AdminStatusSelect
            value={booking.status}
            size="small"
            options={[
              { value: "PENDING", label: "Pending" },
              { value: "CANCELLED", label: "Cancel Booking" },
            ]}
            onChange={(newStatus) =>
              setConfirmStatusChange({ id: booking.id, status: newStatus })
            }
          />
        ) : (
          <AdminStatusSelect
            value={booking.status || "ACCEPTED"}
            readOnly
            size="small"
          />
        ),
    },
    {
      id: "actions",
      label: "ACTIONS",
      width: "6%",
      minWidth: 60,
      align: "center",
      render: (booking) => (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <AdminTableActionMenu
            actions={[
              {
                label: "View Details",
                icon: <VisibilityIcon fontSize="small" />,
                href: `/admin/bookings/${booking.id}`,
              },
            ]}
          />
        </Box>
      ),
    },
  ];

  const renderMobileBookingCard = (booking: any) => {
    const customerName =
      booking.customer?.name ||
      (booking.customer?.firstName
        ? `${booking.customer.firstName} ${booking.customer.lastName || ""}`.trim()
        : null) ||
      (booking.user
        ? `${booking.user.firstName || ""} ${booking.user.lastName || ""}`.trim()
        : null) ||
      booking.customerName ||
      "Unknown";
    const customerPhone =
      booking.customer?.phone ||
      booking.user?.phone ||
      booking.customerPhone ||
      "-";

    const astro =
      booking.astrologer || booking.astrologerProfile?.user || booking.purohit;
    const technicianName =
      (astro?.user?.firstName
        ? `${astro.user.firstName} ${astro.user.lastName || ""}`.trim()
        : null) ||
      (astro?.firstName
        ? `${astro.firstName} ${astro.lastName || ""}`.trim()
        : null) ||
      astro?.name ||
      astro?.username ||
      "Unassigned";
    const technicianPhone = astro?.phone || astro?.user?.phone || "-";

    const serviceName =
      booking.service?.name ||
      booking.serviceName ||
      booking.title ||
      "Astrology Consultation";

    const isOnline =
      booking.bookingMode === "ONLINE" ||
      booking.bookingType === "ASTROLOGY" ||
      Boolean(booking.service?.isOnline);

    return (
      <Paper
        key={booking.id}
        elevation={0}
        onClick={() => router.push(`/admin/bookings/${booking.id}`)}
        sx={{
          p: { xs: 1.8, sm: 2 },
          borderRadius: "16px",
          bgcolor: "#FFFFFF",
          border: "1.5px solid #EFEAE3",
          boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
          display: "flex",
          flexDirection: "column",
          gap: 1.2,
          cursor: "pointer",
          transition: "all 0.2s ease",
          "&:active": { transform: "scale(0.99)", bgcolor: "#FAF8F5" },
        }}
      >
        {/* Top Header: ID + Badge + Amount + Status */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                fontSize: "14px",
                color: COLORS.PRIMARY,
              }}
            >
              B-{booking.id}
            </Typography>
            <Chip
              label={isOnline ? "Online" : "Consultation"}
              size="small"
              sx={{
                height: 20,
                fontSize: "10.5px",
                fontWeight: 700,
                fontFamily: FONTS.OUTFIT,
                bgcolor: isOnline ? "#E0F2FE" : "#FFF7ED",
                color: isOnline ? "#0284C7" : "#EA580C",
                border: isOnline ? "1px solid #BAE6FD" : "1px solid #FFEDD5",
              }}
            />
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                fontSize: "14px",
                color: "#0F172A",
              }}
            >
              {booking.finalAmount
                ? `₹${Math.round(Number(booking.finalAmount)).toLocaleString("en-IN")}`
                : "-"}
            </Typography>
            <AdminStatusSelect
              value={booking.status || "ACCEPTED"}
              readOnly
              size="small"
            />
          </Box>
        </Box>

        {/* Consultation / Service Name */}
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 700,
            fontSize: "15px",
            color: "#0F172A",
            lineHeight: 1.25,
          }}
        >
          {serviceName}
        </Typography>

        {/* Customer & Astrologer Section */}
        <Box
          sx={{
            bgcolor: "#FAF8F5",
            p: 1.2,
            borderRadius: "10px",
            border: "1px solid #F0ECE4",
            display: "flex",
            flexDirection: "column",
            gap: 0.6,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "12px",
            }}
          >
            <Typography
              sx={{
                fontFamily: FONTS.PRIMARY,
                fontSize: "12px",
                color: "#64748B",
              }}
            >
              Customer:{" "}
              <strong style={{ color: "#1E293B" }}>{customerName}</strong>
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "11.5px",
                color: "#8C7A70",
              }}
            >
              {customerPhone}
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "12px",
            }}
          >
            <Typography
              sx={{
                fontFamily: FONTS.PRIMARY,
                fontSize: "12px",
                color: "#64748B",
              }}
            >
              Astrologer:{" "}
              <strong
                style={{
                  color:
                    technicianName === "Unassigned" ? "#ED6C02" : "#1E293B",
                  fontStyle:
                    technicianName === "Unassigned" ? "italic" : "normal",
                }}
              >
                {technicianName}
              </strong>
            </Typography>
            {technicianName !== "Unassigned" && (
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "11.5px",
                  color: "#8C7A70",
                }}
              >
                {technicianPhone}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Footer: Date & Details action */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pt: 0.2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.6 }}>
            <AccessTimeIcon sx={{ fontSize: 13, color: "#94A3B8" }} />
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12px",
                color: "#64748B",
              }}
            >
              {booking.scheduledAt
                ? formatScheduledDateTime(booking.scheduledAt)
                : booking.createdAt
                  ? new Date(booking.createdAt).toLocaleDateString()
                  : "-"}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12px",
                fontWeight: 700,
                color: COLORS.PRIMARY,
              }}
            >
              View Details
            </Typography>
            <ArrowForwardIcon sx={{ fontSize: 14, color: COLORS.PRIMARY }} />
          </Box>
        </Box>
      </Paper>
    );
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: 2, sm: 2.5, md: 3 },
      }}
    >
      <AdminPageHeader
        title="Astrology Bookings"
        subtitle="Manage all astrology consultation bookings, details, and statuses."
        searchPlaceholder="Search by ID, Customer, Astrologer..."
        searchValue={searchValue}
        onSearchChange={(val: string) => {
          setSearchValue(val);
          setPage(0);
        }}
        actionButtonText="Add Booking"
        actionButtonHref="/admin/astrology-bookings/add"
        actionButtonIcon={<AddIcon />}
      />

      <AdminDataTable
        columns={columns}
        data={bookings}
        isLoading={isLoading}
        totalCount={totalBookings}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(newRows) => {
          setRowsPerPage(newRows);
          setPage(0);
        }}
        tabs={STATUS_TABS}
        activeTab={statusFilter}
        onTabChange={(tab) => {
          setStatusFilter(tab);
          setPage(0);
        }}
        renderMobileCard={renderMobileBookingCard}
        keyExtractor={(booking) => booking.id}
        getRowHref={(booking) => `/admin/bookings/${booking.id}`}
        emptyMessage="No astrology bookings found matching your criteria."
        minWidth={1050}
      />

      <ConfirmStatusDialog
        open={Boolean(confirmStatusChange)}
        title="Confirm Status Change"
        itemName={
          confirmStatusChange
            ? `Booking B-${confirmStatusChange.id}`
            : undefined
        }
        newStatus={confirmStatusChange?.status}
        onClose={() => setConfirmStatusChange(null)}
        onConfirm={confirmUpdateStatus}
        loading={isLoading}
      />
    </Box>
  );
}
