"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { formatPhoneNumber } from "@/utils/helpers";

import {
  getPurohitsAPI,
  updatePurohitVerificationAPI,
} from "@/api/userControllers";
import AdminDataTable, {
  Column,
} from "@/components/layouts/adminLayout/common/AdminDataTable";
import AdminPageHeader from "@/components/layouts/adminLayout/common/AdminPageHeader";
import AdminStatusSelect from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import ConfirmStatusDialog from "@/components/widgets/ConfirmStatusDialog";
import { useSnackbarStore } from "@/stores/snackbarStore";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Avatar, Box, Button, Chip, IconButton, Paper, TextField, Typography } from "@mui/material";
import NextLink from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import AdminTableActionMenu from "../common/AdminTableActionMenu";

const STATUS_TABS = [
  { id: "All", label: "All" },
  { id: "Approved", label: "Approved" },
  { id: "Pending", label: "Pending" },
  { id: "Rejected", label: "Rejected" },
];

import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";

export default function AdminPurohitsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPagination = getTablePaginationState("admin_purohits_state", {
    defaultStatus: "All",
    defaultLimit: 10,
    searchParams,
  });

  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState(() => {
    const raw = initialPagination.status;
    const match = STATUS_TABS.find(
      (t) => t.id.toLowerCase() === String(raw).toLowerCase()
    );
    return match ? match.id : "All";
  });
  const [page, setPage] = useState(initialPagination.page);
  const [rowsPerPage, setRowsPerPage] = useState(initialPagination.rowsPerPage);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Sync status filter if URL search param changes
  const statusFromUrl = searchParams.get("status");
  useEffect(() => {
    if (statusFromUrl) {
      const match = STATUS_TABS.find(
        (t) => t.id.toLowerCase() === statusFromUrl.toLowerCase()
      );
      if (match && match.id !== statusFilter) {
        setStatusFilter(match.id);
        setPage(0);
      }
    }
  }, [statusFromUrl]);

  const [purohits, setPurohits] = useState<any[]>([]);
  const [statusChangeTarget, setStatusChangeTarget] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showSnackbar } = useSnackbarStore();

  useEffect(() => {
    syncTablePagination(
      "admin_purohits_state",
      { page, rowsPerPage, status: statusFilter },
      { defaultStatus: "All", defaultLimit: 10 }
    );
  }, [statusFilter, page, rowsPerPage]);

  const fetchPurohits = useCallback(async () => {
    try {
      setLoading(true);
      let backendFilterStatus: string | undefined = undefined;
      if (statusFilter === "Approved") backendFilterStatus = "APPROVED";
      else if (statusFilter === "Pending")
        backendFilterStatus = "PENDING";
      else if (statusFilter === "Rejected") backendFilterStatus = "REJECTED";

      const res = await getPurohitsAPI(
        page + 1,
        rowsPerPage,
        searchValue,
        backendFilterStatus
      );
      if (res.success) {
        const usersArray = res.data?.data || [];
        const pagination = res.data?.pagination || {};

        const mapped = usersArray.map((u: any) => {
          const profile = u.profile || u.purohitProfile || {};
          let uiStatus = "No Profile";
          const verificationStatus = profile.verificationStatus || u.status;

          if (
            verificationStatus === "APPROVED" ||
            verificationStatus === "ACTIVE"
          )
            uiStatus = "Approved";
          else if (verificationStatus === "PENDING")
            uiStatus = "Pending";
          else if (verificationStatus === "REJECTED") uiStatus = "Rejected";

          return {
            id: u.id,
            name:
              `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.username,
            email: u.email || "-",
            city: profile.city || "-",
            status: uiStatus,
            phone: formatPhoneNumber(u.phone, u.countryCode),
            appliedAt: new Date(u.createdAt).toLocaleDateString(),
            isAdminCreated: Boolean(
              u.isAdminCreated ??
              u.is_admin_created ??
              u.isadmincreated ??
              profile.isAdminCreated ??
              profile.is_admin_created
            ),
          };
        });
        setPurohits(mapped);
        setTotalCount(pagination.total || 0);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchValue, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPurohits();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchPurohits]);

  const confirmStatusChange = async () => {
    if (!statusChangeTarget) return;
    setIsSubmitting(true);
    try {
      const backendStatus =
        statusChangeTarget.newStatus === "Approved"
          ? "APPROVED"
          : statusChangeTarget.newStatus === "Rejected"
            ? "REJECTED"
            : "PENDING";
      const reason =
        backendStatus === "REJECTED" ? rejectionReason : undefined;

      const res = await updatePurohitVerificationAPI(
        statusChangeTarget.purohit.id,
        backendStatus,
        reason
      );
      if (res.success) {
        showSnackbar("Purohit status updated successfully", "success");
        fetchPurohits();
      } else {
        showSnackbar(res.message || "Failed to update status", "error");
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

  const columns: Column<any>[] = [
    {
      id: "id",
      label: "PUROHIT ID",
      width: "12%",
      minWidth: 100,
      render: (purohit) => (
        <Typography
          sx={{
            fontWeight: 700,
            color: COLORS.PRIMARY,
            fontFamily: FONTS.OUTFIT,
          }}
        >
          P-{purohit.id}
        </Typography>
      ),
    },
    {
      id: "name",
      label: "PUROHIT NAME",
      width: "24%",
      minWidth: 190,
      render: (purohit) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
          <Avatar
            sx={{
              width: 34,
              height: 34,
              bgcolor: "#FFF0E6",
              color: COLORS.PRIMARY,
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "13.5px",
              border: "1px solid #FFD4BC",
              flexShrink: 0,
            }}
          >
            {purohit.name ? purohit.name.charAt(0).toUpperCase() : "P"}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontWeight: 700,
                color: "#1e293b",
                fontFamily: FONTS.OUTFIT,
                fontSize: "13.5px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {purohit.name}
            </Typography>
            <Typography
              sx={{
                color: "#64748b",
                fontSize: "0.82rem",
                fontFamily: FONTS.OUTFIT,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {purohit.email}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: "city",
      label: "CITY",
      width: "15%",
      minWidth: 120,
      render: (purohit) => (
        <Typography
          sx={{
            color: "#1e293b",
            fontWeight: 500,
            fontSize: "0.9rem",
            fontFamily: FONTS.OUTFIT,
          }}
        >
          {purohit.city}
        </Typography>
      ),
    },
    {
      id: "status",
      label: "STATUS",
      width: "16%",
      minWidth: 140,
      render: (purohit) => {
        const options =
          purohit.status === "Approved"
            ? [
              { value: "Approved", label: "Approved" },
              { value: "Rejected", label: "Rejected" },
            ]
            : purohit.status === "Rejected"
              ? [
                { value: "Rejected", label: "Rejected" },
                { value: "Approved", label: "Approved" },
              ]
              : [
                { value: "Pending", label: "Pending" },
                { value: "Approved", label: "Approved" },
                { value: "Rejected", label: "Rejected" },
              ];

        return (
          <AdminStatusSelect
            size="small"
            value={purohit.status}
            options={options}
            onChange={(newStatus) => {
              if (newStatus !== purohit.status) {
                setStatusChangeTarget({ purohit, newStatus });
              }
            }}
          />
        );
      },
    },
    {
      id: "phone",
      label: "PHONE",
      width: "14%",
      minWidth: 120,
      render: (purohit) => (
        <Typography
          sx={{
            color: "#1e293b",
            fontFamily: FONTS.OUTFIT,
            fontSize: "0.85rem",
          }}
        >
          {purohit.phone}
        </Typography>
      ),
    },
    {
      id: "appliedAt",
      label: "APPLIED ON",
      width: "13%",
      minWidth: 110,
      render: (purohit) => (
        <Typography
          sx={{
            color: "#64748b",
            fontSize: "0.85rem",
            fontFamily: FONTS.OUTFIT,
          }}
        >
          {purohit.appliedAt}
        </Typography>
      ),
    },
    {
      id: "actions",
      label: "ACTION",
      width: "8%",
      minWidth: 80,
      align: "center",
      render: (purohit) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <AdminTableActionMenu
            actions={[
              {
                label: "View Details",
                icon: <VisibilityIcon fontSize="small" />,
                href: `/admin/purohits/${purohit.id}`,
              },
              {
                label: "Edit Profile",
                icon: <EditIcon fontSize="small" />,
                href: `/admin/purohits/edit/${purohit.id}`,
              },
            ]}
          />
        </Box>
      ),
    },
  ];

  const renderMobilePurohitCard = (purohit: any) => {
    const statusOptions =
      purohit.status === "Approved"
        ? [
            { value: "Approved", label: "Approved" },
            { value: "Rejected", label: "Rejected" },
          ]
        : purohit.status === "Rejected"
          ? [
              { value: "Rejected", label: "Rejected" },
              { value: "Approved", label: "Approved" },
            ]
          : [
              { value: "Pending", label: "Pending" },
              { value: "Approved", label: "Approved" },
              { value: "Rejected", label: "Rejected" },
            ];

    return (
      <Paper
        key={purohit.id}
        elevation={0}
        onClick={() => router.push(`/admin/purohits/${purohit.id}`)}
        sx={{
          p: { xs: 1.8, sm: 2 },
          borderRadius: "14px",
          bgcolor: "#FFFFFF",
          border: "1px solid #EFEAE3",
          boxShadow: "0 2px 8px rgba(44, 24, 16, 0.03)",
          display: "flex",
          flexDirection: "column",
          gap: 1.2,
          cursor: "pointer",
          transition: "all 0.2s ease",
          "&:active": { bgcolor: "#FAF8F5" },
        }}
      >
        {/* Top Header: ID + Status Select */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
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
            P-{purohit.id}
          </Typography>

          <Box onClick={(e) => e.stopPropagation()}>
            <AdminStatusSelect
              size="small"
              value={purohit.status}
              options={statusOptions}
              onChange={(newStatus) => {
                if (newStatus !== purohit.status) {
                  setStatusChangeTarget({ purohit, newStatus });
                }
              }}
            />
          </Box>
        </Box>

        {/* Purohit Name & Email */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
          <Avatar
            sx={{
              width: 38,
              height: 38,
              bgcolor: "#FFF0E6",
              color: COLORS.PRIMARY,
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "15px",
              border: "1px solid #FFD4BC",
              flexShrink: 0,
            }}
          >
            {purohit.name ? purohit.name.charAt(0).toUpperCase() : "P"}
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
              {purohit.name}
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
              {purohit.email}
            </Typography>
          </Box>
        </Box>

        {/* Info Grid (City & Phone) */}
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
              City
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#334155",
                fontWeight: 600,
              }}
            >
              {purohit.city || "-"}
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
              Phone
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#334155",
                fontWeight: 600,
              }}
            >
              {purohit.phone || "-"}
            </Typography>
          </Box>
        </Box>

        {/* Footer: Date & Quick Actions */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pt: 0.3,
          }}
        >
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: "12px",
              color: "#94a3b8",
            }}
          >
            Applied: {purohit.appliedAt}
          </Typography>
          <Box
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <IconButton
              size="small"
              component={NextLink}
              href={`/admin/purohits/edit/${purohit.id}`}
              sx={{
                color: "#64748b",
                p: 0.6,
                border: "1px solid #E2E8F0",
                borderRadius: "8px",
                "&:hover": {
                  color: COLORS.PRIMARY,
                  borderColor: COLORS.PRIMARY,
                  bgcolor: "#FFF7ED",
                },
              }}
            >
              <EditIcon sx={{ fontSize: 16 }} />
            </IconButton>
            <Button
              size="small"
              component={NextLink}
              href={`/admin/purohits/${purohit.id}`}
              endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
              sx={{
                textTransform: "none",
                fontFamily: FONTS.OUTFIT,
                fontSize: "12px",
                fontWeight: 700,
                color: COLORS.PRIMARY,
                p: "3px 8px",
                "&:hover": { bgcolor: "#FFF7ED" },
              }}
            >
              Details
            </Button>
          </Box>
        </Box>
      </Paper>
    );
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5, md: 3 } }}>
      <AdminPageHeader
        title="Purohits"
        subtitle="Verify profiles, view documents, and manage approval status"
        searchPlaceholder="Search by name, email or phone..."
        searchValue={searchValue}
        onSearchChange={(val) => {
          setSearchValue(val);
          setPage(0);
        }}
        actionButtonText="Add Purohit"
        actionButtonHref="/admin/purohits/add"
        actionButtonIcon={<AddIcon />}
      />

      <AdminDataTable
        minWidth={850}
        renderMobileCard={renderMobilePurohitCard}
        columns={columns}
        data={purohits}
        isLoading={loading}
        totalCount={totalCount}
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
        keyExtractor={(purohit) => purohit.id}
        getRowHref={(purohit) => `/admin/purohits/${purohit.id}`}
        emptyMessage="No purohits found matching your criteria."
      />

      <ConfirmStatusDialog
        open={Boolean(statusChangeTarget)}
        title="Change Verification Status"
        itemName={statusChangeTarget?.purohit?.name}
        newStatus={statusChangeTarget?.newStatus}
        customMessage={
          statusChangeTarget?.newStatus === "Rejected" ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 1 }}>
              <Typography sx={{ color: "#475569", fontFamily: FONTS.OUTFIT }}>
                Please provide a rejection reason for <strong>{statusChangeTarget?.purohit?.name}</strong>:
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Rejection Reason *"
                placeholder="e.g. Invalid documents uploaded"
                variant="outlined"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
              />
            </Box>
          ) : undefined
        }
        onClose={() => {
          setStatusChangeTarget(null);
          setRejectionReason("");
        }}
        onConfirm={confirmStatusChange}
        loading={isSubmitting}
      />
    </Box>
  );
}
