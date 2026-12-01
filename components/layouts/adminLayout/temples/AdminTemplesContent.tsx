"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import {
  deleteTempleAPI,
  getTemplesAPI,
  updateTempleStatusAPI,
  updateTempleVerificationAPI,
} from "@/api/templeControllers";
import AdminDataTable, {
  Column,
} from "@/components/layouts/adminLayout/common/AdminDataTable";
import AdminPageHeader from "@/components/layouts/adminLayout/common/AdminPageHeader";
import AdminStatusSelect from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import ConfirmDeleteDialog from "@/components/widgets/ConfirmDeleteDialog";
import ConfirmStatusDialog from "@/components/widgets/ConfirmStatusDialog";
import { useSnackbarStore } from "@/stores/snackbarStore";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Box, Chip, Paper, TextField, Tooltip, Typography } from "@mui/material";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { ITemple } from "@/utils/types";
import AdminTableActionMenu from "../common/AdminTableActionMenu";

const PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' rx='8' fill='%23e2e8f0'/%3E%3Cpath d='M16 30 Q24 18 32 30' stroke='%2394a3b8' stroke-width='2' fill='none'/%3E%3Ccircle cx='20' cy='22' r='3' fill='%2394a3b8'/%3E%3C/svg%3E";

const STATUS_TABS = [
  { id: "All Status", label: "All" },
  { id: "Active", label: "Active" },
  { id: "Inactive", label: "Inactive" },
];

import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";

