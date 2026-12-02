"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import { getCompletedBookingsAPI } from "@/api/bookingControllers";
import AdminDataTable, {
  Column,
} from "@/components/layouts/adminLayout/common/AdminDataTable";
import AdminPageHeader from "@/components/layouts/adminLayout/common/AdminPageHeader";
import AdminTableActionMenu from "@/components/layouts/adminLayout/common/AdminTableActionMenu";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { sanitizeAdminSearchTerm } from "@/utils/helpers";
import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Box, Chip, Paper, Tab, Tabs, Typography } from "@mui/material";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

const getPartnerName = (item: any): string =>
  (item.astrologer
    ? item.astrologer.user
      ? `${item.astrologer.user.firstName || ""} ${item.astrologer.user.lastName || ""}`.trim()
      : `${item.astrologer.firstName || item.astrologer.name || ""} ${item.astrologer.lastName || ""}`.trim()
    : null) ||
  (item.purohit?.user
    ? `${item.purohit.user.firstName || ""} ${item.purohit.user.lastName || ""}`.trim()
    : item.purohit?.firstName
      ? `${item.purohit.firstName || ""} ${item.purohit.lastName || ""}`.trim()
      : item.partner?.user
        ? `${item.partner.user.firstName || ""} ${item.partner.user.lastName || ""}`.trim()
        : null) ||
  "Unknown";

