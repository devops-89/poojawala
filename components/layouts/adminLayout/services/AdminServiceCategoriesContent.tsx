"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import {
  deleteServiceCategoryAPI,
  getServiceCategoriesAPI,
  getServiceCategoryByIdAPI,
  updateServiceCategoryAPI,
} from "@/api/serviceControllers";
import AdminDataTable, {
  Column,
} from "@/components/layouts/adminLayout/common/AdminDataTable";
import AdminPageHeader from "@/components/layouts/adminLayout/common/AdminPageHeader";
import AdminStatusSelect from "@/components/layouts/adminLayout/common/AdminStatusSelect";
import ConfirmDeleteDialog from "@/components/widgets/ConfirmDeleteDialog";
import ConfirmStatusDialog from "@/components/widgets/ConfirmStatusDialog";
import { useSnackbarStore } from "@/stores/snackbarStore";
import AddIcon from "@mui/icons-material/Add";
import CategoryIcon from "@mui/icons-material/Category";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Box, Chip, IconButton, Paper, Typography } from "@mui/material";
import Image from "next/image";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import CategoryModal, { CategoryModalMode } from "./categories/CategoryModal";
import AdminTableActionMenu from "../common/AdminTableActionMenu";

const STATUS_TABS = [
  { id: "All Status", label: "All" },
  { id: "Active", label: "Active" },
  { id: "Inactive", label: "Inactive" },
];

import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";

