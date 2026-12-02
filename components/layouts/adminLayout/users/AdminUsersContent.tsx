"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { formatPhoneNumber } from "@/utils/helpers";

import { getCustomersListAPI, updateUserStatusAPI } from "@/api/userControllers";
import AdminDataTable, {
  Column,
} from "@/components/layouts/adminLayout/common/AdminDataTable";
import AdminPageHeader from "@/components/layouts/adminLayout/common/AdminPageHeader";
import AdminStatusSelect from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import ConfirmStatusDialog from "@/components/widgets/ConfirmStatusDialog";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { Avatar, Box, Paper, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";

const STATUS_TABS = [
  { id: "All", label: "All" },
  { id: "ACTIVE", label: "Active" },
  { id: "BLOCKED", label: "Blocked" },
];

import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";

export default function AdminUsersContent() {
  const initialPagination = getTablePaginationState("admin_users_state", {
    defaultStatus: "All",
    defaultLimit: 10,
  });

  const [page, setPage] = useState(initialPagination.page);
  const [rowsPerPage, setRowsPerPage] = useState(initialPagination.rowsPerPage);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialPagination.status);

  useEffect(() => {
    syncTablePagination(
      "admin_users_state",
      { page, rowsPerPage, status: statusFilter },
      { defaultStatus: "All", defaultLimit: 10 }
    );
  }, [statusFilter, page, rowsPerPage]);

  const [users, setUsers] = useState<any[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);

  const [statusChangeTarget, setStatusChangeTarget] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showSnackbar } = useSnackbarStore();

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const backendStatus = statusFilter === "All" ? undefined : statusFilter;
      const response = await getCustomersListAPI(
        page + 1,
        rowsPerPage,
        search,
        backendStatus
      );
      const data = response?.data?.data || response?.data || [];
      const fetchedUsers = Array.isArray(data) ? data : [];
      setUsers(fetchedUsers);

      const backendTotal =
        response?.data?.pagination?.total ||
        response?.data?.total ||
        response?.total ||
        response?.data?.totalItems ||
        fetchedUsers.length;
      setTotalUsers(backendTotal);
    } catch (error) {
      console.error("Failed to fetch customers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchCustomers();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [page, rowsPerPage, search, statusFilter]);

  const confirmStatusChange = async () => {
    if (!statusChangeTarget) return;
    setIsSubmitting(true);
    try {
      const res = await updateUserStatusAPI(
        statusChangeTarget.user.userId || statusChangeTarget.user.id,
        statusChangeTarget.newStatus
      );
      if (res.success) {
        showSnackbar(
          `User status updated to ${statusChangeTarget.newStatus} successfully`,
          "success"
        );
        fetchCustomers();
      } else {
        showSnackbar(res.message || "Failed to update user status", "error");
      }
    } catch (error: any) {
      showSnackbar(
        error.response?.data?.message || "Error updating status",
        "error"
      );
    } finally {
      setIsSubmitting(false);
      setStatusChangeTarget(null);
    }
  };

  const formatJoinedDate = (dateStr?: string) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return "-";
      return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "-";
    }
  };

  const columns: Column<any>[] = [
    {
      id: "id",
      label: "CUSTOMER ID",
      width: "14%",
      minWidth: 120,
      render: (row) => (
        <Typography
          sx={{
            fontWeight: 800,
            color: COLORS.PRIMARY,
            fontFamily: FONTS.OUTFIT,
            fontSize: "13.5px",
          }}
        >
          C-{row.userId || row.id}
        </Typography>
      ),
    },
    {
      id: "name",
      label: "CUSTOMER",
      width: "30%",
      minWidth: 200,
      render: (row) => {
        const name =
          `${row.firstName || ""} ${row.lastName || ""}`.trim() ||
          row.username ||
          "Customer";
        const initial = name.charAt(0).toUpperCase();
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: "#FFF0E6",
                color: COLORS.PRIMARY,
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "14px",
                border: "1px solid #FFD4BC",
                flexShrink: 0,
              }}
            >
              {initial}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontWeight: 700,
                  color: "#1e293b",
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "14px",
                  lineHeight: 1.25,
                }}
              >
                {name}
              </Typography>
              <Typography
                sx={{
                  color: "#64748b",
                  fontSize: "12px",
                  fontFamily: FONTS.OUTFIT,
                  lineHeight: 1.25,
                  mt: 0.3,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {row.email || "-"}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      id: "phone",
      label: "PHONE",
      width: "20%",
      minWidth: 140,
      render: (row) => {
        const phoneFormatted = formatPhoneNumber(
          row.phone || row.mobileNumber,
          row.countryCode
        );
        return (
          <Typography
            sx={{
              color: "#334155",
              fontWeight: 600,
              fontSize: "13.5px",
              fontFamily: FONTS.OUTFIT,
            }}
          >
            {phoneFormatted || "-"}
          </Typography>
        );
      },
    },
    {
      id: "joinedOn",
      label: "JOINED ON",
      width: "18%",
      minWidth: 130,
      render: (row) => (
        <Typography
          sx={{
            color: "#64748b",
            fontSize: "13px",
            fontFamily: FONTS.OUTFIT,
            fontWeight: 500,
          }}
        >
          {formatJoinedDate(row.createdAt)}
        </Typography>
      ),
    },
    {
      id: "status",
      label: "STATUS",
      width: "18%",
      minWidth: 130,
      render: (row) =>
        row.status === "BLOCKED" ? (
          <AdminStatusSelect size="small" value="BLOCKED" readOnly />
        ) : (
          <AdminStatusSelect
            size="small"
            value={row.status || "ACTIVE"}
            options={[
              { value: "ACTIVE", label: "ACTIVE" },
              { value: "BLOCKED", label: "BLOCKED" },
            ]}
            onChange={(newStatus) =>
              setStatusChangeTarget({ user: row, newStatus })
            }
          />
        ),
    },
  ];

  const renderMobileCustomerCard = (customer: any) => {
    const name =
      `${customer.firstName || ""} ${customer.lastName || ""}`.trim() ||
      customer.username ||
      "Customer";
    const initial = name.charAt(0).toUpperCase();
    const phoneFormatted = formatPhoneNumber(
      customer.phone || customer.mobileNumber,
      customer.countryCode
    );

    return (
      <Paper
        key={customer.userId || customer.id}
        elevation={0}
        sx={{
          p: { xs: 1.8, sm: 2 },
          borderRadius: "14px",
          bgcolor: "#FFFFFF",
          border: "1px solid #EFEAE3",
          boxShadow: "0 2px 8px rgba(44, 24, 16, 0.03)",
          display: "flex",
          flexDirection: "column",
          gap: 1.3,
        }}
      >
        {/* Top Header: ID + Status */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              fontSize: "14px",
              color: COLORS.PRIMARY,
            }}
          >
            C-{customer.userId || customer.id}
          </Typography>

          <Box onClick={(e) => e.stopPropagation()}>
            {customer.status === "BLOCKED" ? (
              <AdminStatusSelect size="small" value="BLOCKED" readOnly />
            ) : (
              <AdminStatusSelect
                size="small"
                value={customer.status || "ACTIVE"}
                options={[
                  { value: "ACTIVE", label: "ACTIVE" },
                  { value: "BLOCKED", label: "BLOCKED" },
                ]}
                onChange={(newStatus) =>
                  setStatusChangeTarget({ user: customer, newStatus })
                }
              />
            )}
          </Box>
        </Box>

        {/* Customer Avatar & Name & Email */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
          <Avatar
            sx={{
              width: 40,
              height: 40,
              bgcolor: "#FFF0E6",
              color: COLORS.PRIMARY,
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "15px",
              border: "1px solid #FFD4BC",
              flexShrink: 0,
            }}
          >
            {initial}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "14.5px",
                color: "#1e293b",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {name}
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#64748b",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {customer.email || "-"}
            </Typography>
          </Box>
        </Box>

        {/* Info Grid (Phone & Joined On) */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 1,
            bgcolor: "#FAF8F5",
            p: 1.2,
            borderRadius: "10px",
            border: "1px solid #F0ECE4",
          }}
        >
          <Box>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "11px",
                color: "#94a3b8",
                fontWeight: 600,
                textTransform: "uppercase",
              }}
            >
              Phone
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#334155",
                fontWeight: 600,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {phoneFormatted || "-"}
            </Typography>
          </Box>
          <Box>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "11px",
                color: "#94a3b8",
                fontWeight: 600,
                textTransform: "uppercase",
              }}
            >
              Joined On
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#334155",
                fontWeight: 600,
              }}
            >
              {formatJoinedDate(customer.createdAt)}
            </Typography>
          </Box>
        </Box>
      </Paper>
    );
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5, md: 3 } }}>
      <AdminPageHeader
        title="Customers"
        subtitle="View, search, and manage registered customers on 1Pooja"
        searchPlaceholder="Search customers by name, email, or phone..."
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(0);
        }}
      />

      <AdminDataTable
        minWidth={800}
        renderMobileCard={renderMobileCustomerCard}
        columns={columns}
        data={users}
        isLoading={loading}
        totalCount={totalUsers}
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
        keyExtractor={(user, idx) => user.userId || user.id || idx}
        emptyMessage="No customers found matching your criteria."
      />

      <ConfirmStatusDialog
        open={Boolean(statusChangeTarget)}
        title="Confirm Customer Status Change"
        itemName={
          statusChangeTarget?.user
            ? `${statusChangeTarget.user.firstName || ""} ${statusChangeTarget.user.lastName || ""}`.trim() ||
              statusChangeTarget.user.username ||
              "Customer"
            : "Customer"
        }
        newStatus={statusChangeTarget?.newStatus}
        onClose={() => setStatusChangeTarget(null)}
        onConfirm={confirmStatusChange}
        loading={isSubmitting}
      />
    </Box>
  );
}
