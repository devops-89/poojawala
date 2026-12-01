"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import {
  deleteComplaintAPI,
  getAllComplaintsAPI,
  getComplaintByIdAPI,
  updateComplaintStatusAPI,
} from "@/api/complaintControllers";
import AdminDataTable, {
  Column,
} from "@/components/layouts/adminLayout/common/AdminDataTable";
import AdminPageHeader from "@/components/layouts/adminLayout/common/AdminPageHeader";
import AdminStatusSelect, {
  getStatusTheme,
} from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import { adminFieldSx } from "@/components/layouts/adminLayout/services/ServiceBasicFields";
import ConfirmDeleteDialog from "@/components/widgets/ConfirmDeleteDialog";
import ConfirmStatusDialog from "@/components/widgets/ConfirmStatusDialog";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { sanitizeAdminSearchTerm } from "@/utils/helpers";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import AdminTableActionMenu from "../common/AdminTableActionMenu";
import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";

export enum COMPLAINT_STATUS {
  OPEN = "OPEN",
  UNDER_REVIEW = "UNDER_REVIEW",
  RESOLVED = "RESOLVED",
  REJECTED = "REJECTED",
  CLOSED = "CLOSED",
}

const STATUS_TABS = [
  { id: "All", label: "All" },
  { id: COMPLAINT_STATUS.OPEN, label: "Open" },
  { id: COMPLAINT_STATUS.UNDER_REVIEW, label: "Under Review" },
  { id: COMPLAINT_STATUS.RESOLVED, label: "Resolved" },
  { id: COMPLAINT_STATUS.REJECTED, label: "Rejected" },
  { id: COMPLAINT_STATUS.CLOSED, label: "Closed" },
];

const getComplaintUserInfo = (item: any) => {
  const userObj = item.raisedBy;
  const userName = userObj
    ? `${userObj.firstName || ""} ${userObj.lastName || ""}`.trim() || "Unknown"
    : "Unknown";
  const userRole = String(userObj?.role || "UNKNOWN").toUpperCase();
  return { userName, userRole };
};

