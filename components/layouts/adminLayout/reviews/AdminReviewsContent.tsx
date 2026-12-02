"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import {
  deleteReviewAPI,
  getAllReviewsAPI,
  getReviewByBookingIdAPI,
  updateReviewStatusAPI,
} from "@/api/userControllers";
import AdminDataTable, {
  Column,
} from "@/components/layouts/adminLayout/common/AdminDataTable";
import AdminPageHeader from "@/components/layouts/adminLayout/common/AdminPageHeader";
import AdminStatusSelect from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import ConfirmDeleteDialog from "@/components/widgets/ConfirmDeleteDialog";
import ConfirmStatusDialog from "@/components/widgets/ConfirmStatusDialog";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { sanitizeAdminSearchTerm } from "@/utils/helpers";
import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import StarIcon from "@mui/icons-material/Star";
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
  Rating,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import AdminTableActionMenu from "../common/AdminTableActionMenu";

const STATUS_TABS = [
  { id: "All", label: "All Reviews" },
  { id: "Published", label: "Published" },
  { id: "Draft", label: "Draft" },
];

const REVIEW_STATUS_OPTIONS = [
  { value: "Draft", label: "DRAFT" },
  { value: "Published", label: "PUBLISHED" },
];

const renderRatingPill = (rating: number) => {
  if (!rating || rating <= 0) return null;
  return (
    <Chip
      size="small"
      icon={<StarIcon sx={{ fontSize: "12px !important", color: "#D97706 !important" }} />}
      label={rating.toFixed(1)}
      sx={{
        height: 20,
        fontFamily: FONTS.OUTFIT,
        fontWeight: 700,
        fontSize: "10.5px",
        bgcolor: "#FEF3C7",
        color: "#B45309",
        borderRadius: "6px",
        "& .MuiChip-label": { px: 0.75 },
        "& .MuiChip-icon": { ml: 0.5, mr: -0.25 },
      }}
    />
  );
};

