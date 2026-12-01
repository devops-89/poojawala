"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import {
  deleteProductAPI,
  getAllProductsAPI,
  updateProductStatusAPI,
  formatPricingUnit,
} from "@/api/productControllers";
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
import { Box, Chip, Paper, Typography } from "@mui/material";
import Image from "next/image";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import AdminTableActionMenu from "../common/AdminTableActionMenu";

const PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' rx='8' fill='%23e2e8f0'/%3E%3Cpath d='M16 30 Q24 18 32 30' stroke='%2394a3b8' stroke-width='2' fill='none'/%3E%3Ccircle cx='20' cy='22' r='3' fill='%2394a3b8'/%3E%3C/svg%3E";

const STATUS_TABS = [
  { id: "All", label: "All Products" },
  { id: "Available", label: "Available" },
  { id: "Unavailable", label: "Unavailable" },
];

import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";

export default function AdminProductsContent() {
  const router = useRouter();

  const [isMounted, setIsMounted] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    const savedPagination = getTablePaginationState("admin_products_state", {
      defaultStatus: "All",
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
      "admin_products_state",
      { page, rowsPerPage, status: statusFilter },
      { defaultStatus: "All", defaultLimit: 10 }
    );
  }, [statusFilter, page, rowsPerPage, isMounted]);

  const [statusChangeTarget, setStatusChangeTarget] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<number | string | null>(
    null,
  );
  const { showSnackbar } = useSnackbarStore();

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);

      let isActiveParam: boolean | undefined = undefined;
      if (statusFilter === "Available") isActiveParam = true;
      if (statusFilter === "Unavailable") isActiveParam = false;

      const res = await getAllProductsAPI(
        page + 1,
        rowsPerPage,
        searchValue,
        undefined,
        isActiveParam,
      );

      let rawList: any[] = [];
      let total = 0;

      if (res) {
        if (Array.isArray(res)) {
          rawList = res;
          total = res.length;
        } else if (res.data) {
          if (Array.isArray(res.data)) {
            rawList = res.data;
            total = res.pagination?.total || res.total || res.data.length;
          } else if (res.data.data && Array.isArray(res.data.data)) {
            rawList = res.data.data;
            total =
              res.data.total ||
              res.data.pagination?.total ||
              res.data.data.length;
          }
        }
      }

      setProducts(rawList);
      setTotalCount(total || rawList.length);
    } catch (err: any) {
      console.error("Failed to fetch products", err);
      showSnackbar(
        err?.response?.data?.message || "Failed to fetch products",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchValue, statusFilter, showSnackbar]);

  useEffect(() => {
    if (!isMounted) return;
    const timer = setTimeout(() => {
      fetchProducts();
    }, 400);
    return () => clearTimeout(timer);
  }, [fetchProducts, isMounted]);

  const handleStatusChangeConfirm = async () => {
    if (!statusChangeTarget) return;
    try {
      const res = await updateProductStatusAPI(
        statusChangeTarget.product.id,
        statusChangeTarget.isActive,
      );
      if (res?.success !== false) {
        showSnackbar("Product status updated successfully", "success");
        if (
          (statusFilter === "Available" && !statusChangeTarget.isActive) ||
          (statusFilter === "Unavailable" && statusChangeTarget.isActive)
        ) {
          setProducts((prev) =>
            prev.filter((p) => p.id !== statusChangeTarget.product.id)
          );
          setTotalCount((prev) => Math.max(0, prev - 1));
          fetchProducts();
        } else {
          setProducts((prev) =>
            prev.map((p) =>
              p.id === statusChangeTarget.product.id
                ? { ...p, isActive: statusChangeTarget.isActive }
                : p,
            ),
          );
        }
      } else {
        showSnackbar(
          res?.message || "Failed to update product status",
          "error",
        );
      }
    } catch (error: any) {
      showSnackbar("Error updating product status", "error");
    } finally {
      setStatusChangeTarget(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const res = await deleteProductAPI(deleteTarget);
      if (res?.success !== false) {
        showSnackbar("Product deleted successfully", "success");
        setProducts((prev) => prev.filter((p) => p.id !== deleteTarget));
        setTotalCount((prev) => Math.max(0, prev - 1));
        fetchProducts();
      } else {
        showSnackbar(res?.message || "Failed to delete product", "error");
      }
    } catch (error: any) {
      showSnackbar("Error deleting product", "error");
    } finally {
      setDeleteTarget(null);
    }
  };

  const getProductImage = (product: any) =>
    product.imageDownloadUrl ||
    product.iconDownloadurl ||
    product.imageUrl ||
    product.iconUrl ||
    product.image ||
    PLACEHOLDER;

  const getProductIdentifier = (product: any) => product.slug || product.id;

  const getProductPrice = (product: any) => {
    const num = Number(product.price);
    return !isNaN(num) && product.price !== "" && product.price !== null && product.price !== undefined
      ? `₹${num.toLocaleString("en-IN")}`
      : `₹${product.price ?? 0}`;
  };

  const getProductStockUnit = (product: any) => {
    const qty = product.stockQuantity ?? product.quantity ?? 0;
    const unit = formatPricingUnit(product.pricingUnit || product.unit) || "Unit";
    return `${qty} ${unit}`;
  };

  const getProductActions = (product: any) => {
    const identifier = getProductIdentifier(product);
    return [
      {
        label: "View Details",
        icon: <VisibilityIcon fontSize="small" />,
        href: `/admin/products/${identifier}`,
      },
      {
        label: "Edit",
        icon: <EditIcon fontSize="small" />,
        href: `/admin/products/edit/${identifier}`,
      },
      {
        label: "Delete",
        icon: <DeleteIcon fontSize="small" />,
        onClick: () => setDeleteTarget(product.id),
        color: "#ef4444",
      },
    ];
  };

  const renderStatusControl = (product: any) => {
    const isAct = product.isActive !== false;
    return (
      <AdminStatusSelect
        size="small"
        value={isAct ? "Available" : "Unavailable"}
        options={[
          { value: "Available", label: "Available" },
          { value: "Unavailable", label: "Unavailable" },
        ]}
        onChange={(val) =>
          setStatusChangeTarget({
            product,
            isActive: val === "Available",
          })
        }
      />
    );
  };

  const columns: Column<any>[] = [
    {
      id: "product",
      label: "PRODUCT",
      width: "40%",
      minWidth: 260,
      render: (product) => {
        const identifier = getProductIdentifier(product);
        const title = product.name || "Untitled Product";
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
                src={getProductImage(product)}
                alt={title}
                fill
                sizes="44px"
                style={{ objectFit: "cover" }}
                unoptimized
              />
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                component={NextLink}
                href={`/admin/products/${identifier}`}
                sx={{
                  fontWeight: 700,
                  color: "#1e293b",
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "0.95rem",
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
                {title}
              </Typography>
              {product.category?.name && (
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
                  {product.category.name}
                </Typography>
              )}
            </Box>
          </Box>
        );
      },
    },
    {
      id: "price",
      label: "PRICE",
      width: "16%",
      minWidth: 110,
      render: (product) => (
        <Typography
          sx={{
            fontWeight: 700,
            color: "#1e293b",
            fontFamily: FONTS.OUTFIT,
            fontSize: "0.92rem",
            whiteSpace: "nowrap",
          }}
        >
          {getProductPrice(product)}
        </Typography>
      ),
    },
    {
      id: "stock",
      label: "QUANTITY & UNIT",
      width: "18%",
      minWidth: 135,
      render: (product) => (
        <Typography
          sx={{
            color: "#475569",
            fontFamily: FONTS.OUTFIT,
            fontWeight: 500,
            fontSize: "0.9rem",
            whiteSpace: "nowrap",
          }}
        >
          {getProductStockUnit(product)}
        </Typography>
      ),
    },
    {
      id: "status",
      label: "STATUS",
      width: "16%",
      minWidth: 130,
      render: (product) => renderStatusControl(product),
    },
    {
      id: "actions",
      label: "ACTIONS",
      align: "right",
      width: "10%",
      minWidth: 75,
      render: (product) => (
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <AdminTableActionMenu actions={getProductActions(product)} />
        </Box>
      ),
    },
  ];

  const renderMobileProductCard = (product: any, index: number) => {
    const identifier = getProductIdentifier(product);
    const title = product.name || "Untitled Product";

    return (
      <Paper
        key={product.id || index}
        elevation={0}
        onClick={() => router.push(`/admin/products/${identifier}`)}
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
        {/* Top Row: Category Tag on Left, Status + Actions on Right */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", minWidth: 0, flex: 1 }}>
            {product.category?.name ? (
              <Chip
                label={product.category.name}
                size="small"
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  fontSize: "11px",
                  bgcolor: "#F1F5F9",
                  color: "#334155",
                  borderRadius: "6px",
                  height: 22,
                  maxWidth: "100%",
                  "& .MuiChip-label": {
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  },
                }}
              />
            ) : null}
          </Box>

          <Box
            sx={{ display: "flex", alignItems: "center", gap: 0.8 }}
            onClick={(e) => e.stopPropagation()}
          >
            {renderStatusControl(product)}
            <AdminTableActionMenu actions={getProductActions(product)} />
          </Box>
        </Box>

        {/* Body: Thumbnail + Product Title */}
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
              src={getProductImage(product)}
              alt={title}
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
              {title}
            </Typography>
          </Box>
        </Box>

        {/* Info Grid: Price & Stock/Unit */}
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
                fontSize: "11px",
                color: "#94a3b8",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
              }}
            >
              Price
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
              {getProductPrice(product)}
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
              Stock &amp; Unit
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "13px",
                color: "#475569",
                fontWeight: 600,
                lineHeight: 1.35,
                wordBreak: "break-word",
              }}
            >
              {getProductStockUnit(product)}
            </Typography>
          </Box>
        </Box>
      </Paper>
    );
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5, md: 3 } }}>
      <AdminPageHeader
        title="Product Catalog"
        subtitle="Manage sacred items, pooja samagri, and product inventory"
        searchPlaceholder="Search products..."
        searchValue={searchValue}
        onSearchChange={(val) => {
          setSearchValue(val);
          setPage(0);
        }}
        actionButtonText="Add Product"
        actionButtonHref="/admin/products/add"
        actionButtonIcon={<AddIcon />}
      />

      <AdminDataTable
        columns={columns}
        data={products}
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
        keyExtractor={(product) => product.id}
        getRowHref={(product) => `/admin/products/${getProductIdentifier(product)}`}
        renderMobileCard={renderMobileProductCard}
        minWidth={850}
        emptyMessage="No products found matching your criteria."
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title="Confirm Product Deletion"
        itemName={products.find((p) => p.id === deleteTarget)?.name}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />

      <ConfirmStatusDialog
        open={Boolean(statusChangeTarget)}
        title="Change Product Availability"
        itemName={statusChangeTarget?.product?.name}
        newStatus={statusChangeTarget?.isActive ? "Available" : "Unavailable"}
        onClose={() => setStatusChangeTarget(null)}
        onConfirm={handleStatusChangeConfirm}
      />
    </Box>
  );
}