const getPayoutAmountFormatted = (item: any): string => {
  const rawPayout =
    item.partnerPayoutAmount !== null &&
    item.partnerPayoutAmount !== undefined &&
    item.partnerPayoutAmount !== "" &&
    item.partnerPayoutAmount !== "0.00"
      ? item.partnerPayoutAmount
      : item.priceBreakDown?.astrologerPayout !== null &&
          item.priceBreakDown?.astrologerPayout !== undefined
        ? item.priceBreakDown.astrologerPayout
        : item.astrologerProfile?.astrologerPayout !== null &&
            item.astrologerProfile?.astrologerPayout !== undefined
          ? item.astrologerProfile.astrologerPayout
          : item.astrologer?.astrologerProfile?.astrologerPayout !== null &&
              item.astrologer?.astrologerProfile?.astrologerPayout !== undefined
            ? item.astrologer.astrologerProfile.astrologerPayout
            : item.purohitPayoutAmount || item.finalAmount || "0";

  const num = Number(rawPayout);
  if (isNaN(num)) return `₹${rawPayout}`;
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const getPayoutStatusValue = (item: any): string =>
  item.partnerPayoutStatus ||
  item.purohitPayoutStatus ||
  item.astrologerPayoutStatus ||
  item.payoutStatus ||
  "PENDING";

const renderCompactStatusChip = (statusRaw?: string) => {
  const st = String(statusRaw || "PENDING").toUpperCase();
  const isSuccess =
    st === "COMPLETED" || st === "PAID" || st === "SUCCESS" || st === "SETTLED";
  const isPending = st === "PENDING" || st === "INITIATED";

  const palette = isSuccess
    ? { bgcolor: "#DCFCE7", color: "#15803D" }
    : isPending
      ? { bgcolor: "#FEF3C7", color: "#B45309" }
      : { bgcolor: "#F1F5F9", color: "#475569" };

  return (
    <Chip
      label={st}
      size="small"
      sx={{
        ...palette,
        fontWeight: 700,
        fontFamily: FONTS.OUTFIT,
        fontSize: "10.5px",
        height: 20,
        borderRadius: "6px",
        "& .MuiChip-label": { px: 1 },
      }}
    />
  );
};

export default function AdminBookingSettlementsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { showSnackbar } = useSnackbarStore();

  const [bookingType, setBookingType] = useState<"POOJA" | "ASTROLOGY">(() => {
    const typeParam = searchParams.get("type")?.toUpperCase();
    return typeParam === "ASTROLOGY" ? "ASTROLOGY" : "POOJA";
  });

  const initialPagination = getTablePaginationState(
    "admin_booking_settlements_state",
    { defaultLimit: 10 },
  );

  const [page, setPage] = useState(initialPagination.page);
  const [rowsPerPage, setRowsPerPage] = useState(initialPagination.rowsPerPage);
  const [searchTerm, setSearchTerm] = useState("");
  const [settlements, setSettlements] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const typeParam = searchParams.get("type")?.toUpperCase();
    const resolved: "POOJA" | "ASTROLOGY" =
      typeParam === "ASTROLOGY" ? "ASTROLOGY" : "POOJA";
    if (resolved !== bookingType) {
      setBookingType(resolved);
    }
  }, [searchParams, bookingType]);

  const handleBookingTypeChange = (newType: "POOJA" | "ASTROLOGY") => {
    if (newType === bookingType) return;
    setBookingType(newType);
    setPage(0);
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (newType === "POOJA") {
        params.delete("type");
      } else {
        params.set("type", newType);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }
  };

  const fetchSettlements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getCompletedBookingsAPI(
        page + 1,
        rowsPerPage,
        bookingType,
      );
      if (res.success && res.data?.bookings) {
        setSettlements(res.data.bookings);
        setTotalCount(
          res.data.meta?.total ||
            res.data.pagination?.total ||
            res.data.bookings.length,
        );
      } else {
        setSettlements([]);
        setTotalCount(0);
      }
    } catch (err: any) {
      console.error("Failed to fetch settlements:", err);
      showSnackbar(
        err.response?.data?.message || "Failed to fetch bookings for payout",
        "error",
      );
      setSettlements([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, bookingType, showSnackbar]);

  useEffect(() => {
    fetchSettlements();
  }, [fetchSettlements]);

  useEffect(() => {
    syncTablePagination(
      "admin_booking_settlements_state",
      { page, rowsPerPage },
      { defaultLimit: 10 },
    );
  }, [page, rowsPerPage]);

  const filteredSettlements = useMemo(() => {
    const cleaned = sanitizeAdminSearchTerm(searchTerm).toLowerCase();
    if (!cleaned) return settlements;
    return settlements.filter((item) => {
      const idStr = `b-${item.id ?? ""}`;
      const partner = getPartnerName(item).toLowerCase();
      const serviceName = String(item.service?.name || "").toLowerCase();
      const payStatus = String(item.paymentStatus || "").toLowerCase();
      const payoutStatus = getPayoutStatusValue(item).toLowerCase();
      return (
        idStr.includes(cleaned) ||
        String(item.id ?? "").includes(cleaned) ||
        partner.includes(cleaned) ||
        serviceName.includes(cleaned) ||
        payStatus.includes(cleaned) ||
        payoutStatus.includes(cleaned)
      );
    });
  }, [settlements, searchTerm]);

  const columns: Column[] = useMemo(() => {
    const cols: Column[] = [
      {
        id: "bookingId",
        label: "BOOKING ID",
        width: "12%",
        minWidth: 100,
        render: (item: any) => (
          <Typography
            sx={{
              fontWeight: 700,
              color: COLORS.PRIMARY,
              fontFamily: FONTS.OUTFIT,
              fontSize: "13.5px",
              whiteSpace: "nowrap",
            }}
          >
            B-{item.id}
          </Typography>
        ),
      },
      {
        id: "partnerName",
        label: bookingType === "ASTROLOGY" ? "ASTROLOGER NAME" : "PARTNER NAME",
        width: bookingType === "POOJA" ? "18%" : "24%",
        minWidth: 150,
        render: (item: any) => (
          <Typography
            noWrap
            sx={{
              fontWeight: 700,
              color: "#1E293B",
              fontFamily: FONTS.OUTFIT,
              fontSize: "13.5px",
            }}
          >
            {getPartnerName(item)}
          </Typography>
        ),
      },
    ];

    if (bookingType === "POOJA") {
      cols.push({
        id: "serviceName",
        label: "SERVICE NAME",
        width: "18%",
        minWidth: 150,
        render: (item: any) => (
          <Typography
            noWrap
            sx={{
              color: "#64748B",
              fontFamily: FONTS.OUTFIT,
              fontWeight: 500,
              fontSize: "13.5px",
            }}
          >
            {item.service?.name || "Unknown"}
          </Typography>
        ),
      });
    }

    cols.push(
      {
        id: "payoutAmount",
        label: "PAYOUT AMOUNT",
        width: "13%",
        minWidth: 120,
        render: (item: any) => (
          <Typography
            sx={{
              fontWeight: 800,
              color: "#0F172A",
              fontFamily: FONTS.OUTFIT,
              fontSize: "14px",
              whiteSpace: "nowrap",
            }}
          >
            {getPayoutAmountFormatted(item)}
          </Typography>
        ),
      },
      {
        id: "bookingStatus",
        label: "BOOKING STATUS",
        width: "13%",
        minWidth: 120,
        render: (item: any) => renderCompactStatusChip(item.status),
      },
      {
        id: "paymentStatus",
        label: "PAYMENT STATUS",
        width: "13%",
        minWidth: 120,
        render: (item: any) =>
          renderCompactStatusChip(item.paymentStatus || "PENDING"),
      },
      {
        id: "payoutStatus",
        label:
          bookingType === "ASTROLOGY"
            ? "PAYOUT STATUS"
            : "PARTNER PAYOUT STATUS",
        width: "14%",
        minWidth: 135,
        render: (item: any) =>
          renderCompactStatusChip(getPayoutStatusValue(item)),
      },
      {
        id: "actions",
        label: "ACTIONS",
        width: "6%",
        minWidth: 70,
        align: "right",
        render: (item: any) => (
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <AdminTableActionMenu
              actions={[
                {
                  label: "View Booking",
                  icon: <VisibilityIcon fontSize="small" />,
                  href: `/admin/bookings/${item.id}`,
                },
              ]}
            />
          </Box>
        ),
      },
    );

    return cols;
  }, [bookingType]);

  const renderMobileSettlementCard = (item: any, index: number) => {
    const partnerName = getPartnerName(item);
    const serviceName = item.service?.name || "Unknown";
    const payoutAmount = getPayoutAmountFormatted(item);
    const payoutStatus = getPayoutStatusValue(item);

    return (
      <Paper
        key={item.id ?? index}
        elevation={0}
        onClick={() => router.push(`/admin/bookings/${item.id}`)}
        sx={{
          p: 1.8,
          borderRadius: "14px",
          border: "1px solid #EFEAE3",
          bgcolor: "#FFFFFF",
          boxShadow: "0 1px 4px rgba(44, 24, 16, 0.04)",
          cursor: "pointer",
          display: "flex",
          flexDirection: "column",
          gap: 1.3,
          transition: "all 0.2s ease",
          "&:hover": {
            borderColor: "#E2D9CC",
            boxShadow: "0 4px 12px rgba(44, 24, 16, 0.08)",
          },
        }}
      >
        {/* Top Row: Booking ID + Booking Status on Left, Actions on Right */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.85,
              flexWrap: "wrap",
              minWidth: 0,
            }}
          >
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "13px",
                color: COLORS.PRIMARY,
                whiteSpace: "nowrap",
              }}
            >
              B-{item.id}
            </Typography>
            {renderCompactStatusChip(item.status)}
          </Box>

          <Box onClick={(e) => e.stopPropagation()} sx={{ flexShrink: 0 }}>
            <AdminTableActionMenu
              actions={[
                {
                  label: "View Booking",
                  icon: <VisibilityIcon fontSize="small" />,
                  href: `/admin/bookings/${item.id}`,
                },
              ]}
            />
          </Box>
        </Box>

        {/* Middle Row: Partner Name + Service Name on Left, Payout Amount on Right */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
          }}
        >
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              noWrap
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "14px",
                color: "#1E293B",
                lineHeight: 1.3,
              }}
            >
              {partnerName}
            </Typography>
            {bookingType === "POOJA" && (
              <Typography
                noWrap
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "12px",
                  color: "#64748B",
                  mt: 0.2,
                }}
              >
                {serviceName}
              </Typography>
            )}
          </Box>

          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              fontSize: "14.5px",
              color: "#0F172A",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {payoutAmount}
          </Typography>
        </Box>

        {/* Bottom Info Grid: Payment Status & Partner Payout Status */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
            gap: 1,
            bgcolor: "#FAF8F5",
            p: 1.2,
            borderRadius: "10px",
            border: "1px solid #F0ECE4",
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "10.5px",
                color: "#94A3B8",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                mb: 0.4,
              }}
            >
              Payment Status
            </Typography>
            {renderCompactStatusChip(item.paymentStatus || "PENDING")}
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "10.5px",
                color: "#94A3B8",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                mb: 0.4,
              }}
            >
              {bookingType === "ASTROLOGY" ? "Payout Status" : "Partner Payout"}
            </Typography>
            {renderCompactStatusChip(payoutStatus)}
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
      {/* Page Header */}
      <AdminPageHeader
        title="Bookings For Payout"
        subtitle={`View completed bookings and process ${bookingType === "ASTROLOGY" ? "astrologer" : "purohit"} payouts`}
        searchPlaceholder="Search Booking ID, Partner, Service..."
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        actionButtonText="Refresh Data"
        actionButtonIcon={<RefreshIcon />}
        onActionButtonClick={fetchSettlements}
      />

      {/* Booking Type Tabs */}
      <Box sx={{ borderBottom: "1px solid #E2E8F0" }}>
        <Tabs
          value={bookingType}
          onChange={(_, val) => handleBookingTypeChange(val)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            "& .MuiTabs-scrollButtons": {
              display: { xs: "none", sm: "inline-flex" },
            },
            "& .MuiTab-root": {
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: { xs: "13.5px", sm: "15px" },
              textTransform: "none",
              color: "#64748B",
              minHeight: { xs: "44px", sm: "48px" },
              px: { xs: 2, sm: 3 },
              whiteSpace: "nowrap",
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
          <Tab value="POOJA" label="Pooja Bookings" />
          <Tab value="ASTROLOGY" label="Astrology Bookings" />
        </Tabs>
      </Box>

      {/* Responsive Table / Mobile Cards */}
      <AdminDataTable
        columns={columns}
        data={filteredSettlements}
        isLoading={loading}
        totalCount={searchTerm.trim() ? filteredSettlements.length : totalCount}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => {
          setRowsPerPage(newLimit);
          setPage(0);
        }}
        minWidth={bookingType === "POOJA" ? 960 : 840}
        keyExtractor={(item, idx) => item.id ?? `settlement-${idx}`}
        getRowHref={(item) => `/admin/bookings/${item.id}`}
        renderMobileCard={renderMobileSettlementCard}
        emptyMessage={`No completed ${bookingType === "ASTROLOGY" ? "astrology" : "pooja"} bookings found.`}
      />
    </Box>
  );
}