export default function AdminReviewsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const showSnackbar = useSnackbarStore((state) => state.showSnackbar);

  const initialPagination = getTablePaginationState("admin_reviews_pagination", {
    defaultStatus: "All",
    defaultLimit: 10,
  });

  const [bookingType, setBookingType] = useState<"POOJA" | "ASTROLOGY">(() => {
    const typeParam = searchParams.get("type")?.toUpperCase();
    return typeParam === "ASTROLOGY" ? "ASTROLOGY" : "POOJA";
  });
  const [statusFilter, setStatusFilter] = useState(initialPagination.status);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReview, setSelectedReview] = useState<any>(null);

  const [page, setPage] = useState(initialPagination.page);
  const [rowsPerPage, setRowsPerPage] = useState(initialPagination.rowsPerPage);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [statusChangeTarget, setStatusChangeTarget] = useState<{
    reviewId: string;
    bookingId: number;
    newStatus: string;
  } | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const [reviews, setReviews] = useState<any[]>([]);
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

  const fetchReviews = useCallback(
    async (status: string, type: "POOJA" | "ASTROLOGY") => {
      try {
        setLoading(true);
        const response = await getAllReviewsAPI(status, type);
        if (response?.success && response?.data?.data) {
          setReviews(
            response.data.data.map((r: any) => {
              const rawSpecs = r.astrologer?.specializations;
              const specStr = Array.isArray(rawSpecs)
                ? rawSpecs.join(", ")
                : typeof rawSpecs === "string"
                  ? rawSpecs
                  : "";
              const city = r.astrologer?.city || "";
              const consultationDesc =
                specStr || city || "Astrology Consultation";

              return {
                ...r,
                id: `B-${r.bookingId}`,
                bookingId: r.bookingId,
                bookingNumber: r.bookingNumber || `PW-${r.bookingId}`,
                bookingType: r.bookingType || type,
                customer: r.customer
                  ? `${r.customer.firstName || ""} ${r.customer.lastName || ""}`.trim()
                  : "Unknown",
                service:
                  r.service?.name ||
                  (type === "ASTROLOGY" ? "Astrology Consultation" : "N/A"),
                purohit: r.purohit
                  ? `${r.purohit.firstName || ""} ${r.purohit.lastName || ""}`.trim()
                  : "N/A",
                astrologer: r.astrologer
                  ? `${r.astrologer.firstName || ""} ${r.astrologer.lastName || ""}`.trim()
                  : "N/A",
                specialization: consultationDesc,
                city,
                status: r.reviewStatus
                  ? r.reviewStatus.toLowerCase() === "published"
                    ? "Published"
                    : "Draft"
                  : "Draft",
                customerRating: parseFloat(r.customerRating) || 0,
                customerComment: r.customerReview || "",
                purohitRating: parseFloat(r.purohitRating) || 0,
                purohitComment: r.purohitReview || "",
                astrologerRating: parseFloat(r.astrologerRating) || 0,
                astrologerComment: r.astrologerReview || "",
              };
            }),
          );
        } else {
          setReviews([]);
        }
      } catch (error) {
        console.error("Failed to fetch reviews:", error);
        showSnackbar("Failed to fetch reviews", "error");
        setReviews([]);
      } finally {
        setLoading(false);
      }
    },
    [showSnackbar],
  );

  useEffect(() => {
    fetchReviews(statusFilter, bookingType);
  }, [statusFilter, bookingType, fetchReviews]);

  useEffect(() => {
    syncTablePagination(
      "admin_reviews_pagination",
      { page, rowsPerPage, status: statusFilter },
      { defaultStatus: "All", defaultLimit: 10 },
    );
  }, [page, rowsPerPage, statusFilter]);

  const confirmStatusChange = async () => {
    if (!statusChangeTarget) return;
    setIsUpdatingStatus(true);
    try {
      const response = await updateReviewStatusAPI(
        statusChangeTarget.bookingId,
        statusChangeTarget.newStatus.toUpperCase(),
      );
      if (response?.success) {
        showSnackbar(
          `Review status updated to ${statusChangeTarget.newStatus}`,
          "success",
        );
        setReviews((prev) =>
          prev.map((r) =>
            r.id === statusChangeTarget.reviewId
              ? { ...r, status: statusChangeTarget.newStatus }
              : r,
          ),
        );
      }
    } catch {
      showSnackbar("Error updating review status", "error");
    } finally {
      setIsUpdatingStatus(false);
      setStatusChangeTarget(null);
    }
  };

  const handleViewReview = useCallback(
    async (reviewItem: any) => {
      setIsModalLoading(true);
      try {
        const response = await getReviewByBookingIdAPI(reviewItem.bookingId);
        if (response?.success && response?.data) {
          const r = response.data;
          setSelectedReview({
            id: `B-${r.bookingId}`,
            bookingId: r.bookingId,
            bookingNumber: r.bookingNumber || reviewItem.bookingNumber,
            bookingType: r.bookingType || reviewItem.bookingType,
            customer: r.customer
              ? `${r.customer.firstName || ""} ${r.customer.lastName || ""}`.trim()
              : "Unknown",
            service:
              r.service?.name ||
              (bookingType === "ASTROLOGY" ? "Astrology Consultation" : "N/A"),
            purohit: r.purohit
              ? `${r.purohit.firstName || ""} ${r.purohit.lastName || ""}`.trim()
              : "N/A",
            astrologer: r.astrologer
              ? `${r.astrologer.firstName || ""} ${r.astrologer.lastName || ""}`.trim()
              : "N/A",
            status: r.reviewStatus
              ? r.reviewStatus.toLowerCase() === "published"
                ? "Published"
                : "Draft"
              : "Draft",
            customerRating: parseFloat(r.customerRating) || 0,
            customerComment: r.customerReview || "No review left",
            purohitRating: parseFloat(r.purohitRating) || 0,
            purohitComment: r.purohitReview || "No review left",
            astrologerRating: parseFloat(r.astrologerRating) || 0,
            astrologerComment: r.astrologerReview || "No review left",
          });
        } else {
          setSelectedReview(reviewItem);
        }
      } catch {
        setSelectedReview(reviewItem);
      } finally {
        setIsModalLoading(false);
      }
    },
    [bookingType],
  );

  const confirmDeleteReview = async () => {
    if (!reviewToDelete) return;
    setIsDeleting(true);
    try {
      const response = await deleteReviewAPI(reviewToDelete.bookingId);
      if (response?.success) {
        showSnackbar("Review deleted successfully", "success");
        setReviews((prev) =>
          prev.filter((r) => r.bookingId !== reviewToDelete.bookingId),
        );
      }
    } catch (error: any) {
      showSnackbar(
        error.response?.data?.message || "Error deleting review",
        "error",
      );
    } finally {
      setIsDeleting(false);
      setReviewToDelete(null);
    }
  };

  const filteredReviews = useMemo(() => {
    const q = sanitizeAdminSearchTerm(searchTerm).toLowerCase();
    return reviews.filter((item) => {
      if (statusFilter === "Published" && item.status !== "Published") return false;
      if (statusFilter === "Draft" && item.status !== "Draft") return false;
      if (!q) return true;
      return (
        String(item.id || "").toLowerCase().includes(q) ||
        String(item.customer || "").toLowerCase().includes(q) ||
        String(item.purohit || "").toLowerCase().includes(q) ||
        String(item.astrologer || "").toLowerCase().includes(q) ||
        String(item.service || "").toLowerCase().includes(q)
      );
    });
  }, [reviews, statusFilter, searchTerm]);

  const getReviewActions = useCallback(
    (item: any) => [
      {
        label: "View Details",
        icon: <VisibilityIcon fontSize="small" />,
        onClick: () => handleViewReview(item),
      },
      {
        label: "Delete",
        icon: <DeleteIcon fontSize="small" />,
        onClick: () => setReviewToDelete(item),
        color: "#ef4444",
      },
    ],
    [handleViewReview],
  );

  const renderStatusControl = (item: any) => (
    <AdminStatusSelect
      size="small"
      value={item.status}
      options={REVIEW_STATUS_OPTIONS}
      onChange={(newStatus) =>
        setStatusChangeTarget({
          reviewId: item.id,
          bookingId: item.bookingId,
          newStatus,
        })
      }
    />
  );

  const columns: Column<any>[] = useMemo(() => {
    const cols: Column<any>[] = [
      {
        id: "id",
        label: "BOOKING ID",
        width: "13%",
        minWidth: 100,
        render: (item) => (
          <Typography
            sx={{
              fontWeight: 700,
              color: COLORS.PRIMARY,
              fontFamily: FONTS.OUTFIT,
              fontSize: "13.5px",
              whiteSpace: "nowrap",
            }}
          >
            {item.id}
          </Typography>
        ),
      },
      {
        id: "customer",
        label: "CUSTOMER",
        width: bookingType === "POOJA" ? "21%" : "28%",
        minWidth: 165,
        render: (item) => (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
            <Typography
              noWrap
              sx={{
                fontWeight: 700,
                color: "#1E293B",
                fontFamily: FONTS.OUTFIT,
                fontSize: "13.5px",
              }}
            >
              {item.customer}
            </Typography>
            {renderRatingPill(item.customerRating)}
          </Box>
        ),
      },
    ];

    if (bookingType === "POOJA") {
      cols.push({
        id: "service",
        label: "SERVICE",
        width: "20%",
        minWidth: 160,
        render: (item) => (
          <Typography
            noWrap
            sx={{
              color: "#64748B",
              fontFamily: FONTS.OUTFIT,
              fontSize: "13.5px",
            }}
          >
            {item.service}
          </Typography>
        ),
      });
    }

    cols.push(
      {
        id: bookingType === "ASTROLOGY" ? "astrologer" : "purohit",
        label: bookingType === "ASTROLOGY" ? "ASTROLOGER" : "PUROHIT",
        width: bookingType === "POOJA" ? "22%" : "29%",
        minWidth: 170,
        render: (item) => {
          const isAstro = bookingType === "ASTROLOGY";
          const partnerName = isAstro ? item.astrologer : item.purohit;
          const partnerRating = isAstro ? item.astrologerRating : item.purohitRating;
          return (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
              <Typography
                noWrap
                sx={{
                  fontWeight: 700,
                  color: "#1E293B",
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "13.5px",
                }}
              >
                {partnerName}
              </Typography>
              {renderRatingPill(partnerRating)}
            </Box>
          );
        },
      },
      {
        id: "status",
        label: "STATUS",
        width: "16%",
        minWidth: 135,
        render: (item) => renderStatusControl(item),
      },
      {
        id: "actions",
        label: "ACTIONS",
        width: "8%",
        minWidth: 75,
        align: "right",
        render: (item) => (
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <AdminTableActionMenu actions={getReviewActions(item)} />
          </Box>
        ),
      },
    );

    return cols;
  }, [bookingType, getReviewActions]);

  const renderMobileReviewCard = (item: any, index: number) => {
    const isAstro = bookingType === "ASTROLOGY";
    const partnerName = isAstro ? item.astrologer : item.purohit;
    const partnerRating = isAstro ? item.astrologerRating : item.purohitRating;

    return (
      <Paper
        key={item.id ?? index}
        elevation={0}
        onClick={() => handleViewReview(item)}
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
        {/* Top Row: Booking ID + Customer Rating on Left, Status + Actions on Right */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.85, flexWrap: "wrap" }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "13px",
                color: COLORS.PRIMARY,
                whiteSpace: "nowrap",
              }}
            >
              {item.id}
            </Typography>
            {renderRatingPill(item.customerRating)}
          </Box>

          <Box
            sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
            onClick={(e) => e.stopPropagation()}
          >
            {renderStatusControl(item)}
            <AdminTableActionMenu actions={getReviewActions(item)} />
          </Box>
        </Box>

        {/* Middle Row: Customer Name & Snippet */}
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
            {item.customer}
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
            {item.customerComment
              ? `"${item.customerComment}"`
              : isAstro
                ? item.specialization
                : item.service}
          </Typography>
        </Box>

        {/* Bottom Info Grid: Partner + Service */}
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
              }}
            >
              {isAstro ? "Astrologer" : "Purohit"}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, mt: 0.2 }}>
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
                {partnerName}
              </Typography>
              {renderRatingPill(partnerRating)}
            </Box>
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
              {isAstro ? "Consultation" : "Service"}
            </Typography>
            <Typography
              noWrap
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#475569",
                fontWeight: 600,
                lineHeight: 1.35,
                mt: 0.2,
              }}
            >
              {isAstro ? item.specialization : item.service}
            </Typography>
          </Box>
        </Box>
      </Paper>
    );
  };

  const paginatedData = filteredReviews.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  const isSelectedAstro =
    selectedReview &&
    (selectedReview.bookingType === "ASTROLOGY" ||
      selectedReview.astrologer !== "N/A");

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: 2, sm: 2.5, md: 3 },
      }}
    >
      <AdminPageHeader
        title="Reviews & Ratings"
        subtitle="Manage feedback, ratings, and publication status for completed bookings"
        searchPlaceholder="Search Booking ID, Customer, Partner..."
        searchValue={searchTerm}
        onSearchChange={(val) => {
          setSearchTerm(val);
          setPage(0);
        }}
      />

      {/* Booking Type Tabs: Pooja Reviews vs Astrologer Reviews */}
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
          <Tab value="POOJA" label="Pooja Reviews" />
          <Tab value="ASTROLOGY" label="Astrologer Reviews" />
        </Tabs>
      </Box>

      <AdminDataTable
        columns={columns}
        data={paginatedData}
        isLoading={loading}
        totalCount={filteredReviews.length}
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
        minWidth={bookingType === "POOJA" ? 900 : 800}
        keyExtractor={(item) => item.id}
        onRowClick={(item) => handleViewReview(item)}
        renderMobileCard={renderMobileReviewCard}
        emptyMessage={`No ${bookingType === "ASTROLOGY" ? "astrologer" : "pooja"} reviews found matching your criteria.`}
      />

      <ConfirmDeleteDialog
        open={Boolean(reviewToDelete)}
        title="Confirm Delete Review"
        itemName={
          reviewToDelete ? `Review for ${reviewToDelete.id}` : undefined
        }
        onClose={() => setReviewToDelete(null)}
        onConfirm={confirmDeleteReview}
        loading={isDeleting}
      />

      <ConfirmStatusDialog
        open={Boolean(statusChangeTarget)}
        title="Confirm Review Status Change"
        itemName={
          statusChangeTarget
            ? `Review for ${statusChangeTarget.reviewId}`
            : undefined
        }
        newStatus={statusChangeTarget?.newStatus}
        onClose={() => setStatusChangeTarget(null)}
        onConfirm={confirmStatusChange}
        loading={isUpdatingStatus}
      />

      <Dialog
        open={Boolean(selectedReview) || isModalLoading}
        onClose={() => setSelectedReview(null)}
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
        ) : selectedReview ? (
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
                  Review Details ({selectedReview.id})
                </Typography>
                <Typography
                  noWrap
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: { xs: "12px", sm: "13px" },
                    color: "#64748B",
                    mt: 0.25,
                  }}
                >
                  {selectedReview.service}
                </Typography>
              </Box>
              <IconButton
                size="small"
                onClick={() => setSelectedReview(null)}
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
              <Grid container spacing={{ xs: 2, sm: 2.5 }}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Box
                    sx={{
                      p: { xs: 1.75, sm: 2.25 },
                      borderRadius: "12px",
                      bgcolor: "#FAF8F5",
                      border: "1px solid #EFEAE3",
                      height: "100%",
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 700,
                        color: "#0F172A",
                        fontFamily: FONTS.OUTFIT,
                        fontSize: { xs: "14.5px", sm: "16px" },
                        mb: 1,
                      }}
                    >
                      Customer Review ({selectedReview.customer})
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.25 }}>
                      <Rating
                        value={selectedReview.customerRating}
                        readOnly
                        precision={0.5}
                        size="small"
                      />
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontWeight: 700,
                          fontSize: "12.5px",
                          color: "#64748B",
                        }}
                      >
                        {selectedReview.customerRating
                          ? `${selectedReview.customerRating.toFixed(1)} / 5`
                          : "Not rated"}
                      </Typography>
                    </Box>
                    <Typography
                      sx={{
                        color: "#334155",
                        fontFamily: FONTS.OUTFIT,
                        fontSize: { xs: "13px", sm: "14px" },
                        lineHeight: 1.6,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      &quot;{selectedReview.customerComment || "No comment provided."}&quot;
                    </Typography>
                  </Box>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Box
                    sx={{
                      p: { xs: 1.75, sm: 2.25 },
                      borderRadius: "12px",
                      bgcolor: "#FAF8F5",
                      border: "1px solid #EFEAE3",
                      height: "100%",
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 700,
                        color: "#0F172A",
                        fontFamily: FONTS.OUTFIT,
                        fontSize: { xs: "14.5px", sm: "16px" },
                        mb: 1,
                      }}
                    >
                      {isSelectedAstro
                        ? `Astrologer Review (${selectedReview.astrologer})`
                        : `Purohit Review (${selectedReview.purohit})`}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.25 }}>
                      <Rating
                        value={
                          isSelectedAstro
                            ? selectedReview.astrologerRating
                            : selectedReview.purohitRating
                        }
                        readOnly
                        precision={0.5}
                        size="small"
                      />
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontWeight: 700,
                          fontSize: "12.5px",
                          color: "#64748B",
                        }}
                      >
                        {(isSelectedAstro
                          ? selectedReview.astrologerRating
                          : selectedReview.purohitRating)
                          ? `${(isSelectedAstro
                              ? selectedReview.astrologerRating
                              : selectedReview.purohitRating
                            ).toFixed(1)} / 5`
                          : "Not rated"}
                      </Typography>
                    </Box>
                    <Typography
                      sx={{
                        color: "#334155",
                        fontFamily: FONTS.OUTFIT,
                        fontSize: { xs: "13px", sm: "14px" },
                        lineHeight: 1.6,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      &quot;
                      {(isSelectedAstro
                        ? selectedReview.astrologerComment
                        : selectedReview.purohitComment) || "No review left"}
                      &quot;
                    </Typography>
                  </Box>
                </Grid>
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
                onClick={() => setSelectedReview(null)}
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
