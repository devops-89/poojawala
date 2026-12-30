"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { sanitizeAdminSearchTerm } from "@/utils/helpers";

import {
  assignBookingAPI,
  getAllBookingsByAdminAPI,
  updateBookingStatusAPI,
} from "@/api/bookingControllers";
import { getPurohitsAPI } from "@/api/userControllers";
import { formatScheduledDateTime } from "@/utils/helpers";
import AdminDataTable, {
  Column,
} from "@/components/layouts/adminLayout/common/AdminDataTable";
import AdminPageHeader from "@/components/layouts/adminLayout/common/AdminPageHeader";
import AdminStatusSelect from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import BookingRefundDialog from "@/components/layouts/adminLayout/bookings/BookingRefundDialog";
import ConfirmStatusDialog from "@/components/widgets/ConfirmStatusDialog";
import { useSnackbarStore } from "@/stores/snackbarStore";
import AddIcon from "@mui/icons-material/Add";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import ReplayIcon from "@mui/icons-material/Replay";
import VisibilityIcon from "@mui/icons-material/Visibility";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CloseIcon from "@mui/icons-material/Close";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  Paper,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import AdminTableActionMenu from "../common/AdminTableActionMenu";
import React, { useEffect, useState } from "react";

const STATUS_TABS = [
  { id: "All Bookings", label: "All Bookings" },
  { id: "PENDING", label: "Pending" },
  { id: "ACCEPTED", label: "Accepted" },
  { id: "ENROUTE", label: "Enroute" },
  { id: "ARRIVED", label: "Arrived" },
  { id: "ONGOING", label: "Ongoing" },
  { id: "COMPLETED", label: "Completed" },
  { id: "CANCELLED", label: "Cancelled" },
];

import { useSocketStore } from "@/stores/socketStore";

import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";