export default function AdminTemplesContent() {
  const router = useRouter();

  const [isMounted, setIsMounted] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [temples, setTemples] = useState<ITemple[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<number | string | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [statusChangeTarget, setStatusChangeTarget] = useState<any>(null);
  const [verificationTarget, setVerificationTarget] = useState<{
    temple: ITemple;
    newStatus: "APPROVED" | "REJECTED" | "PENDING";
  } | null>(null);
  const [verificationRemarks, setVerificationRemarks] = useState("");
  const [remarksError, setRemarksError] = useState("");
  const [updatingVerification, setUpdatingVerification] = useState(false);
  const { showSnackbar } = useSnackbarStore();

  const fetchTemples = useCallback(async () => {
    try {
      setLoading(true);
      const isActiveParam =
        statusFilter === "Active"
          ? true
          : statusFilter === "Inactive"
            ? false
            : undefined;
      const res = await getTemplesAPI(
        page + 1,
        rowsPerPage,
        searchValue,
        isActiveParam
      );
      if (res.success && res.data) {
        const templeList = Array.isArray(res.data) ? res.data : res.data.data || [];
        setTemples(templeList);
        setTotalCount(res.pagination?.total || templeList.length);
      } else {
        setTemples([]);
        setTotalCount(0);
      }
    } catch (err) {
      console.error("Failed to fetch temples", err);
      showSnackbar("Error loading temples", "error");
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchValue, statusFilter, showSnackbar]);

  useEffect(() => {
    const savedPagination = getTablePaginationState("admin_temples_state", {
      defaultStatus: "All Status",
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
    const timer = setTimeout(() => {
      fetchTemples();
    }, 400);
    return () => clearTimeout(timer);
  }, [fetchTemples, isMounted]);

  useEffect(() => {
    if (!isMounted) return;
    syncTablePagination(
      "admin_temples_state",
      { page, rowsPerPage, status: statusFilter },
      { defaultStatus: "All Status", defaultLimit: 10 }
    );
  }, [page, rowsPerPage, statusFilter, isMounted]);

  const confirmStatusChange = async () => {
    if (!statusChangeTarget) return;
    try {
      const res = await updateTempleStatusAPI(
        statusChangeTarget.temple.id,
        statusChangeTarget.isActive
      );
      if (res.success) {
        showSnackbar("Temple status updated successfully", "success");
        setTemples(
          temples.map((t) =>
            t.id === statusChangeTarget.temple.id
              ? { ...t, isActive: statusChangeTarget.isActive }
              : t
          )
        );
      } else {
        showSnackbar(res.message || "Failed to update status", "error");
      }
    } catch (error) {
      console.error(error);
      showSnackbar("Error updating temple status", "error");
    }
    setStatusChangeTarget(null);
  };

  const confirmVerificationChange = async () => {
    if (!verificationTarget) return;

    if (verificationTarget.newStatus === "REJECTED" && !verificationRemarks.trim()) {
      setRemarksError("Please provide rejection remarks.");
      return;
    }

    try {
      setUpdatingVerification(true);
      const res = await updateTempleVerificationAPI(
        verificationTarget.temple.id,
        verificationTarget.newStatus,
        verificationRemarks
      );

      if (res?.success || res?.statusCode === 200) {
        showSnackbar(res?.message || "Temple verification updated successfully", "success");
        setTemples((prev) =>
          prev.map((t) =>
            t.id === verificationTarget.temple.id
              ? {
                  ...t,
                  verificationStatus: verificationTarget.newStatus,
                  verificationRemarks:
                    verificationTarget.newStatus === "REJECTED"
                      ? verificationRemarks.trim()
                      : null,
                }
              : t
          )
        );
        setVerificationTarget(null);
        setVerificationRemarks("");
        setRemarksError("");
      } else {
        showSnackbar(res?.message || "Failed to update verification status", "error");
      }
    } catch (error: any) {
      console.error("Verification update error:", error);
      showSnackbar(
        error.response?.data?.message || error.message || "Error updating verification status",
        "error"
      );
    } finally {
      setUpdatingVerification(false);
    }
  };

  const confirmDelete = async () => {
    if (deleteTarget) {
      try {
        const res = await deleteTempleAPI(deleteTarget);
        if (res.success) {
          showSnackbar("Temple deleted successfully", "success");
          setTemples(temples.filter((t) => t.id !== deleteTarget));
          setTotalCount((prev) => Math.max(0, prev - 1));
        } else {
          showSnackbar(res.message || "Failed to delete temple", "error");
        }
      } catch (error: any) {
        showSnackbar(
          error.response?.data?.message || "Error deleting temple",
          "error"
        );
      }
    }
    setDeleteTarget(null);
  };

  const getTempleLocation = (temple: ITemple) =>
    [temple.city, temple.state].filter(Boolean).join(", ") || "N/A";

  const getTempleImage = (temple: ITemple) =>
    temple.downloadUrl || temple.imageUrl || (temple as any).image || PLACEHOLDER;

  const getTempleActions = (temple: ITemple) => {
    const slugOrId = temple.slug || temple.id;
    return [
      {
        label: "View Details",
        icon: <VisibilityIcon fontSize="small" />,
        href: `/admin/temples/${slugOrId}`,
      },
      {
        label: "Edit",
        icon: <EditIcon fontSize="small" />,
        href: `/admin/temples/edit/${slugOrId}`,
      },
      {
        label: "Delete",
        icon: <DeleteIcon fontSize="small" />,
        onClick: () => setDeleteTarget(temple.id),
        color: "#ef4444",
      },
    ];
  };

  const renderVerificationControl = (temple: ITemple) => {
    const rawStatus = temple.verificationStatus || "PENDING";
    const vStatus = rawStatus.toUpperCase();
    const isPending = vStatus === "PENDING";

    const badgeOrSelect = (
      <AdminStatusSelect
        size="small"
        value={vStatus}
        readOnly={!isPending}
        options={[
          { value: "PENDING", label: "PENDING" },
          { value: "APPROVED", label: "APPROVED" },
          { value: "REJECTED", label: "REJECTED" },
        ]}
        onChange={(val) => {
          if (val === vStatus) return;
          setVerificationTarget({
            temple,
            newStatus: val as "APPROVED" | "REJECTED" | "PENDING",
          });
          setVerificationRemarks("");
          setRemarksError("");
        }}
      />
    );

    if (vStatus === "REJECTED" && temple.verificationRemarks) {
      return (
        <Tooltip
          title={`Remarks: ${temple.verificationRemarks}`}
          arrow
          placement="top"
        >
          <Box sx={{ display: "inline-block", cursor: "help" }}>
            {badgeOrSelect}
          </Box>
        </Tooltip>
      );
    }

    return badgeOrSelect;
  };

  const renderActiveStatusControl = (temple: ITemple) => {
    const isAct = temple.isActive ?? true;
    return (
      <AdminStatusSelect
        size="small"
        value={isAct ? "Active" : "Inactive"}
        options={[
          { value: "Active", label: "Active" },
          { value: "Inactive", label: "Inactive" },
        ]}
        onChange={(val) =>
          setStatusChangeTarget({
            temple,
            isActive: val === "Active",
          })
        }
      />
    );
  };

  const columns: Column<ITemple>[] = [
    {
      id: "name",
      label: "TEMPLE",
      width: "36%",
      minWidth: 260,
      render: (temple: ITemple) => {
        const slugOrId = temple.slug || temple.id;
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "10px",
                overflow: "hidden",
                bgcolor: "#f1f5f9",
                flexShrink: 0,
                position: "relative",
                border: "1px solid #E2E8F0",
              }}
            >
              <Image
                src={getTempleImage(temple)}
                alt={temple.name || "Temple"}
                fill
                sizes="44px"
                style={{ objectFit: "cover" }}
                unoptimized
              />
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                component={NextLink}
                href={`/admin/temples/${slugOrId}`}
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  fontSize: "0.95rem",
                  color: "#1e293b",
                  textDecoration: "none",
                  lineHeight: 1.3,
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  "&:hover": {
                    color: COLORS.PRIMARY,
                  },
                }}
              >
                {temple.name || "Untitled Temple"}
              </Typography>
              {temple.primaryDeity && (
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "0.78rem",
                    color: "#94a3b8",
                    mt: 0.2,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {temple.primaryDeity}
                </Typography>
              )}
            </Box>
          </Box>
        );
      },
    },
    {
      id: "city",
      label: "LOCATION",
      width: "22%",
      minWidth: 160,
      render: (temple: ITemple) => (
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 600,
            fontSize: "0.9rem",
            color: "#475569",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {getTempleLocation(temple)}
        </Typography>
      ),
    },
    {
      id: "verificationStatus" as keyof ITemple,
      label: "VERIFICATION STATUS",
      width: "18%",
      minWidth: 145,
      render: (temple: ITemple) => renderVerificationControl(temple),
    },
    {
      id: "status",
      label: "STATUS",
      width: "14%",
      minWidth: 120,
      render: (temple: ITemple) => renderActiveStatusControl(temple),
    },
    {
      id: "actions",
      label: "ACTIONS",
      align: "right",
      width: "10%",
      minWidth: 75,
      render: (temple: ITemple) => (
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <AdminTableActionMenu actions={getTempleActions(temple)} />
        </Box>
      ),
    },
  ];

  const renderMobileTempleCard = (temple: ITemple, index: number) => {
    const slugOrId = temple.slug || temple.id;
    const vStatus = (temple.verificationStatus || "PENDING").toUpperCase();
    const timingsDisplay =
      temple.openingTime && temple.closingTime
        ? `${temple.openingTime} - ${temple.closingTime}`
        : temple.openingTime || temple.closingTime || null;

    return (
      <Paper
        key={temple.id || index}
        elevation={0}
        onClick={() => router.push(`/admin/temples/${slugOrId}`)}
        sx={{
          p: 1.8,
          borderRadius: "14px",
          border: "1px solid #EFEAE3",
          bgcolor: "#FFFFFF",
          boxShadow: "0 1px 4px rgba(44, 24, 16, 0.04)",
          cursor: "pointer",
          display: "flex",
          flexDirection: "column",
          gap: 1.4,
          transition: "all 0.2s ease",
          "&:hover": {
            borderColor: "#E2D9CC",
            boxShadow: "0 4px 12px rgba(44, 24, 16, 0.08)",
          },
        }}
      >
        {/* Top Row: Verification Pill + Status & Actions */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box onClick={(e) => e.stopPropagation()}>
            {renderVerificationControl(temple)}
          </Box>

          <Box
            sx={{ display: "flex", alignItems: "center", gap: 0.8 }}
            onClick={(e) => e.stopPropagation()}
          >
            {renderActiveStatusControl(temple)}
            <AdminTableActionMenu actions={getTempleActions(temple)} />
          </Box>
        </Box>

        {/* Body: Thumbnail + Temple Name + Primary Deity */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.4 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: "10px",
              overflow: "hidden",
              bgcolor: "#f1f5f9",
              flexShrink: 0,
              position: "relative",
              border: "1px solid #E2E8F0",
            }}
          >
            <Image
              src={getTempleImage(temple)}
              alt={temple.name || "Temple"}
              fill
              sizes="48px"
              style={{ objectFit: "cover" }}
              unoptimized
            />
          </Box>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "14px",
                color: "#1e293b",
                lineHeight: 1.3,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {temple.name || "Untitled Temple"}
            </Typography>
            {temple.primaryDeity && (
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "12px",
                  color: "#64748b",
                  mt: 0.25,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {temple.primaryDeity}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Info Grid: Location & Timings / Deity */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: timingsDisplay
              ? "minmax(0, 1.15fr) minmax(0, 0.95fr)"
              : "1fr",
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
              Location
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#1e293b",
                fontWeight: 700,
                lineHeight: 1.35,
                wordBreak: "break-word",
              }}
            >
              {getTempleLocation(temple)}
            </Typography>
          </Box>

          {timingsDisplay && (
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
                Timings
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "12.5px",
                  color: "#475569",
                  fontWeight: 600,
                  lineHeight: 1.35,
                }}
              >
                {timingsDisplay}
              </Typography>
            </Box>
          )}
        </Box>

        {vStatus === "REJECTED" && temple.verificationRemarks && (
          <Chip
            label={`Remarks: ${temple.verificationRemarks}`}
            size="small"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: "11.5px",
              fontWeight: 500,
              bgcolor: "#fef2f2",
              color: "#dc2626",
              border: "1px solid #fecaca",
              borderRadius: "8px",
              height: "auto",
              py: 0.4,
              justifyContent: "flex-start",
              "& .MuiChip-label": {
                whiteSpace: "normal",
                lineHeight: 1.35,
              },
            }}
          />
        )}
      </Paper>
    );
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5, md: 3 } }}>
      <AdminPageHeader
        title="Temples"
        subtitle="Manage temples, locations, and details"
        searchPlaceholder="Search temples by name or city..."
        searchValue={searchValue}
        onSearchChange={(val) => {
          setSearchValue(val);
          setPage(0);
        }}
        actionButtonText="Add Temple"
        actionButtonHref="/admin/temples/add"
        actionButtonIcon={<AddIcon />}
      />

      <AdminDataTable<ITemple>
        columns={columns}
        data={temples}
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
        keyExtractor={(temple: ITemple) => temple.id}
        getRowHref={(temple) => `/admin/temples/${temple.slug || temple.id}`}
        renderMobileCard={renderMobileTempleCard}
        minWidth={900}
        emptyMessage="No temples found matching your criteria."
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title="Confirm Temple Deletion"
        itemName={temples.find((t) => t.id === deleteTarget)?.name}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      {/* Status Change Confirmation Dialog */}
      <ConfirmStatusDialog
        open={Boolean(statusChangeTarget)}
        title="Change Temple Status"
        itemName={statusChangeTarget?.temple?.name}
        newStatus={statusChangeTarget?.isActive ? "Active" : "Inactive"}
        onClose={() => setStatusChangeTarget(null)}
        onConfirm={confirmStatusChange}
      />

      {/* Verification Status Change Confirmation Dialog */}
      <ConfirmStatusDialog
        open={Boolean(verificationTarget)}
        title={
          verificationTarget?.newStatus === "REJECTED"
            ? "Reject Temple Verification"
            : verificationTarget?.newStatus === "APPROVED"
              ? "Approve Temple Verification"
              : "Update Verification Status"
        }
        itemName={verificationTarget?.temple?.name}
        newStatus={verificationTarget?.newStatus}
        loading={updatingVerification}
        customMessage={
          verificationTarget?.newStatus === "REJECTED" ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 0.5 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "0.95rem",
                  color: "#475569",
                }}
              >
                Are you sure you want to reject the verification for{" "}
                <strong>&quot;{verificationTarget?.temple?.name}&quot;</strong>?
                Please provide rejection remarks below:
              </Typography>
              <TextField
                multiline
                rows={3}
                placeholder="Enter remarks for rejecting this temple..."
                value={verificationRemarks}
                onChange={(e) => {
                  setVerificationRemarks(e.target.value);
                  if (remarksError) setRemarksError("");
                }}
                error={Boolean(remarksError)}
                helperText={remarksError}
                fullWidth
                size="small"
                autoFocus
                sx={{
                  "& .MuiOutlinedInput-root": {
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "0.9rem",
                    borderRadius: "8px",
                  },
                }}
              />
            </Box>
          ) : undefined
        }
        onClose={() => {
          if (!updatingVerification) {
            setVerificationTarget(null);
            setVerificationRemarks("");
            setRemarksError("");
          }
        }}
        onConfirm={confirmVerificationChange}
      />
    </Box>
  );
}