const getComplaintDate = (item: any) =>
  item.createdAt
    ? new Date(item.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";

const renderUserRoleChip = (userRole: string) => {
  const isCustomer = userRole === "CUSTOMER";
  return (
    <Chip
      label={userRole}
      size="small"
      sx={{
        bgcolor: isCustomer ? "#DBEAFE" : "#F3E8FF",
        color: isCustomer ? "#2563EB" : "#9333EA",
        fontSize: "10px",
        fontWeight: 700,
        height: 20,
        borderRadius: "6px",
        fontFamily: FONTS.OUTFIT,
        "& .MuiChip-label": { px: 0.9 },
      }}
    />
  );
};

export default function AdminComplaintsContent() {
  const initialPagination = getTablePaginationState("admin_complaints_state", {
    defaultStatus: "All",
    defaultLimit: 10,
  });
  const [statusFilter, setStatusFilter] = useState(initialPagination.status);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [isModalLoading, setIsModalLoading] = useState(false);

  const [complaints, setComplaints] = useState<any[]>([]);
  const [page, setPage] = useState(initialPagination.page);
  const [rowsPerPage, setRowsPerPage] = useState(initialPagination.rowsPerPage);
  const [totalCount, setTotalCount] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState<number | string | null>(null);
  const [statusUpdateTarget, setStatusUpdateTarget] = useState<{
    id: string | number;
    newStatus: string;
  } | null>(null);
  const [adminRemark, setAdminRemark] = useState("");
  const [remarkTouched, setRemarkTouched] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [loading, setLoading] = useState(false);

  const { showSnackbar } = useSnackbarStore();

  const fetchComplaints = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getAllComplaintsAPI(page + 1, rowsPerPage, statusFilter);
      if (res.success && res.data?.data) {
        setComplaints(res.data.data);
        setTotalCount(res.data.meta?.total || res.data.pagination?.total || 0);
      }
    } catch (err) {
      console.error("Failed to fetch complaints", err);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, statusFilter]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  useEffect(() => {
    syncTablePagination(
      "admin_complaints_state",
      { page, rowsPerPage, status: statusFilter },
      { defaultStatus: "All", defaultLimit: 10 }
    );
  }, [page, rowsPerPage, statusFilter]);

  const confirmStatusChange = async () => {
    if (!statusUpdateTarget) return;

    if (
      (statusUpdateTarget.newStatus === COMPLAINT_STATUS.REJECTED ||
        statusUpdateTarget.newStatus === COMPLAINT_STATUS.RESOLVED) &&
      !adminRemark.trim()
    ) {
      setRemarkTouched(true);
      const notesLabel =
        statusUpdateTarget.newStatus === COMPLAINT_STATUS.REJECTED
          ? "Rejection notes"
          : "Resolution notes";
      showSnackbar(
        `${notesLabel} are required when marking a complaint as ${statusUpdateTarget.newStatus.replace(/_/g, " ")}`,
        "error"
      );
      return;
    }

    try {
      setIsUpdatingStatus(true);
      const res = await updateComplaintStatusAPI(
        statusUpdateTarget.id,
        statusUpdateTarget.newStatus,
        adminRemark
      );
      if (res.success) {
        showSnackbar("Complaint status updated", "success");
        fetchComplaints();
        setStatusUpdateTarget(null);
        setAdminRemark("");
        setRemarkTouched(false);
      } else {
        showSnackbar(res.message || "Failed to update status", "error");
      }
    } catch (err: any) {
      showSnackbar(err.response?.data?.message || "Error updating status", "error");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleViewDetails = useCallback(
    async (id: string | number) => {
      try {
        setIsModalLoading(true);
        const res = await getComplaintByIdAPI(id);
        if (res.success && res.data) {
          setSelectedComplaint(res.data);
        }
      } catch (err: any) {
        showSnackbar(err.response?.data?.message || "Error fetching details", "error");
      } finally {
        setIsModalLoading(false);
      }
    },
    [showSnackbar],
  );

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await deleteComplaintAPI(deleteTarget);
      if (res.success) {
        showSnackbar("Complaint deleted successfully", "success");
        fetchComplaints();
      }
    } catch (err: any) {
      showSnackbar(err.response?.data?.message || "Error deleting complaint", "error");
    } finally {
      setDeleteTarget(null);
    }
  };

  const filteredComplaints = useMemo(() => {
    const q = sanitizeAdminSearchTerm(searchTerm).toLowerCase();
    if (!q) return complaints;
    return complaints.filter((item) => {
      const idStr = `c-${item.id ?? ""}`;
      const category = String(item.category || "").replace(/_/g, " ").toLowerCase();
      const { userName, userRole } = getComplaintUserInfo(item);
      const status = String(item.status || "").replace(/_/g, " ").toLowerCase();
      return (
        idStr.includes(q) ||
        String(item.id ?? "").includes(q) ||
        category.includes(q) ||
        userName.toLowerCase().includes(q) ||
        userRole.toLowerCase().includes(q) ||
        status.includes(q)
      );
    });
  }, [complaints, searchTerm]);

  const getComplaintActions = useCallback(
    (item: any) => [
      {
        label: "View Details",
        icon: <VisibilityIcon fontSize="small" />,
        onClick: () => handleViewDetails(item.id),
      },
      {
        label: "Delete",
        icon: <DeleteIcon fontSize="small" />,
        onClick: () => setDeleteTarget(item.id),
        color: "#ef4444",
      },
    ],
    [handleViewDetails],
  );

  const renderComplaintStatusControl = (item: any) => {
    const currentStatus = (item.status || "OPEN").toUpperCase().trim();
    const isFinal =
      currentStatus === COMPLAINT_STATUS.REJECTED ||
      currentStatus === COMPLAINT_STATUS.CLOSED ||
      currentStatus === COMPLAINT_STATUS.RESOLVED;

    const availableStatuses = Object.values(COMPLAINT_STATUS).filter((s) => {
      if (currentStatus === COMPLAINT_STATUS.UNDER_REVIEW && s === COMPLAINT_STATUS.OPEN) {
        return false;
      }
      return true;
    });

    return (
      <AdminStatusSelect
        size="small"
        value={currentStatus}
        readOnly={isFinal}
        options={availableStatuses.map((s) => ({
          value: s,
          label: s.replace(/_/g, " "),
        }))}
        onChange={(newStatus) => {
          if (newStatus.toUpperCase() === currentStatus) return;
          setStatusUpdateTarget({ id: item.id, newStatus: newStatus.toUpperCase() });
          setAdminRemark("");
          setRemarkTouched(false);
        }}
      />
    );
  };

  const columns: Column<any>[] = useMemo(
    () => [
      {
        id: "id",
        label: "COMPLAINT ID",
        width: "13%",
        minWidth: 105,
        render: (item) => (
          <Typography
            sx={{
              fontWeight: 700,
              color: "#EF4444",
              fontFamily: FONTS.OUTFIT,
              fontSize: "13.5px",
              whiteSpace: "nowrap",
            }}
          >
            C-{item.id}
          </Typography>
        ),
      },
      {
        id: "category",
        label: "CATEGORY",
        width: "22%",
        minWidth: 165,
        render: (item) => (
          <Typography
            noWrap
            sx={{
              color: "#1E293B",
              fontFamily: FONTS.OUTFIT,
              fontSize: "13.5px",
              fontWeight: 600,
            }}
          >
            {item.category?.replace(/_/g, " ") || "-"}
          </Typography>
        ),
      },
      {
        id: "user",
        label: "USER",
        width: "24%",
        minWidth: 175,
        render: (item) => {
          const { userName, userRole } = getComplaintUserInfo(item);
          return (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.85, minWidth: 0 }}>
              <Typography
                noWrap
                sx={{
                  fontWeight: 700,
                  color: "#1E293B",
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "13.5px",
                }}
              >
                {userName}
              </Typography>
              {renderUserRoleChip(userRole)}
            </Box>
          );
        },
      },
      {
        id: "createdAt",
        label: "CREATED ON",
        width: "14%",
        minWidth: 115,
        render: (item) => (
          <Typography
            sx={{
              color: "#64748B",
              fontFamily: FONTS.OUTFIT,
              fontSize: "13px",
              whiteSpace: "nowrap",
            }}
          >
            {getComplaintDate(item)}
          </Typography>
        ),
      },
      {
        id: "status",
        label: "STATUS",
        width: "19%",
        minWidth: 150,
        render: (item) => renderComplaintStatusControl(item),
      },
      {
        id: "actions",
        label: "ACTIONS",
        width: "8%",
        minWidth: 75,
        align: "right",
        render: (item) => (
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <AdminTableActionMenu actions={getComplaintActions(item)} />
          </Box>
        ),
      },
    ],
    [getComplaintActions],
  );

  const renderMobileComplaintCard = (item: any, index: number) => {
    const { userName, userRole } = getComplaintUserInfo(item);
    return (
      <Paper
        key={item.id ?? index}
        elevation={0}
        onClick={() => handleViewDetails(item.id)}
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
        {/* Top Row: Complaint ID + Role Chip on Left, Status + Actions on Right */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap", minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "13px",
                color: "#EF4444",
                whiteSpace: "nowrap",
              }}
            >
              C-{item.id}
            </Typography>
            {renderUserRoleChip(userRole)}
          </Box>

          <Box
            sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
            onClick={(e) => e.stopPropagation()}
          >
            {renderComplaintStatusControl(item)}
            <AdminTableActionMenu actions={getComplaintActions(item)} />
          </Box>
        </Box>

        {/* Middle Row: User Name & Description Snippet */}
        <Box sx={{ minWidth: 0 }}>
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
            {userName}
          </Typography>
          <Typography
            noWrap
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: "12px",
              color: "#64748B",
              mt: 0.2,
            }}
          >
            {item.description || item.category?.replace(/_/g, " ") || "-"}
          </Typography>
        </Box>

        {/* Bottom Info Grid: Category & Created Date */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.25fr) minmax(0, 0.75fr)",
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
              }}
            >
              Category
            </Typography>
            <Typography
              noWrap
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#1E293B",
                fontWeight: 700,
                lineHeight: 1.35,
                mt: 0.15,
              }}
            >
              {item.category?.replace(/_/g, " ") || "-"}
            </Typography>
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
              }}
            >
              Created On
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#475569",
                fontWeight: 600,
                lineHeight: 1.35,
                mt: 0.15,
              }}
            >
              {getComplaintDate(item)}
            </Typography>
          </Box>
        </Box>
      </Paper>
    );
  };

  const selectedStatusTheme = selectedComplaint
    ? getStatusTheme(selectedComplaint.status || "OPEN")
    : null;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: 2, sm: 2.5, md: 3 },
      }}
    >
      <AdminPageHeader
        title="Complaints"
        subtitle="Track and resolve customer & purohit issues"
        searchPlaceholder="Search ID, Category, User..."
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        actionButtonText="Refresh Data"
        actionButtonIcon={<RefreshIcon />}
        onActionButtonClick={fetchComplaints}
      />

      <AdminDataTable
        columns={columns}
        data={filteredComplaints}
        isLoading={loading}
        totalCount={searchTerm.trim() ? filteredComplaints.length : totalCount}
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
        minWidth={850}
        keyExtractor={(item) => item.id}
        onRowClick={(item) => handleViewDetails(item.id)}
        renderMobileCard={renderMobileComplaintCard}
        emptyMessage="No complaints found matching your criteria."
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title="Confirm Complaint Deletion"
        itemName={deleteTarget ? `Complaint C-${deleteTarget}` : undefined}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <ConfirmStatusDialog
        open={Boolean(statusUpdateTarget)}
        title={
          statusUpdateTarget?.newStatus === COMPLAINT_STATUS.REJECTED
            ? "Reject Complaint"
            : statusUpdateTarget?.newStatus === COMPLAINT_STATUS.RESOLVED
              ? "Resolve Complaint"
              : "Update Complaint Status"
        }
        itemName={statusUpdateTarget ? `Complaint C-${statusUpdateTarget.id}` : undefined}
        newStatus={statusUpdateTarget?.newStatus.replace(/_/g, " ")}
        loading={isUpdatingStatus}
        customMessage={
          statusUpdateTarget?.newStatus === COMPLAINT_STATUS.REJECTED ||
          statusUpdateTarget?.newStatus === COMPLAINT_STATUS.RESOLVED ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 1 }}>
              <Typography sx={{ color: "#475569", fontFamily: FONTS.OUTFIT, fontSize: { xs: "13px", sm: "14px" } }}>
                {statusUpdateTarget.newStatus === COMPLAINT_STATUS.REJECTED ? (
                  <>
                    Rejection notes are required when marking status as <strong>REJECTED</strong>:
                  </>
                ) : (
                  <>
                    Resolution notes are required when marking status as <strong>RESOLVED</strong>:
                  </>
                )}
              </Typography>
              <TextField
                fullWidth
                size="small"
                multiline
                rows={3}
                label={
                  statusUpdateTarget.newStatus === COMPLAINT_STATUS.REJECTED
                    ? "Rejection Notes (Required) *"
                    : "Resolution Notes (Required) *"
                }
                placeholder={
                  statusUpdateTarget.newStatus === COMPLAINT_STATUS.REJECTED
                    ? "Enter reason for rejection..."
                    : "Enter resolution details..."
                }
                variant="outlined"
                value={adminRemark}
                onChange={(e) => {
                  setAdminRemark(e.target.value);
                  if (remarkTouched && e.target.value.trim() !== "") {
                    setRemarkTouched(false);
                  }
                }}
                error={remarkTouched && adminRemark.trim() === ""}
                helperText={
                  remarkTouched && adminRemark.trim() === ""
                    ? statusUpdateTarget.newStatus === COMPLAINT_STATUS.REJECTED
                      ? "Notes are required to reject."
                      : "Notes are required to resolve."
                    : ""
                }
                sx={adminFieldSx}
              />
            </Box>
          ) : undefined
        }
        onClose={() => {
          if (isUpdatingStatus) return;
          setStatusUpdateTarget(null);
          setRemarkTouched(false);
          setAdminRemark("");
        }}
        onConfirm={confirmStatusChange}
      />

      <Dialog
        open={Boolean(selectedComplaint) || isModalLoading}
        onClose={() => setSelectedComplaint(null)}
        maxWidth="md"
        fullWidth
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: { xs: "16px", sm: "18px" },
            border: "1px solid #F0E6DC",
            bgcolor: "#FFFFFF",
            overflow: "hidden",
            m: { xs: 2, sm: 3 },
            width: { xs: "calc(100% - 32px)", sm: "100%" },
            outline: "none !important",
          },
        }}
      >
        {isModalLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress sx={{ color: COLORS.PRIMARY }} />
          </Box>
        ) : selectedComplaint ? (
          <>
            <DialogTitle
              sx={{
                px: { xs: 2, sm: 3 },
                py: { xs: 1.75, sm: 2.25 },
                bgcolor: "#FFF8F3",
                borderBottom: "1px solid #F5EBE0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.5,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 800,
                    color: "#0F172A",
                    fontSize: { xs: "16px", sm: "18px" },
                    lineHeight: 1.25,
                  }}
                >
                  Complaint C-{selectedComplaint.id}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: { xs: "12px", sm: "13px" },
                    color: "#64748B",
                    mt: 0.25,
                  }}
                >
                  Created on {getComplaintDate(selectedComplaint)}
                </Typography>
              </Box>
              <IconButton
                size="small"
                onClick={() => setSelectedComplaint(null)}
                sx={{
                  color: "#64748B",
                  bgcolor: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  flexShrink: 0,
                  "&:hover": { bgcolor: "#F8FAFC" },
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </DialogTitle>

            <DialogContent
              sx={{
                px: { xs: 2, sm: 3 },
                pt: { xs: "18px !important", sm: "24px !important" },
                pb: { xs: 2, sm: 3 },
              }}
            >
              <Grid container spacing={{ xs: 1.75, sm: 2.25 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box
                    sx={{
                      p: { xs: 1.5, sm: 2 },
                      borderRadius: "12px",
                      bgcolor: "#FAF8F5",
                      border: "1px solid #EFEAE3",
                      height: "100%",
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "11px",
                        color: "#94A3B8",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        mb: 0.5,
                      }}
                    >
                      Category
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        color: "#0F172A",
                        fontFamily: FONTS.OUTFIT,
                        fontSize: { xs: "13.5px", sm: "14.5px" },
                      }}
                    >
                      {selectedComplaint.category?.replace(/_/g, " ") || "-"}
                    </Typography>
                  </Box>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box
                    sx={{
                      p: { xs: 1.5, sm: 2 },
                      borderRadius: "12px",
                      bgcolor: "#FAF8F5",
                      border: "1px solid #EFEAE3",
                      height: "100%",
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "11px",
                        color: "#94A3B8",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        mb: 0.5,
                      }}
                    >
                      Status
                    </Typography>
                    <Chip
                      label={selectedComplaint.status?.replace(/_/g, " ")}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "11px",
                        height: 22,
                        borderRadius: "6px",
                        bgcolor: selectedStatusTheme?.bg || "#F1F5F9",
                        color: selectedStatusTheme?.text || "#475569",
                        "& .MuiChip-label": { px: 1 },
                      }}
                    />
                  </Box>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Box
                    sx={{
                      p: { xs: 1.5, sm: 2 },
                      borderRadius: "12px",
                      bgcolor: "#FAF8F5",
                      border: "1px solid #EFEAE3",
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "11px",
                        color: "#94A3B8",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        mb: 0.6,
                      }}
                    >
                      Description
                    </Typography>
                    <Typography
                      sx={{
                        color: "#334155",
                        fontFamily: FONTS.OUTFIT,
                        fontSize: { xs: "13px", sm: "14px" },
                        lineHeight: 1.6,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {selectedComplaint.description || "No description provided."}
                    </Typography>
                  </Box>
                </Grid>

                {selectedComplaint.adminRemark && (
                  <Grid size={{ xs: 12 }}>
                    <Box
                      sx={{
                        p: { xs: 1.5, sm: 2 },
                        borderRadius: "12px",
                        bgcolor:
                          selectedComplaint.status === COMPLAINT_STATUS.REJECTED
                            ? "#FEF2F2"
                            : "#ECFDF5",
                        border: "1px solid",
                        borderColor:
                          selectedComplaint.status === COMPLAINT_STATUS.REJECTED
                            ? "#FECACA"
                            : "#A7F3D0",
                      }}
                    >
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: "11px",
                          color:
                            selectedComplaint.status === COMPLAINT_STATUS.REJECTED
                              ? "#B91C1C"
                              : "#047857",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.04em",
                          mb: 0.6,
                        }}
                      >
                        {selectedComplaint.status === COMPLAINT_STATUS.REJECTED
                          ? "Admin Rejection Notes"
                          : "Admin Resolution Notes"}
                      </Typography>
                      <Typography
                        sx={{
                          color:
                            selectedComplaint.status === COMPLAINT_STATUS.REJECTED
                              ? "#991B1B"
                              : "#065F46",
                          fontWeight: 600,
                          fontFamily: FONTS.OUTFIT,
                          fontSize: { xs: "13px", sm: "14px" },
                          lineHeight: 1.55,
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {selectedComplaint.adminRemark}
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </DialogContent>

            <DialogActions
              sx={{
                px: { xs: 2, sm: 3 },
                py: { xs: 1.5, sm: 2 },
                bgcolor: "#FCFAF8",
                borderTop: "1px solid #F2EAE1",
              }}
            >
              <Button
                onClick={() => setSelectedComplaint(null)}
                variant="contained"
                sx={{
                  bgcolor: COLORS.PRIMARY,
                  color: "white",
                  borderRadius: "10px",
                  textTransform: "none",
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  fontSize: { xs: "13.5px", sm: "14px" },
                  height: { xs: 38, sm: 40 },
                  px: { xs: 3, sm: 3.5 },
                  width: { xs: "100%", sm: "auto" },
                  boxShadow: "none",
                  "&:hover": { bgcolor: COLORS.PRIMARY_DARK, boxShadow: "none" },
                }}
              >
                Close
              </Button>
            </DialogActions>
          </>
        ) : null}
      </Dialog>
    </Box>
  );
}
