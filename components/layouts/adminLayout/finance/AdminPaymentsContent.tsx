"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Box,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Tab,
  Tabs,
  Tooltip,
  Typography,
} from "@mui/material";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useRouter } from "next/navigation";
import AdminDataTable, {
  Column,
} from "@/components/layouts/adminLayout/common/AdminDataTable";
import AdminPageHeader from "@/components/layouts/adminLayout/common/AdminPageHeader";
import {
  downloadInvoiceAPI,
  downloadOrderInvoiceAPI,
  getAllPaymentsAPI,
} from "@/api/paymentControllers";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { COLORS, PAYMENT_STATUS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import { sanitizeAdminSearchTerm } from "@/utils/helpers";
import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";

const PAYMENT_TYPE_TABS = [
  { id: "ALL", label: "All Payments" },
  { id: "BOOKING_PAYMENT", label: "Pooja Bookings" },
  { id: "PRODUCT_PAYMENT", label: "Product Orders" },
  { id: "ASTROLOGY_PAYMENT", label: "Astrology Bookings" },
];

const PAYMENT_STATUS_TABS = [
  { id: "ALL", label: "All" },
  { id: PAYMENT_STATUS.PENDING, label: "Pending" },
  { id: PAYMENT_STATUS.SUCCESS, label: "Success" },
  { id: PAYMENT_STATUS.FAILED, label: "Failed" },
];

const TYPE_CHIP_STYLES: Record<string, { bgcolor: string; color: string; border: string; label: string }> = {
  PRODUCT_PAYMENT: {
    bgcolor: "#EFF6FF",
    color: "#1D4ED8",
    border: "1px solid #BFDBFE",
    label: "Product Order",
  },
  ASTROLOGY_PAYMENT: {
    bgcolor: "#FDF4FF",
    color: "#A21CAF",
    border: "1px solid #F0ABFC",
    label: "Astrology Booking",
  },
  BOOKING_PAYMENT: {
    bgcolor: "#FFF7ED",
    color: "#C2410C",
    border: "1px solid #FFEDD5",
    label: "Pooja Booking",
  },
  PUROHIT_PAYOUT: {
    bgcolor: "#F0FDF4",
    color: "#15803D",
    border: "1px solid #BBF7D0",
    label: "Purohit Payout",
  },
};

const getPaymentDisplayId = (p: any) =>
  p.paymentId || (p.id != null ? `PAY-${p.id}` : "-");

const getPaymentCustomer = (p: any) => {
  const name =
    p.customer ||
    (p.customerDetails
      ? `${p.customerDetails.firstName || ""} ${p.customerDetails.lastName || ""}`.trim()
      : null) ||
    p.user?.name ||
    p.userName ||
    "Customer";

  const sub =
    p.customerDetails?.phone ||
    p.customerDetails?.email ||
    p.user?.phone ||
    p.user?.email ||
    "";

  return { name, sub };
};

const getPaymentDate = (p: any) =>
  p.paidAt || p.createdAt
    ? new Date(p.paidAt || p.createdAt).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";

const getPaymentDetailHref = (p: any): string | undefined => {
  const bookingId =
    p.bookingId ||
    p.linkedBookings?.[0]?.id ||
    (p.type?.toLowerCase().includes("booking") ? p.referenceId : null);
  const orderId =
    p.orderId ||
    p.linkedOrder?.id ||
    (p.type?.toLowerCase().includes("order") ? p.referenceId : null);
  if (bookingId) return `/admin/bookings/${bookingId}`;
  if (orderId) return `/admin/orders/${orderId}`;
  return undefined;
};

export const cleanPaymentSearchTerm = (term: string): string => {
  return sanitizeAdminSearchTerm(term);
};

export default function AdminPaymentsContent() {
  const router = useRouter();
  const { showSnackbar } = useSnackbarStore();

  const initialPagination = getTablePaginationState("admin_payments_state", {
    defaultLimit: 10,
  });

  const [page, setPage] = useState(initialPagination.page);
  const [rowsPerPage, setRowsPerPage] = useState(initialPagination.rowsPerPage);
  const [payments, setPayments] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [paymentTypeTab, setPaymentTypeTab] = useState<string>("ALL");
  const [statusTab, setStatusTab] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [downloadingId, setDownloadingId] = useState<string | number | null>(null);

  // Sync pagination state with storage
  useEffect(() => {
    syncTablePagination(
      "admin_payments_state",
      { page, rowsPerPage, status: statusTab },
      {
        defaultLimit: 10,
        defaultStatus: "ALL",
        extraUrlParams: {
          type: paymentTypeTab !== "ALL" ? paymentTypeTab : null,
        },
      },
    );
  }, [page, rowsPerPage, statusTab, paymentTypeTab]);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const cleanedSearch = cleanPaymentSearchTerm(searchTerm);
      const res = await getAllPaymentsAPI(
        page + 1,
        rowsPerPage,
        cleanedSearch,
        statusTab !== "ALL" ? statusTab : undefined,
        paymentTypeTab !== "ALL" ? paymentTypeTab : undefined,
      );

      let list: any[] = [];
      let total = 0;

      // Extract list and total from various possible response formats
      if (Array.isArray(res?.data?.items)) {
        list = res.data.items;
        total = res.data.pagination?.total ?? list.length;
      } else if (Array.isArray(res?.items)) {
        list = res.items;
        total = res.pagination?.total ?? list.length;
      } else if (Array.isArray(res?.data?.data)) {
        list = res.data.data;
        total = res.data.meta?.total ?? res.data.total ?? list.length;
      } else if (Array.isArray(res?.data)) {
        list = res.data;
        total = res.meta?.total ?? res.total ?? list.length;
      } else if (Array.isArray(res?.data?.payments)) {
        list = res.data.payments;
        total = res.data.total ?? list.length;
      } else if (Array.isArray(res?.payments)) {
        list = res.payments;
        total = res.total ?? list.length;
      } else if (Array.isArray(res)) {
        list = res;
        total = res.length;
      }

      // Client-side fallback filter if backend does not filter by paymentType or status
      const activeType = paymentTypeTab;
      const activeStatus = statusTab;

      let filteredList = list;

      if (activeType !== "ALL") {
        filteredList = filteredList.filter((item: any) => {
          const type = String(item.paymentType || "").toUpperCase();
          return type === activeType;
        });
      }

      if (activeStatus !== "ALL") {
        filteredList = filteredList.filter((item: any) => {
          const st = String(item.status || item.paymentStatus || "").toUpperCase();
          return st === activeStatus;
        });
      }

      if (cleanedSearch) {
        const q = cleanedSearch.toLowerCase();
        const searchFiltered = filteredList.filter((item: any) => {
          const rawId = String(item.id ?? "").toLowerCase();
          const payId = String(item.paymentId ?? "").toLowerCase();
          const customer = String(
            item.customer ||
              (item.customerDetails
                ? `${item.customerDetails.firstName || ""} ${item.customerDetails.lastName || ""}`
                : "") ||
              item.user?.name ||
              item.userName ||
              ""
          ).toLowerCase();
          const phone = String(
            item.customerDetails?.phone || item.user?.phone || ""
          ).toLowerCase();
          const rzpId = String(
            item.razorpayPaymentId || item.razorpayOrderId || ""
          ).toLowerCase();
          return (
            rawId.includes(q) ||
            payId.includes(q) ||
            customer.includes(q) ||
            phone.includes(q) ||
            rzpId.includes(q)
          );
        });

        if (searchFiltered.length < filteredList.length) {
          filteredList = searchFiltered;
        }
      }

      if (filteredList.length !== list.length) {
        list = filteredList;
        total = filteredList.length;
      }

      setPayments(list);
      setTotalCount(total);
    } catch (error: any) {
      console.error("Error fetching all payments:", error);
      showSnackbar(
        error?.message || "Failed to fetch payments ledger",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchTerm, paymentTypeTab, statusTab, showSnackbar]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  // Invoice download handler
  const handleDownloadInvoice = async (item: any) => {
    try {
      setDownloadingId(item.id);
      let blobData: any;
      let filename = `Invoice_${item.paymentId || item.id}.pdf`;

      const isOrder =
        item.paymentType === "PRODUCT_PAYMENT" ||
        item.orderId != null ||
        Boolean(item.orderNumber);

      if (isOrder) {
        const orderIdToUse = item.orderId || item.id;
        filename = `Order_Invoice_${item.orderNumber || orderIdToUse}.pdf`;
        blobData = await downloadOrderInvoiceAPI(orderIdToUse);
      } else {
        const bookingIdToUse =
          item.bookingId ||
          item.linkedBookings?.[0]?.id ||
          item.id;
        filename = `Booking_Invoice_${item.linkedBookings?.[0]?.bookingNumber || bookingIdToUse}.pdf`;
        blobData = await downloadInvoiceAPI(bookingIdToUse);
      }

      if (blobData) {
        const blob = new Blob([blobData], { type: "application/pdf" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        showSnackbar("Invoice downloaded successfully", "success");
      }
    } catch (err: any) {
      console.error("Invoice download error:", err);
      showSnackbar(
        err?.message || "Failed to download invoice for this transaction",
        "error",
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const getStatusChip = (statusRaw?: string) => {
    const st = String(statusRaw || "PENDING").toUpperCase();
    const isSuccess =
      st === "PAID" || st === "SUCCESS" || st === "COMPLETED" || st === "SETTLED";
    const isPending = st === "PENDING" || st === "CREATED" || st === "INITIATED";
    const isFailed = st === "FAILED" || st === "CANCELLED" || st === "REJECTED";

    const palette = isSuccess
      ? { bgcolor: "#DCFCE7", color: "#15803D" }
      : isPending
        ? { bgcolor: "#FEF3C7", color: "#B45309" }
        : isFailed
          ? { bgcolor: "#FEE2E2", color: "#B91C1C" }
          : { bgcolor: "#F1F5F9", color: "#475569" };

    return (
      <Chip
        label={st}
        size="small"
        sx={{
          ...palette,
          fontFamily: FONTS.OUTFIT,
          fontWeight: 700,
          fontSize: "10.5px",
          height: 20,
          borderRadius: "6px",
          "& .MuiChip-label": { px: 1 },
        }}
      />
    );
  };

  const getTypeChip = (typeRaw?: string) => {
    const t = String(typeRaw || "BOOKING_PAYMENT").toUpperCase();
    const style = TYPE_CHIP_STYLES[t] || {
      bgcolor: "#FFF7ED",
      color: "#C2410C",
      border: "1px solid #FFEDD5",
      label: t.replace(/_/g, " "),
    };

    return (
      <Chip
        label={style.label}
        size="small"
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontSize: "10.5px",
          fontWeight: 700,
          height: 20,
          bgcolor: style.bgcolor,
          color: style.color,
          borderRadius: "6px",
          flexShrink: 0,
          "& .MuiChip-label": { px: 1 },
        }}
      />
    );
  };

  const renderInvoiceButton = (p: any) => {
    const isDownloadingThis = downloadingId === p.id;
    return (
      <Tooltip title="Download Invoice">
        <span>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              handleDownloadInvoice(p);
            }}
            disabled={isDownloadingThis}
            sx={{
              color: COLORS.PRIMARY,
              bgcolor: "#FFF7ED",
              border: "1px solid #FFEDD5",
              borderRadius: "8px",
              p: 0.7,
              "&:hover": { bgcolor: "#FFEDD5" },
            }}
          >
            {isDownloadingThis ? (
              <CircularProgress size={16} sx={{ color: COLORS.PRIMARY }} />
            ) : (
              <ReceiptLongIcon sx={{ fontSize: 17 }} />
            )}
          </IconButton>
        </span>
      </Tooltip>
    );
  };

  const columns: Column[] = useMemo(
    () => [
      {
        id: "paymentId",
        label: "PAYMENT ID",
        width: "14%",
        minWidth: 115,
        render: (p: any) => (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: "13.5px",
              fontWeight: 700,
              color: COLORS.PRIMARY,
              whiteSpace: "nowrap",
            }}
          >
            {getPaymentDisplayId(p)}
          </Typography>
        ),
      },
      {
        id: "customer",
        label: "CUSTOMER",
        width: "23%",
        minWidth: 170,
        render: (p: any) => {
          const { name, sub } = getPaymentCustomer(p);
          return (
            <Box sx={{ minWidth: 0 }}>
              <Typography
                noWrap
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "13.5px",
                  fontWeight: 600,
                  color: "#1E293B",
                }}
              >
                {name}
              </Typography>
              {sub && (
                <Typography
                  noWrap
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "12px",
                    color: "#64748B",
                  }}
                >
                  {sub}
                </Typography>
              )}
            </Box>
          );
        },
      },
      {
        id: "paymentType",
        label: "TYPE",
        width: "16%",
        minWidth: 140,
        render: (p: any) => getTypeChip(p.paymentType),
      },
      {
        id: "amount",
        label: "AMOUNT",
        width: "12%",
        minWidth: 100,
        render: (p: any) => (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: "14px",
              fontWeight: 800,
              color: "#0F172A",
              whiteSpace: "nowrap",
            }}
          >
            ₹{Number(p.amount || 0).toLocaleString("en-IN")}
          </Typography>
        ),
      },
      {
        id: "status",
        label: "STATUS",
        width: "12%",
        minWidth: 105,
        render: (p: any) => getStatusChip(p.status),
      },
      {
        id: "date",
        label: "DATE",
        width: "16%",
        minWidth: 145,
        render: (p: any) => (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: "12.5px",
              color: "#64748B",
              whiteSpace: "nowrap",
            }}
          >
            {getPaymentDate(p)}
          </Typography>
        ),
      },
      {
        id: "actions",
        label: "ACTIONS",
        width: "7%",
        minWidth: 75,
        align: "center",
        render: (p: any) => renderInvoiceButton(p),
      },
    ],
    [downloadingId],
  );

  const renderMobilePaymentCard = (p: any, index: number) => {
    const { name, sub } = getPaymentCustomer(p);
    const detailHref = getPaymentDetailHref(p);

    return (
      <Paper
        key={p.id || p.paymentId || `pay-${index}`}
        elevation={0}
        onClick={detailHref ? () => router.push(detailHref) : undefined}
        sx={{
          p: 1.8,
          borderRadius: "14px",
          border: "1px solid #EFEAE3",
          bgcolor: "#FFFFFF",
          boxShadow: "0 1px 4px rgba(44, 24, 16, 0.04)",
          cursor: detailHref ? "pointer" : "default",
          display: "flex",
          flexDirection: "column",
          gap: 1.3,
          transition: "all 0.2s ease",
          ...(detailHref && {
            "&:hover": {
              borderColor: "#E2D9CC",
              boxShadow: "0 4px 12px rgba(44, 24, 16, 0.08)",
            },
          }),
        }}
      >
        {/* Top Row: Payment ID + Status on Left, Invoice Download on Right */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.85, flexWrap: "wrap", minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "13px",
                color: COLORS.PRIMARY,
                whiteSpace: "nowrap",
              }}
            >
              {getPaymentDisplayId(p)}
            </Typography>
            {getStatusChip(p.status)}
          </Box>

          <Box onClick={(e) => e.stopPropagation()} sx={{ flexShrink: 0 }}>
            {renderInvoiceButton(p)}
          </Box>
        </Box>

        {/* Middle Row: Customer Name/Sub + Payment Type Chip */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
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
              {name}
            </Typography>
            {sub && (
              <Typography
                noWrap
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "12px",
                  color: "#64748B",
                  mt: 0.2,
                }}
              >
                {sub}
              </Typography>
            )}
          </Box>

          {getTypeChip(p.paymentType)}
        </Box>

        {/* Bottom Info Grid: Amount & Date */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 0.8fr) minmax(0, 1.2fr)",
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
                fontSize: "11px",
                color: "#94A3B8",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
              }}
            >
              Amount
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "13.5px",
                color: "#0F172A",
                fontWeight: 800,
                lineHeight: 1.35,
              }}
            >
              ₹{Number(p.amount || 0).toLocaleString("en-IN")}
            </Typography>
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "11px",
                color: "#94A3B8",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
              }}
            >
              Date
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12px",
                color: "#475569",
                fontWeight: 600,
                lineHeight: 1.35,
              }}
            >
              {getPaymentDate(p)}
            </Typography>
          </Box>
        </Box>
      </Paper>
    );
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5, md: 3 } }}>
      {/* 1. Standard Admin Page Header with Title, Subtitle, Search bar & Refresh action */}
      <AdminPageHeader
        title="Payments Ledger"
        subtitle="Manage and view all customer payments, transactions, and download invoices"
        searchPlaceholder="Search by Payment ID, Customer, Razorpay ID..."
        searchValue={searchTerm}
        onSearchChange={(val) => {
          setSearchTerm(val);
          setPage(0);
        }}
        actionButtonText="Refresh Data"
        actionButtonIcon={<RefreshIcon />}
        onActionButtonClick={fetchPayments}
      />

      {/* 2. Primary Payment Type Tabs (outside table card, matching Services layout) */}
      <Box sx={{ borderBottom: "1px solid #E2E8F0" }}>
        <Tabs
          value={paymentTypeTab}
          onChange={(_, val) => {
            setPaymentTypeTab(val);
            setPage(0);
          }}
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
          {PAYMENT_TYPE_TABS.map((tab) => (
            <Tab key={tab.id} value={tab.id} label={tab.label} />
          ))}
        </Tabs>
      </Box>

      {/* 3. Admin DataTable with Status Tabs attached directly to table container */}
      <AdminDataTable
        columns={columns}
        data={payments}
        isLoading={loading}
        totalCount={totalCount}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => {
          setRowsPerPage(newLimit);
          setPage(0);
        }}
        tabs={PAYMENT_STATUS_TABS}
        activeTab={statusTab}
        onTabChange={(tabId) => {
          setStatusTab(tabId);
          setPage(0);
        }}
        minWidth={950}
        keyExtractor={(p, idx) => p.id || p.paymentId || `pay-${idx}`}
        getRowHref={getPaymentDetailHref}
        renderMobileCard={renderMobilePaymentCard}
        emptyMessage="No payments found matching your criteria."
      />
    </Box>
  );
}