export default function AdminBookingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPagination = getTablePaginationState("admin_bookings_state", {
    defaultStatus: "All Bookings",
    defaultLimit: 10,
    searchParams,
  });

  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialPagination.status);

  const modeFromUrl = searchParams.get("mode")?.toUpperCase();
  const [bookingMode, setBookingMode] = useState<"OFFLINE" | "ONLINE">(
    modeFromUrl === "ONLINE" || modeFromUrl === "OFFLINE"
      ? modeFromUrl
      : "OFFLINE",
  );

  // Sync booking mode if URL search param changes
  useEffect(() => {
    if (
      modeFromUrl &&
      (modeFromUrl === "ONLINE" || modeFromUrl === "OFFLINE") &&
      modeFromUrl !== bookingMode
    ) {
      setBookingMode(modeFromUrl);
      setPage(0);
    }
  }, [modeFromUrl]);

  const handleBookingModeChange = (
    _event: React.SyntheticEvent,
    newMode: "OFFLINE" | "ONLINE",
  ) => {
    if (newMode && newMode !== bookingMode) {
      setBookingMode(newMode);
      setPage(0);
    }
  };

  // Sync status filter if URL search param changes
  const statusFromUrl = searchParams.get("status");
  useEffect(() => {
    if (statusFromUrl && statusFromUrl !== statusFilter) {
      setStatusFilter(statusFromUrl);
      setPage(0);
    }
  }, [statusFromUrl]);

  const [assignTarget, setAssignTarget] = useState<string | number | null>(
    null,
  );
  const [selectedPurohit, setSelectedPurohit] = useState<string | number>("");

  const [page, setPage] = useState(initialPagination.page);
  const [rowsPerPage, setRowsPerPage] = useState(initialPagination.rowsPerPage);

  useEffect(() => {
    syncTablePagination(
      "admin_bookings_state",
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
  const [purohitsList, setPurohitsList] = useState<any[]>([]);
  const [isFetchingPurohits, setIsFetchingPurohits] = useState(false);
  const [assignTargetBooking, setAssignTargetBooking] = useState<any>(null);
  const [refundTargetBooking, setRefundTargetBooking] = useState<any>(null);
  const { showSnackbar } = useSnackbarStore();
  const refreshTrigger = useSocketStore((state) => state.refreshTrigger);

  const handleOpenAssignModal = async (bookingId: string | number) => {
    setAssignTarget(bookingId);
    const targetBooking = bookings.find((b: any) => b.id === bookingId);
    setAssignTargetBooking(targetBooking || null);
    setSelectedPurohit("");
    setPurohitsList([]);
    setIsFetchingPurohits(true);

    const isOnline =
      targetBooking?.bookingMode === "ONLINE" ||
      bookingMode === "ONLINE" ||
      Boolean(targetBooking?.service?.isOnline);

    const isOffline = !isOnline;

    const serviceId =
      targetBooking?.serviceId || targetBooking?.service?.id || undefined;

    try {
      const res = await getPurohitsAPI(
        1,
        100,
        undefined,
        "APPROVED",
        undefined,
        undefined,
        serviceId,
        isOnline ? true : undefined,
        isOffline ? true : undefined,
      );
      if (res.success) {
        let list = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
            ? res.data
            : [];

        if (isOnline) {
          list = list.filter((p: any) => {
            const prof = p.profile || p;
            if (prof.isOnlineAvailable !== undefined) {
              return Boolean(prof.isOnlineAvailable);
            }
            return true;
          });
        } else if (isOffline) {
          list = list.filter((p: any) => {
            const prof = p.profile || p;
            if (prof.isOfflineAvailable !== undefined) {
              return Boolean(prof.isOfflineAvailable);
            }
            return true;
          });
        }

        setPurohitsList(list);
      } else {
        setPurohitsList([]);
      }
    } catch (error) {
      console.error("Failed to fetch purohits:", error);
      showSnackbar("Failed to fetch purohits", "error");
      setPurohitsList([]);
    } finally {
      setIsFetchingPurohits(false);
    }
  };

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const cleanedSearch = sanitizeAdminSearchTerm(searchValue);
      const res = await getAllBookingsByAdminAPI(
        page + 1,
        rowsPerPage,
        statusFilter,
        cleanedSearch,
        "POOJA",
        bookingMode,
      );
      if (res.success) {
        let list = res.data.bookings || [];
        let total = res.data.pagination?.total || res.data.total || 0;

        if (cleanedSearch) {
          const q = cleanedSearch.toLowerCase();
          const filtered = list.filter((b: any) => {
            const idStr = String(b.id ?? "");
            const formattedId = `b-${idStr}`.toLowerCase();
            const custName = String(
              b.customer?.name ||
                b.customerName ||
                (b.user
                  ? `${b.user.firstName || ""} ${b.user.lastName || ""}`
                  : "") ||
                "",
            ).toLowerCase();
            const phone = String(
              b.customer?.phone || b.customerPhone || b.user?.phone || "",
            );
            const serviceName = String(
              b.service?.name || b.serviceName || "",
            ).toLowerCase();
            return (
              idStr.includes(q) ||
              formattedId.includes(q) ||
              custName.includes(q) ||
              phone.includes(q) ||
              serviceName.includes(q)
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
        showSnackbar(res.message || "Failed to fetch bookings", "error");
      }
    } catch (error: any) {
      showSnackbar(
        error.response?.data?.message || "Error fetching bookings",
        "error",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [
    page,
    rowsPerPage,
    statusFilter,
    searchValue,
    bookingMode,
    refreshTrigger,
  ]);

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

  const handleAssignPurohit = async () => {
    if (!assignTarget) return;

    if (!selectedPurohit) {
      showSnackbar("Please select a Purohit to assign", "error");
      return;
    }

    try {
      setIsLoading(true);
      const res = await assignBookingAPI(assignTarget, selectedPurohit);
      if (res.success) {
        showSnackbar("Purohit assigned successfully", "success");
        setAssignTarget(null);
        setSelectedPurohit("");
        fetchBookings();
      } else {
        showSnackbar(res.message || "Failed to assign purohit", "error");
      }
    } catch (error: any) {
      showSnackbar(
        error.response?.data?.message || "Error assigning purohit",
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
      width: "18%",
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
      label: "SERVICE",
      width: "20%",
      minWidth: 180,
      render: (booking) => {
        const serviceName =
          booking.service?.name ||
          booking.serviceName ||
          booking.title ||
          "Pooja Service";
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
      id: "purohit",
      label: "PUROHIT",
      width: "14%",
      minWidth: 130,
      render: (booking) => {
        const technicianName =
          (booking.purohit?.user?.firstName
            ? `${booking.purohit.user.firstName} ${booking.purohit.user.lastName || ""}`.trim()
            : null) ||
          (booking.purohit?.firstName
            ? `${booking.purohit.firstName} ${booking.purohit.lastName || ""}`.trim()
            : null) ||
          booking.purohit?.name ||
          "Unassigned";
        const technicianPhone =
          booking.purohit?.user?.phone || booking.purohit?.phone || "-";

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
      width: "16%",
      minWidth: 150,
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
      width: "11%",
      minWidth: 125,
      render: (booking) => {
        const refundAmt = Number(
          booking.totalRefund ??
            booking.totalrefund ??
            booking.totalRefundedAmount ??
            booking.refundedAmount ??
            0,
        );
        const isRefunded =
          String(booking.paymentStatus || "").toUpperCase() === "REFUNDED" ||
          refundAmt > 0;

        const displayAmount = Number(booking.priceBreakDown?.finalAmount ?? 0);

        return (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: 0.4,
            }}
          >
            <Typography
              sx={{
                fontWeight: 700,
                color: "#1e293b",
                fontFamily: FONTS.OUTFIT,
                fontSize: "13.5px",
              }}
            >
              {displayAmount > 0
                ? `₹${Math.round(displayAmount).toLocaleString("en-IN")}`
                : "-"}
            </Typography>
            {isRefunded && (
              <Chip
                label={
                  refundAmt > 0
                    ? `REFUNDED ₹${Math.round(refundAmt).toLocaleString("en-IN")}`
                    : "REFUNDED"
                }
                size="small"
                sx={{
                  height: 20,
                  fontSize: "10px",
                  fontWeight: 700,
                  fontFamily: FONTS.OUTFIT,
                  bgcolor: "#EDE9FE",
                  color: "#6D28D9",
                  border: "1px solid #DDD6FE",
                  "& .MuiChip-label": { px: 0.8 },
                }}
              />
            )}
          </Box>
        );
      },
    },
    {
      id: "status",
      label: "BOOKING STATUS",
      width: "11%",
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
          <AdminStatusSelect value={booking.status} readOnly size="small" />
        ),
    },
    {
      id: "partnerPayoutStatus",
      label: "PARTNER PAYOUT",
      width: "11%",
      minWidth: 115,
      render: (booking) => {
        const payoutStatus = String(
          booking.partnerPayoutStatus || "",
        ).toUpperCase();
        if (!payoutStatus) {
          return (
            <Typography
              sx={{
                fontSize: "13px",
                color: "#94a3b8",
                fontFamily: FONTS.OUTFIT,
              }}
            >
              -
            </Typography>
          );
        }
        return <AdminStatusSelect value={payoutStatus} readOnly size="small" />;
      },
    },
    {
      id: "actions",
      label: "ACTIONS",
      width: "8%",
      minWidth: 70,
      align: "center",
      render: (booking) => {
        const technicianName = booking.purohit?.user?.firstName
          ? `${booking.purohit.user.firstName} ${booking.purohit.user.lastName || ""}`
          : "Unassigned";
        const canAssign =
          technicianName === "Unassigned" && booking.status === "PENDING";
        const paymentStatusUpper = String(
          booking.paymentStatus || "",
        ).toUpperCase();
        const hasPaidAmount =
          Number(booking.paidAmount || 0) > 0 ||
          paymentStatusUpper === "PAID" ||
          paymentStatusUpper === "PARTIAL" ||
          (Array.isArray(booking.payments) &&
            booking.payments.some(
              (p: any) => String(p?.status || "").toUpperCase() === "PAID",
            ));
        const canRefund =
          String(booking.status || "").toUpperCase() === "CANCELLED" &&
          hasPaidAmount &&
          paymentStatusUpper !== "REFUNDED";

        return (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <AdminTableActionMenu
              actions={[
                {
                  label: "View Details",
                  icon: <VisibilityIcon fontSize="small" />,
                  href: `/admin/bookings/${booking.id}`,
                },
                canAssign && {
                  label: "Assign Purohit",
                  icon: <PersonAddIcon fontSize="small" />,
                  onClick: () => handleOpenAssignModal(booking.id),
                  color: "#2563eb",
                },
                canRefund && {
                  label: "Initiate Refund",
                  icon: <ReplayIcon fontSize="small" />,
                  onClick: () => setRefundTargetBooking(booking),
                  color: "#ea580c",
                },
              ]}
            />
          </Box>
        );
      },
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

    const technicianName =
      (booking.purohit?.user?.firstName
        ? `${booking.purohit.user.firstName} ${booking.purohit.user.lastName || ""}`.trim()
        : null) ||
      (booking.purohit?.firstName
        ? `${booking.purohit.firstName} ${booking.purohit.lastName || ""}`.trim()
        : null) ||
      booking.purohit?.name ||
      "Unassigned";
    const technicianPhone =
      booking.purohit?.user?.phone || booking.purohit?.phone || "-";

    const serviceName =
      booking.service?.name ||
      booking.serviceName ||
      booking.title ||
      "Pooja Service";

    const canAssign =
      technicianName === "Unassigned" && booking.status === "PENDING";

    const isOnline =
      booking.bookingMode === "ONLINE" ||
      bookingMode === "ONLINE" ||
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
        {/* Top Header: ID + Mode chip + Amount + Status */}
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
              label={isOnline ? "Online" : "Offline"}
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

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            {(() => {
              const mobileAmount = Number(
                booking.priceBreakDown?.finalAmount ?? 0,
              );
              const mobileRefundAmt = Number(
                booking.totalRefund ??
                  booking.totalrefund ??
                  booking.totalRefundedAmount ??
                  booking.refundedAmount ??
                  0,
              );
              const isMobileRefunded =
                String(booking.paymentStatus || "").toUpperCase() ===
                  "REFUNDED" || mobileRefundAmt > 0;
              return (
                <>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 800,
                      fontSize: "14px",
                      color: "#0F172A",
                    }}
                  >
                    {mobileAmount > 0
                      ? `₹${Math.round(mobileAmount).toLocaleString("en-IN")}`
                      : "-"}
                  </Typography>
                  {isMobileRefunded && (
                    <Chip
                      label={
                        mobileRefundAmt > 0
                          ? `REFUNDED ₹${Math.round(mobileRefundAmt).toLocaleString("en-IN")}`
                          : "REFUNDED"
                      }
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: "10px",
                        fontWeight: 700,
                        fontFamily: FONTS.OUTFIT,
                        bgcolor: "#EDE9FE",
                        color: "#6D28D9",
                        border: "1px solid #DDD6FE",
                        "& .MuiChip-label": { px: 0.8 },
                      }}
                    />
                  )}
                </>
              );
            })()}
            <AdminStatusSelect value={booking.status} readOnly size="small" />
            {booking.partnerPayoutStatus && (
              <AdminStatusSelect
                value={String(booking.partnerPayoutStatus).toUpperCase()}
                readOnly
                size="small"
              />
            )}
          </Box>
        </Box>

        {/* Service Name */}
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

        {/* Customer & Purohit Section */}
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
              Purohit:{" "}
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
            {technicianName !== "Unassigned" ? (
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "11.5px",
                  color: "#8C7A70",
                }}
              >
                {technicianPhone}
              </Typography>
            ) : canAssign ? (
              <Button
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenAssignModal(booking.id);
                }}
                sx={{
                  py: 0.2,
                  px: 1,
                  fontSize: "11px",
                  fontWeight: 700,
                  textTransform: "none",
                  bgcolor: "#FFF0E6",
                  color: COLORS.PRIMARY,
                  border: "1px solid #FFD4BC",
                  borderRadius: "6px",
                  minHeight: 22,
                  "&:hover": { bgcolor: "#FFE4D0" },
                }}
              >
                Assign Now
              </Button>
            ) : null}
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
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <AdminPageHeader
        title="Bookings"
        subtitle="Manage all service bookings"
        searchPlaceholder="Search by ID, Customer..."
        searchValue={searchValue}
        onSearchChange={(val) => {
          setSearchValue(val);
          setPage(0);
        }}
        actionButtonText="Add Booking"
        actionButtonHref="/admin/bookings/add"
        actionButtonIcon={<AddIcon />}
      />

      <Box sx={{ borderBottom: "1px solid #E2E8F0" }}>
        <Tabs
          value={bookingMode}
          onChange={handleBookingModeChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            minHeight: "44px",
            "& .MuiTab-root": {
              fontFamily: FONTS.PRIMARY,
              fontWeight: 600,
              fontSize: { xs: "13.5px", sm: "15px" },
              textTransform: "none",
              color: "#64748B",
              minHeight: "44px",
              px: { xs: 2, sm: 3 },
              "&.Mui-selected": {
                color: COLORS.PRIMARY,
              },
            },
            "& .MuiTabs-indicator": {
              bgcolor: COLORS.PRIMARY,
              height: "3px",
              borderRadius: "3px 3px 0 0",
            },
          }}
        >
          <Tab value="OFFLINE" label="Offline Bookings" />
          <Tab value="ONLINE" label="Online Bookings" />
        </Tabs>
      </Box>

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
        emptyMessage={
          bookingMode === "OFFLINE"
            ? "No offline bookings found matching your criteria."
            : "No online bookings found matching your criteria."
        }
      />

      {/* Assign Purohit Modal */}
      <Dialog
        open={Boolean(assignTarget)}
        onClose={() => {
          setAssignTarget(null);
          setAssignTargetBooking(null);
          setSelectedPurohit("");
          setPurohitsList([]);
        }}
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: { xs: "14px", sm: "16px" },
            p: 0,
            width: { xs: "calc(100% - 32px)", sm: 460 },
            maxWidth: 480,
            m: { xs: 2, sm: 3 },
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.12)",
            overflow: "hidden",
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            color: "#0F172A",
            fontSize: { xs: "16px", sm: "18px" },
            p: { xs: 2, sm: 2.5 },
            pb: 1.5,
            borderBottom: "1px solid #F1F5F9",
          }}
        >
          <span>Assign Purohit</span>
          <IconButton
            size="small"
            onClick={() => {
              setAssignTarget(null);
              setAssignTargetBooking(null);
              setSelectedPurohit("");
              setPurohitsList([]);
            }}
            sx={{
              color: "#94A3B8",
              p: 0.6,
              borderRadius: "8px",
              "&:hover": { color: "#1E293B", bgcolor: "#F1F5F9" },
            }}
          >
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </DialogTitle>

        <DialogContent
          sx={{
            p: { xs: 2, sm: 2.5 },
            "&.MuiDialogContent-root": {
              pt: { xs: "20px !important", sm: "24px !important" },
            },
          }}
        >
          <FormControl fullWidth size="small">
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: { xs: "12.5px", sm: "13px" },
                color: "#1E293B",
                mb: 0.6,
              }}
            >
              Select Purohit *
            </Typography>
            <Autocomplete
              size="small"
              loading={isFetchingPurohits}
              loadingText="Loading available approved purohits..."
              noOptionsText="No approved purohits found"
              slotProps={{
                paper: {
                  sx: {
                    borderRadius: "10px",
                    mt: 0.5,
                    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.1)",
                    border: "1px solid #E2E8F0",
                    "& .MuiAutocomplete-noOptions": {
                      fontSize: { xs: "12.5px", sm: "13px" },
                      fontFamily: FONTS.OUTFIT,
                      color: "#64748B",
                      py: 1.5,
                      px: 2,
                    },
                    "& .MuiAutocomplete-loading": {
                      fontSize: { xs: "12.5px", sm: "13px" },
                      fontFamily: FONTS.OUTFIT,
                      color: "#64748B",
                      py: 1.5,
                      px: 2,
                    },
                    "& .MuiAutocomplete-listbox": {
                      p: 0.5,
                      "& .MuiAutocomplete-option": {
                        fontSize: { xs: "13px", sm: "13.5px" },
                        fontFamily: FONTS.OUTFIT,
                        borderRadius: "6px",
                      },
                    },
                  },
                },
              }}
              options={purohitsList}
              isOptionEqualToValue={(option: any, val: any) =>
                option?.id === val?.id
              }
              getOptionLabel={(option: any) => {
                if (!option) return "";
                const fName = option.firstName || option.user?.firstName || "";
                const lName = option.lastName || option.user?.lastName || "";
                const phone = option.phone || option.user?.phone || "";
                const name =
                  `${fName} ${lName}`.trim() || `Purohit #${option.id}`;
                return phone ? `${name} (${phone})` : name;
              }}
              renderOption={(props, option: any) => {
                const fName = option.firstName || option.user?.firstName || "";
                const lName = option.lastName || option.user?.lastName || "";
                const phone = option.phone || option.user?.phone || "";
                const name =
                  `${fName} ${lName}`.trim() || `Purohit #${option.id}`;
                const prof = option.profile || option;
                const isOnlineAvail = Boolean(prof.isOnlineAvailable);
                const isOfflineAvail = Boolean(prof.isOfflineAvailable);
                const cityStr = prof.city || option.city || "";

                return (
                  <li {...props} key={option.id}>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        width: "100%",
                        py: 0.5,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography
                          sx={{
                            fontWeight: 600,
                            fontSize: "14px",
                            color: "#1e293b",
                            fontFamily: FONTS.OUTFIT,
                          }}
                        >
                          {name}
                        </Typography>
                        {phone && (
                          <Typography
                            sx={{
                              fontSize: "12px",
                              color: "#64748b",
                              fontFamily: FONTS.OUTFIT,
                            }}
                          >
                            {phone}
                          </Typography>
                        )}
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          gap: 1,
                          mt: 0.3,
                          alignItems: "center",
                        }}
                      >
                        {cityStr && (
                          <Typography
                            sx={{
                              fontSize: "11px",
                              color: "#94a3b8",
                              fontFamily: FONTS.OUTFIT,
                            }}
                          >
                            {cityStr}
                          </Typography>
                        )}
                        {isOnlineAvail && (
                          <Box
                            component="span"
                            sx={{
                              fontSize: "10px",
                              bgcolor: "#E0F2FE",
                              color: "#0369A1",
                              px: 0.8,
                              py: 0.1,
                              borderRadius: "4px",
                              fontWeight: 600,
                            }}
                          >
                            Online
                          </Box>
                        )}
                        {isOfflineAvail && (
                          <Box
                            component="span"
                            sx={{
                              fontSize: "10px",
                              bgcolor: "#FEF3C7",
                              color: "#92400E",
                              px: 0.8,
                              py: 0.1,
                              borderRadius: "4px",
                              fontWeight: 600,
                            }}
                          >
                            Offline
                          </Box>
                        )}
                      </Box>
                    </Box>
                  </li>
                );
              }}
              value={purohitsList.find((p) => p.id === selectedPurohit) || null}
              onChange={(_, newValue) => {
                setSelectedPurohit(newValue ? newValue.id : "");
              }}
              disabled={isFetchingPurohits}
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  placeholder="Search purohit by name, phone..."
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "10px",
                      height: { xs: "40px", sm: "42px" },
                      fontSize: { xs: "13px", sm: "13.5px" },
                      fontFamily: FONTS.OUTFIT,
                      bgcolor: "white",
                      "& fieldset": {
                        borderColor: "#CBD5E1",
                      },
                      "&:hover fieldset": {
                        borderColor: "#94A3B8",
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: COLORS.PRIMARY,
                      },
                      "& input": {
                        fontSize: { xs: "13px", sm: "13.5px" },
                        fontFamily: FONTS.OUTFIT,
                      },
                      "& input::placeholder": {
                        fontSize: { xs: "12.5px", sm: "13px" },
                        fontFamily: FONTS.OUTFIT,
                        color: "#94A3B8",
                        opacity: 1,
                      },
                    },
                  }}
                />
              )}
            />
          </FormControl>

          {!isFetchingPurohits && purohitsList.length === 0 && (
            <Alert
              severity="warning"
              icon={<InfoOutlinedIcon sx={{ fontSize: 18 }} />}
              sx={{
                mt: 2,
                borderRadius: "10px",
                bgcolor: "#FFFBEB",
                color: "#92400E",
                border: "1px solid #FDE68A",
                py: 1,
                px: 1.5,
                display: "flex",
                alignItems: "center",
                "& .MuiAlert-icon": {
                  color: "#D97706",
                  mr: 1.25,
                  p: 0,
                  display: "flex",
                  alignItems: "center",
                  my: "auto",
                },
                "& .MuiAlert-message": {
                  p: 0,
                  color: "#92400E",
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "12px", sm: "12.5px" },
                  lineHeight: 1.45,
                  my: "auto",
                },
              }}
            >
              No approved purohits are currently registered or available for{" "}
              <strong>
                {assignTargetBooking?.bookingMode === "ONLINE" ||
                bookingMode === "ONLINE"
                  ? "online bookings"
                  : "offline bookings"}
              </strong>
              .
            </Alert>
          )}
        </DialogContent>

        <DialogActions
          sx={{
            p: { xs: 2, sm: 2.5 },
            pt: 1.5,
            borderTop: "1px solid #F1F5F9",
            display: "flex",
            gap: 1.2,
            justifyContent: "flex-end",
          }}
        >
          <Button
            onClick={() => {
              setAssignTarget(null);
              setAssignTargetBooking(null);
              setSelectedPurohit("");
              setPurohitsList([]);
            }}
            sx={{
              color: "#64748B",
              textTransform: "none",
              fontWeight: 600,
              fontFamily: FONTS.OUTFIT,
              fontSize: "13px",
              borderRadius: "10px",
              border: "1px solid #E2E8F0",
              height: { xs: "38px", sm: "40px" },
              px: 2.2,
              width: { xs: "38%", sm: "auto" },
              "&:hover": { bgcolor: "#F8FAFC", borderColor: "#CBD5E1" },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAssignPurohit}
            disabled={isLoading || isFetchingPurohits || !selectedPurohit}
            variant="contained"
            sx={{
              background: COLORS.PRIMARY,
              color: "white",
              textTransform: "none",
              borderRadius: "10px",
              fontWeight: 700,
              fontSize: "13px",
              fontFamily: FONTS.OUTFIT,
              boxShadow: "none",
              height: { xs: "38px", sm: "40px" },
              px: 2.5,
              flex: { xs: 1, sm: "none" },
              "&:hover": { background: COLORS.PRIMARY_DARK, boxShadow: "none" },
              "&.Mui-disabled": {
                bgcolor: "#E2E8F0",
                color: "#94A3B8",
              },
            }}
          >
            {isLoading ? "Assigning..." : "Assign & Accept"}
          </Button>
        </DialogActions>
      </Dialog>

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

      <BookingRefundDialog
        open={Boolean(refundTargetBooking)}
        booking={refundTargetBooking}
        onClose={() => setRefundTargetBooking(null)}
        onSuccess={(refundData) => {
          setBookings((prev) =>
            prev.map((b) =>
              b.id === refundTargetBooking?.id
                ? {
                    ...b,
                    paymentStatus:
                      refundData?.bookingPaymentStatus || "REFUNDED",
                  }
                : b,
            ),
          );
        }}
      />
    </Box>
  );
}
