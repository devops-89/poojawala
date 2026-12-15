"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import {
  deleteContactMessageAPI,
  getContactMessageByIdAPI,
  getContactMessagesAPI,
  updateContactMessageStatusAPI,
} from "@/api/contactControllers";
import AdminDataTable, {
  Column,
} from "@/components/layouts/adminLayout/common/AdminDataTable";
import AdminPageHeader from "@/components/layouts/adminLayout/common/AdminPageHeader";
import AdminStatusSelect from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import { adminFieldSx } from "@/components/layouts/adminLayout/services/ServiceBasicFields";
import ConfirmDeleteDialog from "@/components/widgets/ConfirmDeleteDialog";
import { useSnackbarStore } from "@/stores/snackbarStore";
import DeleteIcon from "@mui/icons-material/Delete";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import NextLink from "next/link";
import {
  Box,
  Button,
  Chip,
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
import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminTableActionMenu from "../common/AdminTableActionMenu";

const STATUS_TABS = [
  { id: "ALL", label: "All Messages" },
  { id: "DRAFT", label: "Unread (Draft)" },
  { id: "READ", label: "Read" },
];

const VALID_CONTACT_STATUSES = ["DRAFT", "READ"];

const sanitizeContactStatus = (val?: string): string => {
  if (!val) return "ALL";
  const upper = val.toUpperCase();
  if (VALID_CONTACT_STATUSES.includes(upper)) return upper;
  return "ALL";
};

const formatContactStatus = (status?: string): string => {
  if (!status) return "Draft";
  const upper = status.toUpperCase();
  if (upper === "READ") return "Read";
  if (upper === "DRAFT") return "Draft";
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
};

import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";

export default function AdminContactMessagesContent() {
  const initialPagination = getTablePaginationState("admin_contact_messages_state", {
    defaultStatus: "ALL",
    defaultLimit: 10,
  });

  const [messages, setMessages] = useState<any[]>([]);
  const [page, setPage] = useState(initialPagination.page);
  const [rowsPerPage, setRowsPerPage] = useState(initialPagination.rowsPerPage);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(() => sanitizeContactStatus(initialPagination.status));
  const [loading, setLoading] = useState(false);
  const { showSnackbar } = useSnackbarStore();

  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [messageToDelete, setMessageToDelete] = useState<number | null>(null);

  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusToChange, setStatusToChange] = useState<{
    id: number;
    status: string;
    messageObj?: any;
  } | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyError, setReplyError] = useState("");
  const [statusUpdating, setStatusUpdating] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlStatus = params.get("status");
      if (urlStatus && !VALID_CONTACT_STATUSES.includes(urlStatus.toUpperCase())) {
        params.delete("status");
        const newUrl = params.toString()
          ? `${window.location.pathname}?${params.toString()}`
          : window.location.pathname;
        window.history.replaceState(null, "", newUrl);
      }
    }
  }, []);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getContactMessagesAPI(
        page + 1,
        rowsPerPage,
        statusFilter && VALID_CONTACT_STATUSES.includes(statusFilter.toUpperCase())
          ? statusFilter.toUpperCase()
          : undefined,
        search
      );
      if (res.success) {
        const list = res.data?.data || [];
        setMessages(list);
        setTotalCount(res.data?.total || list.length);
      } else {
        showSnackbar(res.message || "Failed to fetch messages", "error");
      }
    } catch {
      showSnackbar("Error fetching messages", "error");
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, statusFilter, search, showSnackbar]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    syncTablePagination(
      "admin_contact_messages_state",
      { page, rowsPerPage, status: statusFilter },
      { defaultStatus: "ALL", defaultLimit: 10 }
    );
  }, [page, rowsPerPage, statusFilter]);

  const fetchMessageById = useCallback(
    async (id: number) => {
      try {
        const res = await getContactMessageByIdAPI(id);
        if (res.success) {
          setSelectedMessage(res.data?.data || res.data);
          setViewModalOpen(true);
        }
      } catch {
        showSnackbar("Error fetching message details", "error");
      }
    },
    [showSnackbar],
  );

  const handleStatusChange = async () => {
    if (!statusToChange) return;

    if (String(statusToChange.status || "").toUpperCase() === "READ" && !replyText.trim()) {
      setReplyError("Reply or note message is required");
      return;
    }

    setStatusUpdating(true);
    try {
      const res = await updateContactMessageStatusAPI(
        statusToChange.id,
        statusToChange.status,
        statusToChange.status === "READ" ? replyText.trim() : undefined
      );
      if (res.success) {
        showSnackbar(res.message || "Status updated successfully", "success");
        fetchMessages();
        setStatusModalOpen(false);
        setReplyText("");
        setReplyError("");
      } else {
        showSnackbar(res.message || "Failed to update status", "error");
      }
    } catch (error: any) {
      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Error updating status";
      const formattedError = Array.isArray(backendMessage)
        ? backendMessage.join(", ")
        : String(backendMessage);
      if (String(statusToChange.status || "").toUpperCase() === "READ" && !replyText.trim()) {
        setReplyError("Reply or note message is required");
        return;
      }
      showSnackbar(formattedError, "error");
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!messageToDelete) return;
    try {
      const res = await deleteContactMessageAPI(messageToDelete);
      if (res.success) {
        showSnackbar("Message deleted successfully", "success");
        fetchMessages();
      }
    } catch (error) {
      showSnackbar("Error deleting message", "error");
    }
    setMessageToDelete(null);
  };

  const renderStatusControl = (msg: any) => {
    const isRead = msg.status === "READ";
    return (
      <AdminStatusSelect
        size="small"
        value={msg.status || "DRAFT"}
        readOnly={isRead}
        textTransform="none"
        options={[
          { value: "DRAFT", label: "Draft" },
          { value: "READ", label: "Read" },
        ]}
        onChange={(newStatus) => {
          setStatusToChange({ id: msg.id, status: newStatus, messageObj: msg });
          setReplyText("");
          setReplyError("");
          setStatusModalOpen(true);
        }}
      />
    );
  };

  const getMessageActions = useCallback(
    (msg: any) => [
      {
        label: "View Message",
        icon: <VisibilityIcon fontSize="small" />,
        onClick: () => fetchMessageById(msg.id),
      },
      {
        label: "Delete",
        icon: <DeleteIcon fontSize="small" />,
        onClick: () => setMessageToDelete(msg.id),
        color: "#ef4444",
      },
    ],
    [fetchMessageById],
  );

  const columns: Column<any>[] = useMemo(
    () => [
      {
        id: "id",
        label: "ID",
        width: "11%",
        minWidth: 85,
        render: (msg) => (
          <Typography
            sx={{
              fontWeight: 700,
              color: COLORS.PRIMARY,
              fontFamily: FONTS.OUTFIT,
              fontSize: "13.5px",
              whiteSpace: "nowrap",
            }}
          >
            CM-{msg.id}
          </Typography>
        ),
      },
      {
        id: "date",
        label: "DATE",
        width: "15%",
        minWidth: 120,
        render: (msg) => (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              color: "#64748B",
              fontSize: "13px",
              whiteSpace: "nowrap",
            }}
          >
            {moment(msg.createdAt).format("MMM DD, YYYY")}
          </Typography>
        ),
      },
      {
        id: "name",
        label: "NAME",
        width: "24%",
        minWidth: 155,
        render: (msg) => (
          <Typography
            noWrap
            sx={{
              fontWeight: 700,
              color: "#1E293B",
              fontFamily: FONTS.OUTFIT,
              fontSize: "13.5px",
            }}
          >
            {msg.name}
          </Typography>
        ),
      },
      {
        id: "email",
        label: "EMAIL",
        width: "28%",
        minWidth: 185,
        render: (msg) => (
          <Typography
            noWrap
            sx={{
              fontFamily: FONTS.OUTFIT,
              color: "#64748B",
              fontSize: "13px",
            }}
          >
            {msg.email}
          </Typography>
        ),
      },
      {
        id: "status",
        label: "STATUS",
        width: "14%",
        minWidth: 125,
        render: (msg) => renderStatusControl(msg),
      },
      {
        id: "actions",
        label: "ACTIONS",
        width: "8%",
        minWidth: 75,
        align: "right",
        render: (msg) => (
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <AdminTableActionMenu actions={getMessageActions(msg)} />
          </Box>
        ),
      },
    ],
    [getMessageActions],
  );

  const renderMobileContactCard = (msg: any, index: number) => (
    <Paper
      key={msg.id ?? index}
      elevation={0}
      onClick={() => fetchMessageById(msg.id)}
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
      {/* Top Row: ID + Date on Left, Status + Actions on Right */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "13px",
              color: COLORS.PRIMARY,
              whiteSpace: "nowrap",
            }}
          >
            CM-{msg.id}
          </Typography>
          <Typography
            noWrap
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: "11.5px",
              color: "#64748B",
              fontWeight: 500,
            }}
          >
            {moment(msg.createdAt).format("MMM DD, YYYY")}
          </Typography>
        </Box>

        <Box
          sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
          onClick={(e) => e.stopPropagation()}
        >
          {renderStatusControl(msg)}
          <AdminTableActionMenu actions={getMessageActions(msg)} />
        </Box>
      </Box>

      {/* Middle Row: Name & Email */}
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
          {msg.name}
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
          {msg.email}
        </Typography>
      </Box>

      {/* Bottom Info Box: Subject & Message Preview */}
      {(msg.subject || msg.message) && (
        <Box
          sx={{
            bgcolor: "#FAF8F5",
            p: 1.2,
            borderRadius: "10px",
            border: "1px solid #F0ECE4",
            minWidth: 0,
          }}
        >
          {msg.subject && (
            <Typography
              noWrap
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#1E293B",
                fontWeight: 700,
                lineHeight: 1.35,
              }}
            >
              {msg.subject}
            </Typography>
          )}
          {msg.message && (
            <Typography
              noWrap
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12px",
                color: "#64748B",
                mt: msg.subject ? 0.25 : 0,
              }}
            >
              {msg.message}
            </Typography>
          )}
        </Box>
      )}
    </Paper>
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5, md: 3 } }}>
      <AdminPageHeader
        title="Contact Messages"
        subtitle="Manage and respond to user inquiries from the contact page."
        searchPlaceholder="Search by name or email..."
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(0);
        }}
        actionButtonText="Refresh Data"
        actionButtonIcon={<RefreshIcon />}
        onActionButtonClick={fetchMessages}
      />

      <AdminDataTable
        columns={columns}
        data={messages}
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
          setStatusFilter(sanitizeContactStatus(tab));
          setPage(0);
        }}
        minWidth={850}
        keyExtractor={(msg) => msg.id}
        onRowClick={(msg) => fetchMessageById(msg.id)}
        renderMobileCard={renderMobileContactCard}
        emptyMessage="No contact messages found."
      />

      <Dialog
        open={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        maxWidth="md"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              borderRadius: { xs: "16px", sm: "18px" },
              border: "1px solid #F0E6DC",
              bgcolor: "#FFFFFF",
              maxWidth: 720,
              width: { xs: "calc(100% - 32px)", sm: "100%" },
              m: { xs: 2, sm: 3 },
              overflow: "hidden",
              outline: "none !important",
              boxShadow: "0 20px 50px rgba(44, 24, 16, 0.14)",
            },
          },
        }}
      >
        {selectedMessage && (
          <>
            <DialogTitle
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                color: "#0F172A",
                bgcolor: "#FFF8F3",
                borderBottom: "1px solid #F5EBE0",
                px: { xs: 2, sm: 3 },
                py: { xs: 1.75, sm: 2.25 },
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.5,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", minWidth: 0 }}>
                <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 800, fontSize: { xs: "16px", sm: "18px" }, color: "#0F172A" }}>
                  Enquiry Details
                </Typography>
                <Chip
                  label={`CM-${selectedMessage.id}`}
                  size="small"
                  sx={{
                    fontWeight: 700,
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "11px",
                    height: 22,
                    bgcolor: "#FFF0E6",
                    color: COLORS.PRIMARY,
                    borderRadius: "6px",
                    "& .MuiChip-label": { px: 1 },
                  }}
                />
              </Box>
              <IconButton
                onClick={() => setViewModalOpen(false)}
                size="small"
                sx={{
                  color: "#64748B",
                  bgcolor: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  flexShrink: 0,
                  "&:hover": { color: "#0F172A", bgcolor: "#F8FAFC" },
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
                display: "flex",
                flexDirection: "column",
                gap: { xs: 2, sm: 2.25 },
              }}
            >
              {/* 1. Associated Service Box if present */}
              {selectedMessage.service && (
                <Box
                  sx={{
                    p: 2.2,
                    background: "linear-gradient(135deg, #FFFBF8 0%, #FFFFFF 100%)",
                    border: "1px solid #FFD9C4",
                    borderRadius: "16px",
                    boxShadow: "0 2px 10px rgba(255, 98, 0, 0.04)",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          bgcolor: COLORS.PRIMARY,
                        }}
                      />
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontWeight: 800,
                          color: COLORS.PRIMARY,
                          fontSize: "0.75rem",
                          textTransform: "uppercase",
                          letterSpacing: "0.8px",
                        }}
                      >
                        Associated Service
                      </Typography>
                    </Box>

                    <NextLink
                      href={`/admin/services/${selectedMessage.service.id || selectedMessage.serviceId}`}
                      target="_blank"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        color: COLORS.PRIMARY,
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        textDecoration: "none",
                        fontFamily: FONTS.OUTFIT,
                        padding: "4px 10px",
                        borderRadius: "8px",
                        backgroundColor: "rgba(255, 98, 0, 0.08)",
                        transition: "all 0.2s ease",
                      }}
                    >
                      <span>View Service</span>
                      <OpenInNewIcon sx={{ fontSize: 14 }} />
                    </NextLink>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 2,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      {selectedMessage.service.iconUrl && (
                        <Box
                          component="img"
                          src={selectedMessage.service.iconUrl}
                          alt={selectedMessage.service.name}
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: "12px",
                            objectFit: "cover",
                            border: "1px solid #fed7aa",
                            bgcolor: "#FAF4EE",
                          }}
                        />
                      )}
                      <Box>
                        <Typography
                          sx={{
                            fontFamily: FONTS.OUTFIT,
                            fontWeight: 800,
                            color: "#1e293b",
                            fontSize: "1.08rem",
                            lineHeight: 1.3,
                          }}
                        >
                          {selectedMessage.service.name}
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: FONTS.OUTFIT,
                            color: "#64748b",
                            fontSize: "0.78rem",
                            mt: 0.2,
                          }}
                        >
                          Service ID: {selectedMessage.service.id || selectedMessage.serviceId}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Mode Tabs / Badges */}
                    <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
                      {selectedMessage.service.isOffline && (
                        <Chip
                          label="Offline"
                          size="small"
                          sx={{
                            bgcolor: "#fef3c7",
                            color: "#92400e",
                            fontWeight: 700,
                            fontSize: "0.75rem",
                            borderRadius: "8px",
                            px: 0.5,
                          }}
                        />
                      )}
                      {selectedMessage.service.isOnline && (
                        <Chip
                          label="Online"
                          size="small"
                          sx={{
                            bgcolor: "#e0f2fe",
                            color: "#0369a1",
                            fontWeight: 700,
                            fontSize: "0.75rem",
                            borderRadius: "8px",
                            px: 0.5,
                          }}
                        />
                      )}
                      {selectedMessage.service.isGlobal && (
                        <Chip
                          label="Global"
                          size="small"
                          sx={{
                            bgcolor: "#dcfce7",
                            color: "#166534",
                            fontWeight: 700,
                            fontSize: "0.75rem",
                            borderRadius: "8px",
                            px: 0.5,
                          }}
                        />
                      )}
                    </Box>
                  </Box>

                  {/* Service Cities Covered */}
                  {Array.isArray(selectedMessage.service.cities) && selectedMessage.service.cities.length > 0 && (
                    <Box sx={{ mt: 1.8, pt: 1.4, borderTop: "1px dashed #fed7aa" }}>
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: "0.76rem",
                          fontWeight: 700,
                          color: "#64748b",
                          mb: 0.8,
                          display: "flex",
                          alignItems: "center",
                          gap: 0.6,
                        }}
                      >
                        <LocationCityIcon sx={{ fontSize: 16, color: COLORS.PRIMARY }} />
                        Service Covered Locations:
                      </Typography>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.8 }}>
                        {selectedMessage.service.cities.map((c: any, idx: number) => {
                          const label =
                            typeof c === "string"
                              ? c
                              : [c?.name, c?.state].filter(Boolean).join(", ");
                          return (
                            <Chip
                              key={idx}
                              label={label}
                              size="small"
                              sx={{
                                fontFamily: FONTS.OUTFIT,
                                fontSize: "0.76rem",
                                fontWeight: 600,
                                bgcolor: "#ffffff",
                                border: "1px solid #fed7aa",
                                color: "#334155",
                                borderRadius: "8px",
                              }}
                            />
                          );
                        })}
                      </Box>
                    </Box>
                  )}
                </Box>
              )}

              {/* 2. Key Details Grid (Customer, Date/Status, Preferred Date, Address) */}
              <Grid container spacing={{ xs: 1.5, sm: 2 }}>
                {/* Customer Details */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box
                    sx={{
                      p: { xs: 1.5, sm: 2 },
                      bgcolor: "#FAF8F5",
                      border: "1px solid #EFEAE3",
                      borderRadius: "12px",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                    }}
                  >
                    <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, color: "#94A3B8", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.5 }}>
                      From Customer
                    </Typography>
                    <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, color: "#0F172A", fontSize: { xs: "14px", sm: "15px" }, wordBreak: "break-word" }}>
                      {selectedMessage.name}
                    </Typography>
                    <Typography sx={{ fontFamily: FONTS.OUTFIT, color: "#64748B", fontSize: { xs: "12.5px", sm: "13px" }, mt: 0.25, wordBreak: "break-all" }}>
                      {selectedMessage.email}
                    </Typography>
                  </Box>
                </Grid>

                {/* Received Date & Status */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box
                    sx={{
                      p: { xs: 1.5, sm: 2 },
                      bgcolor: "#FAF8F5",
                      border: "1px solid #EFEAE3",
                      borderRadius: "12px",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                    }}
                  >
                    <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, color: "#94A3B8", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.5 }}>
                      Received Date & Status
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
                      <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, color: "#0F172A", fontSize: { xs: "13px", sm: "14px" } }}>
                        {moment(selectedMessage.createdAt).format("MMM DD, YYYY · hh:mm A")}
                      </Typography>
                      <Chip
                        label={formatContactStatus(selectedMessage.status)}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontFamily: FONTS.OUTFIT,
                          fontSize: "11px",
                          height: 20,
                          borderRadius: "6px",
                          textTransform: "none !important",
                          "& .MuiChip-label": {
                            px: 1,
                            textTransform: "none !important",
                          },
                          bgcolor: String(selectedMessage.status).toUpperCase() === "READ" ? "#DCFCE7" : "#FEF3C7",
                          color: String(selectedMessage.status).toUpperCase() === "READ" ? "#15803D" : "#B45309",
                        }}
                      />
                    </Box>
                  </Box>
                </Grid>

                {/* Preferred Date & Time (if present) */}
                {selectedMessage.preferredDateTime && (
                  <Grid size={{ xs: 12, sm: selectedMessage.address ? 6 : 12 }}>
                    <Box
                      sx={{
                        p: { xs: 1.5, sm: 2 },
                        bgcolor: "#FAF8F5",
                        border: "1px solid #EFEAE3",
                        borderRadius: "12px",
                        height: "100%",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 1.2,
                      }}
                    >
                      <Box
                        sx={{
                          p: 0.9,
                          borderRadius: "10px",
                          bgcolor: "#FFF0E6",
                          color: COLORS.PRIMARY,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <CalendarMonthIcon sx={{ fontSize: 19 }} />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, color: "#94A3B8", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.25 }}>
                          Preferred Date & Time
                        </Typography>
                        <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, color: "#0F172A", fontSize: { xs: "13px", sm: "14px" } }}>
                          {moment(selectedMessage.preferredDateTime).format("MMM DD, YYYY · hh:mm A")}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}

                {/* Service Address / Location (if present) */}
                {selectedMessage.address && (
                  <Grid size={{ xs: 12, sm: selectedMessage.preferredDateTime ? 6 : 12 }}>
                    <Box
                      sx={{
                        p: { xs: 1.5, sm: 2 },
                        bgcolor: "#FAF8F5",
                        border: "1px solid #EFEAE3",
                        borderRadius: "12px",
                        height: "100%",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 1.2,
                      }}
                    >
                      <Box
                        sx={{
                          p: 0.9,
                          borderRadius: "10px",
                          bgcolor: "#FFF0E6",
                          color: COLORS.PRIMARY,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <LocationOnIcon sx={{ fontSize: 19 }} />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, color: "#94A3B8", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.25 }}>
                          Service Address / Location
                        </Typography>
                        <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 600, color: "#1E293B", fontSize: { xs: "13px", sm: "13.5px" }, lineHeight: 1.45, wordBreak: "break-word" }}>
                          {selectedMessage.address}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}
              </Grid>

              {/* 3. Subject and Message */}
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                <Box
                  sx={{
                    p: { xs: 1.5, sm: 2 },
                    bgcolor: "#FAF8F5",
                    border: "1px solid #EFEAE3",
                    borderRadius: "12px",
                  }}
                >
                  <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, color: "#94A3B8", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.4 }}>
                    Subject
                  </Typography>
                  <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, color: "#0F172A", fontSize: { xs: "14px", sm: "15px" }, wordBreak: "break-word" }}>
                    {selectedMessage.subject}
                  </Typography>
                </Box>

                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 1.5, sm: 2 },
                    bgcolor: "#FAF8F5",
                    border: "1px solid #EFEAE3",
                    borderRadius: "12px",
                  }}
                >
                  <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, color: "#94A3B8", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.5 }}>
                    Enquiry Message
                  </Typography>
                  <Typography sx={{ fontFamily: FONTS.OUTFIT, color: "#334155", whiteSpace: "pre-wrap", lineHeight: 1.6, fontSize: { xs: "13px", sm: "14px" }, wordBreak: "break-word" }}>
                    {selectedMessage.message}
                  </Typography>
                </Paper>
              </Box>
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
                onClick={() => setViewModalOpen(false)}
                variant="contained"
                sx={{
                  bgcolor: COLORS.PRIMARY,
                  color: "white",
                  borderRadius: "10px",
                  textTransform: "none",
                  fontWeight: 700,
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "13.5px", sm: "14px" },
                  height: { xs: 38, sm: 40 },
                  px: { xs: 3, sm: 3.5 },
                  width: { xs: "100%", sm: "auto" },
                  boxShadow: "none",
                  "&:hover": {
                    bgcolor: COLORS.PRIMARY_DARK,
                    boxShadow: "none",
                  },
                }}
              >
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(messageToDelete)}
        title="Confirm Message Deletion"
        itemName={messageToDelete ? `Message CM-${messageToDelete}` : undefined}
        onClose={() => setMessageToDelete(null)}
        onConfirm={handleDelete}
      />

      <Dialog
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        maxWidth="sm"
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
        <DialogTitle
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            color: "#0F172A",
            bgcolor: "#FFF8F3",
            borderBottom: "1px solid #F5EBE0",
            px: { xs: 2, sm: 3 },
            py: { xs: 1.75, sm: 2.25 },
            fontSize: { xs: "16px", sm: "18px" },
          }}
        >
          {statusToChange?.status === "READ" ? "Update Message Status to Read" : "Change Status"}
        </DialogTitle>
        <DialogContent
          sx={{
            px: { xs: 2, sm: 3 },
            pt: { xs: "18px !important", sm: "24px !important" },
            pb: { xs: 2, sm: 2.5 },
          }}
        >
          {statusToChange?.messageObj && (
            <Box
              sx={{
                mb: 2,
                p: { xs: 1.5, sm: 2 },
                bgcolor: "#FAF8F5",
                borderRadius: "12px",
                border: "1px solid #EFEAE3",
              }}
            >
              <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, color: "#0F172A", fontSize: { xs: "13.5px", sm: "14.5px" }, wordBreak: "break-word" }}>
                {statusToChange.messageObj.name} ({statusToChange.messageObj.email})
              </Typography>
              {statusToChange.messageObj.service && (
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mt: 0.75, flexWrap: "wrap" }}>
                  <Typography sx={{ fontFamily: FONTS.OUTFIT, color: "#64748B", fontSize: "12.5px" }}>
                    <b>Service:</b> {statusToChange.messageObj.service.name}
                  </Typography>
                  {statusToChange.messageObj.service.isOnline && (
                    <Chip
                      label="Online"
                      size="small"
                      sx={{ height: 20, fontSize: "10.5px", fontFamily: FONTS.OUTFIT, bgcolor: "#E0F2FE", color: "#0369A1", fontWeight: 700, "& .MuiChip-label": { px: 0.9 } }}
                    />
                  )}
                  {statusToChange.messageObj.service.isOffline && (
                    <Chip
                      label="Offline"
                      size="small"
                      sx={{ height: 20, fontSize: "10.5px", fontFamily: FONTS.OUTFIT, bgcolor: "#FEF3C7", color: "#92400E", fontWeight: 700, "& .MuiChip-label": { px: 0.9 } }}
                    />
                  )}
                </Box>
              )}
              {statusToChange.messageObj.preferredDateTime && (
                <Typography sx={{ fontFamily: FONTS.OUTFIT, color: "#64748B", fontSize: "12.5px", mt: 0.5 }}>
                  <b>Preferred Date:</b> {moment(statusToChange.messageObj.preferredDateTime).format("MMM DD, YYYY · hh:mm A")}
                </Typography>
              )}
              {statusToChange.messageObj.address && (
                <Typography sx={{ fontFamily: FONTS.OUTFIT, color: "#64748B", fontSize: "12.5px", mt: 0.5, wordBreak: "break-word" }}>
                  <b>Address:</b> {statusToChange.messageObj.address}
                </Typography>
              )}
              <Typography sx={{ fontFamily: FONTS.OUTFIT, color: "#64748B", fontSize: "12.5px", mt: 0.5, wordBreak: "break-word" }}>
                <b>Subject:</b> {statusToChange.messageObj.subject}
              </Typography>
              <Typography sx={{ fontFamily: FONTS.OUTFIT, color: "#334155", fontSize: "12.5px", mt: 0.85, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                &quot;{statusToChange.messageObj.message}&quot;
              </Typography>
            </Box>
          )}

          {statusToChange?.status === "READ" ? (
            <Box>
              <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, color: "#1E293B", mb: 0.85, fontSize: "13.5px" }}>
                Reply / Note Message <span style={{ color: "#EF4444" }}>*</span>
              </Typography>
              <TextField
                fullWidth
                size="small"
                multiline
                rows={4}
                placeholder="Write reply or note message here..."
                value={replyText}
                onChange={(e) => {
                  setReplyText(e.target.value);
                  if (replyError && e.target.value.trim()) {
                    setReplyError("");
                  }
                }}
                error={Boolean(replyError)}
                helperText={replyError}
                sx={adminFieldSx}
              />
            </Box>
          ) : (
            <Typography sx={{ fontFamily: FONTS.OUTFIT, color: "#64748B", fontSize: { xs: "13.5px", sm: "14px" } }}>
              Are you sure you want to change the status of this message to <b>{formatContactStatus(statusToChange?.status)}</b>?
            </Typography>
          )}
        </DialogContent>
        <DialogActions
          sx={{
            px: { xs: 2, sm: 3 },
            py: { xs: 1.5, sm: 2 },
            bgcolor: "#FCFAF8",
            borderTop: "1px solid #F2EAE1",
            gap: { xs: 1.25, sm: 1.5 },
            flexDirection: { xs: "column-reverse", sm: "row" },
          }}
        >
          <Button
            onClick={() => {
              setStatusModalOpen(false);
              setReplyError("");
            }}
            variant="outlined"
            sx={{
              color: "#64748B",
              borderColor: "#CBD5E1",
              fontWeight: 600,
              fontFamily: FONTS.OUTFIT,
              textTransform: "none",
              borderRadius: "10px",
              height: { xs: 38, sm: 40 },
              px: 2.5,
              width: { xs: "100%", sm: "auto" },
              m: "0 !important",
              "&:hover": { borderColor: "#94A3B8", bgcolor: "#F8FAFC" },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleStatusChange}
            disabled={statusUpdating}
            variant="contained"
            sx={{
              bgcolor: COLORS.PRIMARY,
              color: "white",
              fontWeight: 700,
              fontFamily: FONTS.OUTFIT,
              textTransform: "none",
              "&:hover": { bgcolor: COLORS.PRIMARY_DARK, boxShadow: "none" },
              boxShadow: "none",
              borderRadius: "10px",
              height: { xs: 38, sm: 40 },
              px: 3,
              width: { xs: "100%", sm: "auto" },
              m: "0 !important",
            }}
          >
            {statusUpdating ? "Submitting..." : "Submit"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
