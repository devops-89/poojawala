"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  IconButton,
  Paper,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import NextLink from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getAstrologersAPI,
  updatePurohitVerificationAPI,
} from "@/api/userControllers";
import AdminDataTable from "@/components/layouts/adminLayout/common/AdminDataTable";
import AdminPageHeader from "@/components/layouts/adminLayout/common/AdminPageHeader";
import AdminStatusSelect from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { formatPhoneNumber } from "@/utils/helpers";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { parseList } from "./EditAstrologerForm";
import { AstrologyCommissionBanner } from "./AstrologyCommissionBanner";
import { getAstrologerTableColumns } from "./getAstrologerTableColumns";
import { AstrologerStatusDialog } from "./AstrologerStatusDialog";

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

export default function AdminAstrologersContent() {
  const router = useRouter();
  const initialPagination = getTablePaginationState("admin_astrologers_state", {
    defaultStatus: "All",
    defaultLimit: 10,
  });

  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialPagination.status);
  const [page, setPage] = useState(initialPagination.page);
  const [rowsPerPage, setRowsPerPage] = useState(initialPagination.rowsPerPage);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [platformCommission, setPlatformCommission] = useState<string>("");
  const [astrologers, setAstrologers] = useState<any[]>([]);
  const [statusChangeTarget, setStatusChangeTarget] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showSnackbar } = useSnackbarStore();

  useEffect(() => {
    syncTablePagination(
      "admin_astrologers_state",
      { page, rowsPerPage, status: statusFilter },
      { defaultStatus: "All", defaultLimit: 10 },
    );
  }, [statusFilter, page, rowsPerPage]);

  const fetchAstrologers = useCallback(async () => {
    try {
      setLoading(true);
      let backendFilterStatus: string | undefined = undefined;
      if (statusFilter === "Approved") backendFilterStatus = "APPROVED";
      else if (statusFilter === "Pending") backendFilterStatus = "PENDING";
      else if (statusFilter === "Rejected") backendFilterStatus = "REJECTED";

      const res = await getAstrologersAPI(
        page + 1,
        rowsPerPage,
        searchValue,
        backendFilterStatus,
      );
      if (res.success) {
        const usersArray = res.data?.data || [];
        const pagination = res.data?.pagination || {};

        const mapped = usersArray.map((u: any) => {
          const profile = u.astrologerProfile || u.profile || {};
          let uiStatus = "No Profile";
          const verificationStatus =
            profile.verificationStatus || u.verificationStatus || u.status;

          if (
            verificationStatus === "APPROVED" ||
            verificationStatus === "ACTIVE"
          )
            uiStatus = "Approved";
          else if (verificationStatus === "PENDING") uiStatus = "Pending";
          else if (verificationStatus === "REJECTED") uiStatus = "Rejected";

          const rawSpecs = profile.specializations || profile.specialization;
          const specializations = parseList(rawSpecs).join(", ") || "-";

          return {
            id: u.id,
            name:
              `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.username,
            email: u.email || "-",
            city: profile.city || "-",
            specializations,
            ratePerMinute: profile.astrologyPrice
              ? `₹${profile.astrologyPrice}`
              : profile.ratePerMinute
                ? `₹${profile.ratePerMinute}`
                : "-",
            commissionPrice: profile.commissionPercentage
              ? `${profile.commissionPercentage}%`
              : u.commissionPercentage
                ? `${u.commissionPercentage}%`
                : profile.commissionPrice
                  ? `₹${profile.commissionPrice}`
                  : u.commissionPrice
                    ? `₹${u.commissionPrice}`
                    : platformCommission
                      ? `${platformCommission}%`
                      : "-",
            status: uiStatus,
            phone: formatPhoneNumber(u.phone, u.countryCode),
            appliedAt: new Date(u.createdAt).toLocaleDateString(),
            isAdminCreated: Boolean(
              u.isAdminCreated ??
              u.is_admin_created ??
              u.isadmincreated ??
              profile.isAdminCreated ??
              profile.is_admin_created,
            ),
          };
        });
        setAstrologers(mapped);
        setTotalCount(pagination.total || 0);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchValue, statusFilter, platformCommission]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAstrologers();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchAstrologers]);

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
      const reason = backendStatus === "REJECTED" ? rejectionReason : undefined;

      const res = await updatePurohitVerificationAPI(
        statusChangeTarget.astrologer.id,
        backendStatus,
        reason,
      );
      if (res.success) {
        showSnackbar("Astrologer status updated successfully", "success");
        fetchAstrologers();
      } else {
        showSnackbar(res.message || "Failed to update status", "error");
      }
    } catch (error: any) {
      showSnackbar(
        error.response?.data?.message || "Error updating status",
        "error",
      );
    } finally {
      setIsSubmitting(false);
      setStatusChangeTarget(null);
    }
  };

  const columns = useMemo(
    () =>
      getAstrologerTableColumns({
        onStatusChange: (astrologer, newStatus) => {
          setRejectionReason("");
          setStatusChangeTarget({ astrologer, newStatus });
        },
      }),
    [],
  );

  const renderMobileAstrologerCard = (astrologer: any) => {
    const currentStatus = String(astrologer.status || "")
      .trim()
      .toLowerCase();
    const statusOptions =
      currentStatus === "approved"
        ? [
            { value: "Approved", label: "Approved" },
            { value: "Rejected", label: "Rejected" },
          ]
        : currentStatus === "rejected"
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
        key={astrologer.id}
        elevation={0}
        onClick={() => router.push(`/admin/purohits/${astrologer.id}`)}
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
            AST-{astrologer.id}
          </Typography>

          <Box onClick={(e) => e.stopPropagation()}>
            <AdminStatusSelect
              size="small"
              value={astrologer.status}
              options={statusOptions}
              onChange={(newStatus) => {
                if (newStatus !== astrologer.status) {
                  setRejectionReason("");
                  setStatusChangeTarget({ astrologer, newStatus });
                }
              }}
            />
          </Box>
        </Box>

        {/* Astrologer Name & Email */}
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
            {astrologer.name ? astrologer.name.charAt(0).toUpperCase() : "A"}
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
              {astrologer.name}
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
              {astrologer.email}
            </Typography>
          </Box>
        </Box>

        {/* Info Grid (Price/Comm & Phone) */}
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
              Price / Comm
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: COLORS.PRIMARY,
                fontWeight: 700,
              }}
            >
              {astrologer.ratePerMinute}
              <span
                style={{
                  color: "#64748b",
                  fontWeight: 500,
                  fontSize: "11px",
                  marginLeft: 4,
                }}
              >
                ({astrologer.commissionPrice})
              </span>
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
              {astrologer.phone || "-"}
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
            Applied: {astrologer.appliedAt}
          </Typography>
          <Box
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <IconButton
              size="small"
              component={NextLink}
              href={`/admin/astrologers/edit/${astrologer.id}`}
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
              href={`/admin/purohits/${astrologer.id}`}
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
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: 2, sm: 2.5, md: 3 },
      }}
    >
      <AstrologyCommissionBanner
        onCommissionLoaded={(val) => setPlatformCommission(val)}
        onCommissionUpdated={(val) => {
          setPlatformCommission(val);
          fetchAstrologers();
        }}
      />

      <AdminPageHeader
        title="Astrologers"
        subtitle="Manage, verify, and view all registered astrologers for 1Pooja"
        searchPlaceholder="Search astrologers by name, email, phone..."
        searchValue={searchValue}
        onSearchChange={(val: string) => {
          setSearchValue(val);
          setPage(0);
        }}
        actionButtonText="Add Astrologer"
        actionButtonHref="/admin/astrologers/add"
        actionButtonIcon={<AddIcon />}
      />

      <AdminDataTable
        minWidth={850}
        renderMobileCard={renderMobileAstrologerCard}
        columns={columns}
        data={astrologers}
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
        keyExtractor={(astrologer) => astrologer.id}
        getRowHref={(astrologer) => `/admin/purohits/${astrologer.id}`}
        emptyMessage="No astrologers found matching your criteria."
      />

      <AstrologerStatusDialog
        target={statusChangeTarget}
        rejectionReason={rejectionReason}
        onRejectionReasonChange={setRejectionReason}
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