export default function AdminServiceCategoriesContent() {
  const router = useRouter();
  const initialPagination = getTablePaginationState("admin_service_categories_state", {
    defaultStatus: "All Status",
    defaultLimit: 10,
  });

  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialPagination.status);

  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [page, setPage] = useState(initialPagination.page);
  const [rowsPerPage, setRowsPerPage] = useState(initialPagination.rowsPerPage);
  const [totalCount, setTotalCount] = useState(0);
  const [statusChangeTarget, setStatusChangeTarget] = useState<any>(null);

  // Reusable Single Modal state
  const [modalState, setModalState] = useState<{
    open: boolean;
    mode: CategoryModalMode;
    category?: any;
    loading?: boolean;
  }>({
    open: false,
    mode: "add",
    category: null,
    loading: false,
  });

  const { showSnackbar } = useSnackbarStore();

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const isActiveParam =
        statusFilter === "Active"
          ? true
          : statusFilter === "Inactive"
            ? false
            : undefined;

      const res = await getServiceCategoriesAPI(
        page + 1,
        rowsPerPage,
        searchValue,
        isActiveParam,
      );
      let catList: any[] = [];
      let count = 0;

      if (res) {
        if (Array.isArray(res)) {
          catList = res;
          count = res.length;
        } else if (res.data) {
          if (Array.isArray(res.data.data)) {
            catList = res.data.data;
            count = res.data.pagination?.total || res.data.data.length;
          } else if (Array.isArray(res.data)) {
            catList = res.data;
            count = res.pagination?.total || res.data.length;
          } else if (Array.isArray(res.data.categories)) {
            catList = res.data.categories;
            count = res.data.pagination?.total || res.data.categories.length;
          }
        } else if (res.categories && Array.isArray(res.categories)) {
          catList = res.categories;
          count = res.categories.length;
        }
      }

      setCategories(catList);
      setTotalCount(count || catList.length);
    } catch (err) {
      console.error("Failed to fetch service categories", err);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchValue, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCategories();
    }, 400);
    return () => clearTimeout(timer);
  }, [fetchCategories]);

  useEffect(() => {
    syncTablePagination(
      "admin_service_categories_state",
      { page, rowsPerPage, status: statusFilter },
      { defaultStatus: "All Status", defaultLimit: 10 }
    );
  }, [page, rowsPerPage, statusFilter]);

  const handleOpenAddModal = () => {
    setModalState({ open: true, mode: "add", category: null });
  };

  const handleOpenEditModal = (category: any) => {
    setModalState({ open: true, mode: "edit", category });
  };

  const closeModal = () => {
    setModalState((prev) => ({ ...prev, open: false }));
  };

  const confirmStatusChange = async () => {
    if (!statusChangeTarget) return;
    try {
      const targetId =
        statusChangeTarget.category.id || statusChangeTarget.category._id;
      const res = await updateServiceCategoryAPI(targetId, {
        isActive: statusChangeTarget.isActive,
      });
      if (res?.success || res?.status === "success" || res) {
        showSnackbar("Category status updated successfully", "success");
        setCategories(
          categories.map((c) => {
            const cId = c.id || c._id;
            return cId === targetId
              ? { ...c, isActive: statusChangeTarget.isActive }
              : c;
          }),
        );
      } else {
        showSnackbar(res?.message || "Failed to update status", "error");
      }
    } catch (error) {
      console.error(error);
      showSnackbar("Error updating status", "error");
    }
    setStatusChangeTarget(null);
  };

  const confirmDelete = async () => {
    if (deleteTarget) {
      const targetId = deleteTarget.id || deleteTarget._id;
      try {
        const res = await deleteServiceCategoryAPI(targetId);
        if (res?.success || res?.status === "success" || res) {
          showSnackbar("Service category deleted successfully", "success");
          setCategories(categories.filter((c) => (c.id || c._id) !== targetId));
        } else {
          showSnackbar(res?.message || "Failed to delete category", "error");
        }
      } catch (error: any) {
        showSnackbar(
          error.response?.data?.message || "Error deleting category",
          "error",
        );
      }
    }
    setDeleteTarget(null);
  };

  const formatCategoryDate = (dateStr?: string) => {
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
      id: "categoryId",
      label: "CATEGORY ID",
      width: "14%",
      minWidth: 110,
      render: (category) => {
        const catId = category.id || category._id || "";
        return (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              fontSize: "13.5px",
              color: COLORS.PRIMARY,
            }}
          >
            C-{catId}
          </Typography>
        );
      },
    },
    {
      id: "categoryDetails",
      label: "CATEGORY",
      width: "38%",
      minWidth: 220,
      render: (category) => {
        const title = category.name || category.title || "Untitled Category";
        const iconUrl =
          category.iconDownloadurl ||
          category.iconUrl ||
          category.image ||
          category.imageUrl ||
          "";
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: "9px",
                overflow: "hidden",
                bgcolor: "#FFF0E6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                border: "1px solid #FFD4BC",
                flexShrink: 0,
              }}
            >
              {iconUrl ? (
                <Image
                  src={iconUrl}
                  alt={title}
                  fill
                  style={{ objectFit: "cover" }}
                  unoptimized
                />
              ) : (
                <CategoryIcon sx={{ color: COLORS.PRIMARY, fontSize: 20 }} />
              )}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  fontSize: "14px",
                  color: "#1e293b",
                  lineHeight: 1.25,
                }}
              >
                {title}
              </Typography>
              {category.description ? (
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "12px",
                    color: "#64748b",
                    lineHeight: 1.25,
                    mt: 0.3,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    maxWidth: 280,
                  }}
                >
                  {category.description}
                </Typography>
              ) : null}
            </Box>
          </Box>
        );
      },
    },
    {
      id: "categoryType",
      label: "CATEGORY TYPE",
      width: "16%",
      minWidth: 120,
      render: (category) => {
        const type = category.categoryType || "SERVICE";
        const isService = type === "SERVICE";
        const displayLabel = isService ? "Service" : type === "PRODUCT" ? "Product" : type;
        return (
          <Chip
            label={displayLabel}
            size="small"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "11.5px",
              bgcolor: isService ? "#e0f2fe" : "#fef3c7",
              color: isService ? "#0369a1" : "#b45309",
              borderRadius: "6px",
              height: 24,
            }}
          />
        );
      },
    },
    {
      id: "status",
      label: "STATUS",
      width: "18%",
      minWidth: 125,
      render: (category) => {
        const isAct = category.isActive ?? true;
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
                category,
                isActive: val === "Active",
              })
            }
          />
        );
      },
    },
    {
      id: "actions",
      label: "ACTIONS",
      width: "14%",
      minWidth: 90,
      align: "center",
      render: (category) => (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <AdminTableActionMenu
            actions={[
              {
                label: "View Details",
                icon: <VisibilityIcon fontSize="small" />,
                href: `/admin/service-categories/${category.id || category._id}`,
              },
              {
                label: "Edit",
                icon: <EditIcon fontSize="small" />,
                onClick: () => handleOpenEditModal(category),
              },
              {
                label: "Delete",
                icon: <DeleteIcon fontSize="small" />,
                onClick: () => setDeleteTarget(category),
                color: "#ef4444",
              },
            ]}
          />
        </Box>
      ),
    },
  ];

  const renderMobileCategoryCard = (category: any) => {
    const catId = category.id || category._id || "";
    const title = category.name || category.title || "Untitled Category";
    const type = category.categoryType || "SERVICE";
    const isService = type === "SERVICE";
    const iconUrl =
      category.iconDownloadurl ||
      category.iconUrl ||
      category.image ||
      category.imageUrl ||
      "";

    return (
      <Paper
        key={catId}
        elevation={0}
        onClick={() => router.push(`/admin/service-categories/${catId}`)}
        sx={{
          p: { xs: 1.8, sm: 2 },
          borderRadius: "14px",
          bgcolor: "#FFFFFF",
          border: "1px solid #EFEAE3",
          boxShadow: "0 2px 8px rgba(44, 24, 16, 0.03)",
          display: "flex",
          flexDirection: "column",
          gap: 1.3,
          cursor: "pointer",
          transition: "all 0.2s ease",
          "&:active": { bgcolor: "#FAF8F5" },
        }}
      >
        {/* Top Header: ID + Type & Status */}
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
            C-{catId}
          </Typography>

          <Box
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <Chip
              label={isService ? "Service" : type === "PRODUCT" ? "Product" : type}
              size="small"
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "11px",
                bgcolor: isService ? "#e0f2fe" : "#fef3c7",
                color: isService ? "#0369a1" : "#b45309",
                borderRadius: "6px",
                height: 22,
              }}
            />
            <AdminStatusSelect
              size="small"
              value={category.isActive !== false ? "Active" : "Inactive"}
              options={[
                { value: "Active", label: "Active" },
                { value: "Inactive", label: "Inactive" },
              ]}
              onChange={(val) =>
                setStatusChangeTarget({
                  category,
                  isActive: val === "Active",
                })
              }
            />
          </Box>
        </Box>

        {/* Category Identity: Icon & Name & Description */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.3 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: "10px",
              overflow: "hidden",
              bgcolor: "#FFF0E6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              border: "1px solid #FFD4BC",
              flexShrink: 0,
            }}
          >
            {iconUrl ? (
              <Image
                src={iconUrl}
                alt={title}
                fill
                style={{ objectFit: "cover" }}
                unoptimized
              />
            ) : (
              <CategoryIcon sx={{ color: COLORS.PRIMARY, fontSize: 22 }} />
            )}
          </Box>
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
              {title}
            </Typography>
            {category.description ? (
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "12.5px",
                  color: "#64748b",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  mt: 0.2,
                }}
              >
                {category.description}
              </Typography>
            ) : (
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "12px",
                  color: "#94a3b8",
                  mt: 0.2,
                }}
              >
                No description
              </Typography>
            )}
          </Box>
        </Box>

        {/* Card Footer: Date & Quick Actions */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pt: 0.6,
            borderTop: "1px solid #F1F5F9",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: "12px",
              color: "#94a3b8",
            }}
          >
            {category.createdAt
              ? `Created: ${formatCategoryDate(category.createdAt)}`
              : "Category"}
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
            <IconButton
              size="small"
              component={NextLink}
              href={`/admin/service-categories/${catId}`}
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
              title="View Details"
            >
              <VisibilityIcon sx={{ fontSize: 16 }} />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => handleOpenEditModal(category)}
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
              title="Edit Category"
            >
              <EditIcon sx={{ fontSize: 16 }} />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => setDeleteTarget(category)}
              sx={{
                color: "#ef4444",
                p: 0.6,
                border: "1px solid #FEE2E2",
                borderRadius: "8px",
                "&:hover": {
                  bgcolor: "#FEF2F2",
                },
              }}
              title="Delete Category"
            >
              <DeleteIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        </Box>
      </Paper>
    );
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5, md: 3 } }}>
      <AdminPageHeader
        title="Categories"
        subtitle="Manage service and product categories on 1Pooja"
        searchPlaceholder="Search categories by name..."
        searchValue={searchValue}
        onSearchChange={(val) => {
          setSearchValue(val);
          setPage(0);
        }}
        actionButtonText="Add Category"
        onActionButtonClick={handleOpenAddModal}
        actionButtonIcon={<AddIcon />}
      />

      <AdminDataTable
        minWidth={750}
        renderMobileCard={renderMobileCategoryCard}
        columns={columns}
        data={categories}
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
        keyExtractor={(category, index) => category.id || category._id || index}
        onRowClick={(category) =>
          router.push(`/admin/service-categories/${category.id || category._id}`)
        }
        getRowHref={(category) =>
          `/admin/service-categories/${category.id || category._id}`
        }
        emptyMessage="No categories found matching your criteria."
      />

      {/* Unified Reusable Category Modal */}
      <CategoryModal
        open={modalState.open}
        mode={modalState.mode}
        category={modalState.category}
        loading={modalState.loading}
        onClose={closeModal}
        onSuccess={fetchCategories}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title="Confirm Category Deletion"
        itemName={deleteTarget?.name || deleteTarget?.title}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      {/* Confirm Status Dialog */}
      <ConfirmStatusDialog
        open={Boolean(statusChangeTarget)}
        title="Change Category Status"
        itemName={
          statusChangeTarget?.category?.name ||
          statusChangeTarget?.category?.title
        }
        newStatus={statusChangeTarget?.isActive ? "Active" : "Inactive"}
        onClose={() => setStatusChangeTarget(null)}
        onConfirm={confirmStatusChange}
      />
    </Box>
  );
}
