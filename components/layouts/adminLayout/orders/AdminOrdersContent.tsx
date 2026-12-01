"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { sanitizeAdminSearchTerm } from "@/utils/helpers";

import { getAllOrdersAPI, updateOrderStatusAPI } from "@/api/orderControllers";
import AdminDataTable, {
  Column,
} from "@/components/layouts/adminLayout/common/AdminDataTable";
import AdminPageHeader from "@/components/layouts/adminLayout/common/AdminPageHeader";
import AdminStatusSelect, {
  getStatusTheme,
} from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import ConfirmStatusDialog from "@/components/widgets/ConfirmStatusDialog";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { useSocketStore } from "@/stores/socketStore";
import { ORDER_PAYMENT_STATUS, ORDER_STATUS } from "@/utils/enums";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Box, Chip, Paper, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import AdminTableActionMenu from "../common/AdminTableActionMenu";

const STATUS_TABS = [
  { id: "All Orders", label: "All Orders" },
  { id: ORDER_STATUS.PENDING_PAYMENT, label: "Pending" },
  { id: ORDER_STATUS.CONFIRMED, label: "Confirmed" },
  { id: ORDER_STATUS.PROCESSING, label: "Processing" },
  { id: ORDER_STATUS.SHIPPED, label: "Shipped" },
  { id: ORDER_STATUS.OUT_FOR_DELIVERY, label: "Out For Delivery" },
  { id: ORDER_STATUS.DELIVERED, label: "Delivered" },
  { id: ORDER_STATUS.CANCELLED, label: "Cancelled" },
  { id: ORDER_STATUS.EXPIRED, label: "Expired" },
];

const matchesStatus = (order: any, filter: string) => {
  if (!filter || filter === "All Orders" || filter === "ALL") return true;
  const orderStatus = (order.orderStatus || order.status || "").toUpperCase();
  const target = filter.toUpperCase();
  if (target === "PENDING" || target === "PENDING_PAYMENT") {
    return orderStatus === "PENDING" || orderStatus === "PENDING_PAYMENT";
  }
  return orderStatus === target;
};

const matchesSearch = (order: any, query: string) => {
  if (!query || !query.trim()) return true;
  const cleaned = sanitizeAdminSearchTerm(query);
  const q = (cleaned || query).toLowerCase().trim();
  const rawId = String(order.id ?? order.orderId ?? "").toLowerCase();
  const formattedId = `ord-${rawId}`.toLowerCase();
  if (rawId.includes(q) || formattedId.includes(q) || rawId === cleaned) return true;

  const user = order.customer || order.user || {};
  const customerName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.username || "";
  if (customerName.toLowerCase().includes(q)) return true;

  const phone = String(
    user.phone ||
      order.shippingAddressSnapshot?.phone ||
      order.shippingAddress?.phone ||
      ""
  );
  if (phone.includes(q)) return true;

  const email = String(
    user.email || order.shippingAddressSnapshot?.email || ""
  );
  if (email.toLowerCase().includes(q)) return true;

  const orderStatus = String(
    order.orderStatus || order.status || ""
  ).toLowerCase();
  if (orderStatus.includes(q) || orderStatus.replace(/_/g, " ").includes(q)) {
    return true;
  }

  const paymentStatus = String(
    order.paymentStatus || order.payment?.status || ""
  ).toLowerCase();
  if (
    paymentStatus.includes(q) ||
    paymentStatus.replace(/_/g, " ").includes(q)
  ) {
    return true;
  }

  const items = order.items || [];
  if (
    items.some((item: any) => {
      const pName = String(
        item.productName || item.product?.name || item.name || ""
      ).toLowerCase();
      return pName.includes(q);
    })
  ) {
    return true;
  }

  return false;
};

import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";

export default function AdminOrdersContent() {
  const router = useRouter();

  const [isMounted, setIsMounted] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Orders");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    const savedPagination = getTablePaginationState("admin_orders_state", {
      defaultStatus: "All Orders",
      defaultLimit: 10,
    });
    setPage(savedPagination.page);
    setRowsPerPage(savedPagination.rowsPerPage);
    if (savedPagination.status) {
      setStatusFilter(savedPagination.status);
    }
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    syncTablePagination(
      "admin_orders_state",
      { page, rowsPerPage, status: statusFilter },
      { defaultStatus: "All Orders", defaultLimit: 10 }
    );
  }, [statusFilter, page, rowsPerPage, isMounted]);

  const [orders, setOrders] = useState<any[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [confirmStatusChange, setConfirmStatusChange] = useState<{
    id: string | number;
    status: string;
  } | null>(null);

  const { showSnackbar } = useSnackbarStore();
  const refreshTrigger = useSocketStore((state) => state.refreshTrigger);
  const currentRequestId = useRef(0);

  const fetchOrders = useCallback(async () => {
    const requestId = ++currentRequestId.current;
    try {
      setIsLoading(true);
      const cleanedSearch = sanitizeAdminSearchTerm(searchValue);
      const res = await getAllOrdersAPI(
        page + 1,
        rowsPerPage,
        statusFilter,
        cleanedSearch,
      );

      if (requestId !== currentRequestId.current) return;

      let orderList: any[] = [];
      let totalCount = 0;
      const payload = res?.data?.data || res?.data || res;
      if (payload) {
        if (Array.isArray(payload.orders)) {
          orderList = payload.orders;
          totalCount =
            typeof payload.total === "number"
              ? payload.total
              : orderList.length;
        } else if (Array.isArray(payload)) {
          orderList = payload;
          totalCount = orderList.length;
        }
      }

      let filtered = orderList;
      if (statusFilter && statusFilter !== "All Orders") {
        filtered = filtered.filter((o) => matchesStatus(o, statusFilter));
      }
      if (searchValue && searchValue.trim()) {
        filtered = filtered.filter((o) => matchesSearch(o, searchValue));
      }

      setOrders(filtered);
      if (searchValue && searchValue.trim()) {
        setTotalOrders(filtered.length);
      } else {
        setTotalOrders(totalCount || filtered.length);
      }
    } catch (error: any) {
      if (requestId !== currentRequestId.current) return;
      showSnackbar(
        error.response?.data?.message || "Error fetching product orders",
        "error",
      );
      setOrders([]);
      setTotalOrders(0);
    } finally {
      if (requestId === currentRequestId.current) {
        setIsLoading(false);
      }
    }
  }, [page, rowsPerPage, statusFilter, searchValue, showSnackbar]);

  useEffect(() => {
    if (!isMounted) return;
    const timer = setTimeout(() => {
      fetchOrders();
    }, 300);

    return () => {
      clearTimeout(timer);
    };
  }, [fetchOrders, refreshTrigger, isMounted]);

  const confirmUpdateStatus = async () => {
    if (!confirmStatusChange) return;
    try {
      setUpdatingStatus(true);
      await updateOrderStatusAPI(
        confirmStatusChange.id,
        confirmStatusChange.status,
      );

      showSnackbar("Order status updated successfully", "success");
      if (
        statusFilter !== "All Orders" &&
        confirmStatusChange.status !== statusFilter
      ) {
        setOrders((prev) =>
          prev.filter((o) => (o.id || o.orderId) !== confirmStatusChange.id)
        );
        setTotalOrders((prev) => Math.max(0, prev - 1));
        fetchOrders();
      } else {
        setOrders((prev) =>
          prev.map((o) =>
            (o.id || o.orderId) === confirmStatusChange.id
              ? {
                  ...o,
                  orderStatus: confirmStatusChange.status,
                  status: confirmStatusChange.status,
                }
              : o,
          ),
        );
      }
      setConfirmStatusChange(null);
    } catch (error: any) {
      const errMsg =
        (Array.isArray(error.response?.data?.error)
          ? error.response?.data?.error?.[0]
          : error.response?.data?.message) || "Error updating status";
      showSnackbar(errMsg, "error");
      setConfirmStatusChange(null);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getAvailableNextStatuses = (statusStr: string) => {
    const current = (statusStr || ORDER_STATUS.CONFIRMED).toUpperCase();
    switch (current) {
      case ORDER_STATUS.PENDING_PAYMENT:
      case "PENDING":
        return [
          { value: ORDER_STATUS.PENDING_PAYMENT, label: "Pending" },
          { value: ORDER_STATUS.CONFIRMED, label: "Confirmed" },
          { value: ORDER_STATUS.CANCELLED, label: "Cancelled" },
        ];
      case ORDER_STATUS.CONFIRMED:
        return [
          { value: ORDER_STATUS.CONFIRMED, label: "Confirmed" },
          { value: ORDER_STATUS.PROCESSING, label: "Processing" },
          { value: ORDER_STATUS.CANCELLED, label: "Cancelled" },
        ];
      case ORDER_STATUS.PROCESSING:
        return [
          { value: ORDER_STATUS.PROCESSING, label: "Processing" },
          { value: ORDER_STATUS.SHIPPED, label: "Shipped" },
          { value: ORDER_STATUS.CANCELLED, label: "Cancelled" },
        ];
      case ORDER_STATUS.SHIPPED:
        return [
          { value: ORDER_STATUS.SHIPPED, label: "Shipped" },
          { value: ORDER_STATUS.OUT_FOR_DELIVERY, label: "Out For Delivery" },
          { value: ORDER_STATUS.CANCELLED, label: "Cancelled" },
        ];
      case ORDER_STATUS.OUT_FOR_DELIVERY:
        return [
          { value: ORDER_STATUS.OUT_FOR_DELIVERY, label: "Out For Delivery" },
          { value: ORDER_STATUS.DELIVERED, label: "Delivered" },
          { value: ORDER_STATUS.CANCELLED, label: "Cancelled" },
        ];
      case ORDER_STATUS.EXPIRED:
      case "EXPIRED":
        return [{ value: ORDER_STATUS.EXPIRED, label: "Expired" }];
      default:
        return [{ value: current, label: current.replace(/_/g, " ") }];
    }
  };

  const getOrderId = (order: any) => order.id || order.orderId;

  const getOrderCustomer = (order: any) => {
    const user = order.customer || order.user;
    const name = user
      ? `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
        user.username ||
        "Guest"
      : "Guest";
    const phone =
      user?.phone || order.shippingAddressSnapshot?.phone || order.shippingAddress?.phone || "-";
    return { name, phone };
  };

  const getOrderItemsText = (order: any) => {
    const count = (order.items || []).length || 1;
    return `${count} ${count === 1 ? "Item" : "Items"}`;
  };

  const getOrderDate = (order: any) =>
    order.createdAt
      ? new Date(order.createdAt).toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      : "-";

  const getOrderAmount = (order: any) => {
    const raw = order.totalAmount ?? order.amount ?? 0;
    const num = Number(raw);
    return !isNaN(num) ? `₹${num.toLocaleString("en-IN")}` : `₹${raw}`;
  };

  const renderPaymentChip = (order: any) => {
    const pStatus =
      order.paymentStatus ||
      order.payment?.status ||
      ORDER_PAYMENT_STATUS.PENDING;
    const theme = getStatusTheme(pStatus);
    return (
      <Chip
        label={String(pStatus).replace(/_/g, " ").toUpperCase()}
        size="small"
        sx={{
          bgcolor: theme.bg,
          color: theme.text,
          fontWeight: 700,
          fontSize: "10.5px",
          height: 22,
          borderRadius: "6px",
          fontFamily: FONTS.OUTFIT,
        }}
      />
    );
  };

  const renderOrderStatusControl = (order: any) => {
    const currentStatus = (
      order.orderStatus ||
      order.status ||
      ORDER_STATUS.CONFIRMED
    ).toUpperCase();
    const availableOptions = getAvailableNextStatuses(currentStatus);
    return (
      <AdminStatusSelect
        size="small"
        value={
          currentStatus === "PENDING"
            ? ORDER_STATUS.PENDING_PAYMENT
            : currentStatus
        }
        options={availableOptions}
        onChange={(newStatus) =>
          setConfirmStatusChange({
            id: getOrderId(order),
            status: newStatus,
          })
        }
      />
    );
  };

  const getOrderActions = (order: any) => [
    {
      label: "View Details",
      icon: <VisibilityIcon fontSize="small" />,
      href: `/admin/orders/${getOrderId(order)}`,
    },
  ];

  const columns: Column<any>[] = [
    {
      id: "id",
      label: "ORDER ID",
      width: "11%",
      minWidth: 100,
      render: (order) => (
        <Typography
          sx={{
            fontWeight: 700,
            color: COLORS.PRIMARY,
            fontFamily: FONTS.OUTFIT,
            fontSize: "0.875rem",
            whiteSpace: "nowrap",
          }}
        >
          ORD-{getOrderId(order)}
        </Typography>
      ),
    },
    {
      id: "customer",
      label: "CUSTOMER DETAILS",
      width: "21%",
      minWidth: 170,
      render: (order) => {
        const { name, phone } = getOrderCustomer(order);
        return (
          <Box sx={{ minWidth: 0 }}>
            <Typography
              noWrap
              sx={{
                fontWeight: 700,
                color: "#1e293b",
                fontFamily: FONTS.OUTFIT,
                fontSize: "0.92rem",
              }}
            >
              {name}
            </Typography>
            <Typography
              variant="body2"
              noWrap
              sx={{
                color: "#64748b",
                fontFamily: FONTS.OUTFIT,
                fontSize: "0.78rem",
              }}
            >
              {phone}
            </Typography>
          </Box>
        );
      },
    },
    {
      id: "items",
      label: "ITEMS",
      width: "9%",
      minWidth: 85,
      render: (order) => (
        <Typography
          sx={{
            color: "#1e293b",
            fontFamily: FONTS.OUTFIT,
            fontWeight: 600,
            fontSize: "0.88rem",
            whiteSpace: "nowrap",
          }}
        >
          {getOrderItemsText(order)}
        </Typography>
      ),
    },
    {
      id: "createdAt",
      label: "ORDER DATE",
      width: "17%",
      minWidth: 155,
      render: (order) => (
        <Typography
          sx={{
            color: "#64748b",
            fontFamily: FONTS.OUTFIT,
            fontSize: "0.85rem",
          }}
        >
          {getOrderDate(order)}
        </Typography>
      ),
    },
    {
      id: "totalAmount",
      label: "AMOUNT",
      width: "10%",
      minWidth: 90,
      render: (order) => (
        <Typography
          sx={{
            fontWeight: 700,
            color: "#1e293b",
            fontFamily: FONTS.OUTFIT,
            fontSize: "0.92rem",
            whiteSpace: "nowrap",
          }}
        >
          {getOrderAmount(order)}
        </Typography>
      ),
    },
    {
      id: "paymentStatus",
      label: "PAYMENT STATUS",
      width: "13%",
      minWidth: 125,
      render: (order) => renderPaymentChip(order),
    },
    {
      id: "orderStatus",
      label: "ORDER STATUS",
      width: "13%",
      minWidth: 130,
      render: (order) => renderOrderStatusControl(order),
    },
    {
      id: "actions",
      label: "ACTIONS",
      width: "6%",
      minWidth: 65,
      align: "right",
      render: (order) => (
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <AdminTableActionMenu actions={getOrderActions(order)} />
        </Box>
      ),
    },
  ];

  const renderMobileOrderCard = (order: any, index: number) => {
    const orderId = getOrderId(order);
    const { name, phone } = getOrderCustomer(order);

    return (
      <Paper
        key={orderId || index}
        elevation={0}
        onClick={() => router.push(`/admin/orders/${orderId}`)}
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
        {/* Top Row: Order ID + Payment Chip on Left, Order Status + Actions on Right */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "13px",
                color: COLORS.PRIMARY,
              }}
            >
              ORD-{orderId}
            </Typography>
            {renderPaymentChip(order)}
          </Box>

          <Box
            sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
            onClick={(e) => e.stopPropagation()}
          >
            {renderOrderStatusControl(order)}
            <AdminTableActionMenu actions={getOrderActions(order)} />
          </Box>
        </Box>

        {/* Customer Info + Items Badge */}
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
                color: "#1e293b",
                lineHeight: 1.3,
              }}
            >
              {name}
            </Typography>
            <Typography
              noWrap
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12px",
                color: "#64748b",
                mt: 0.2,
              }}
            >
              {phone}
            </Typography>
          </Box>

          <Chip
            label={getOrderItemsText(order)}
            size="small"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 600,
              fontSize: "11px",
              bgcolor: "#F1F5F9",
              color: "#334155",
              borderRadius: "6px",
              height: 22,
              flexShrink: 0,
            }}
          />
        </Box>

        {/* Info Grid: Amount & Date */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 0.75fr) minmax(0, 1.25fr)",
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
                color: "#94a3b8",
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
                fontSize: "13px",
                color: "#1e293b",
                fontWeight: 700,
                lineHeight: 1.35,
              }}
            >
              {getOrderAmount(order)}
            </Typography>
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "11px",
                color: "#94a3b8",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
              }}
            >
              Order Date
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
              {getOrderDate(order)}
            </Typography>
          </Box>
        </Box>
      </Paper>
    );
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5, md: 3 } }}>
      <AdminPageHeader
        title="Product Orders"
        subtitle="Manage all sacred pooja products and samagri customer orders"
        searchPlaceholder="Search by Order ID, Name, Phone..."
        searchValue={searchValue}
        onSearchChange={(val) => {
          setSearchValue(val);
          setPage(0);
        }}
      />

      <AdminDataTable
        columns={columns}
        data={orders}
        isLoading={isLoading}
        totalCount={totalOrders}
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
        keyExtractor={(order) => getOrderId(order)}
        getRowHref={(order) => `/admin/orders/${getOrderId(order)}`}
        renderMobileCard={renderMobileOrderCard}
        minWidth={950}
        emptyMessage="No product orders found matching your criteria."
      />

      <ConfirmStatusDialog
        open={Boolean(confirmStatusChange)}
        title="Confirm Order Status Change"
        itemName={
          confirmStatusChange ? `ORD-${confirmStatusChange.id}` : undefined
        }
        newStatus={confirmStatusChange?.status.replace(/_/g, " ")}
        onClose={() => setConfirmStatusChange(null)}
        onConfirm={confirmUpdateStatus}
        loading={updatingStatus}
      />
    </Box>
  );
}
