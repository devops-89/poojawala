"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { formatServicePriceRange } from "@/utils/helpers";

import {
  deleteServiceAPI,
  getAllServicesAPI,
  updateServiceStatusAPI,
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
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Box, Chip, Paper, Tab, Tabs, Typography } from "@mui/material";
import Image from "next/image";
import NextLink from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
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

type ServiceTypeTab = "ONLINE_POOJA" | "OFFLINE_POOJA" | "TEMPLE";

export default function AdminServicesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlTypeParam = searchParams.get("type");

  const [isMounted, setIsMounted] = useState(false);
  const [serviceType, setServiceType] = useState<ServiceTypeTab>("ONLINE_POOJA");
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [statusChangeTarget, setStatusChangeTarget] = useState<any>(null);
  const { showSnackbar } = useSnackbarStore();

  const getInitialServiceType = (): ServiceTypeTab => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlType = (params.get("type") || urlTypeParam)?.toUpperCase();
      if (urlType === "TEMPLE") return "TEMPLE";
      if (urlType === "OFFLINE" || urlType === "OFFLINE_POOJA") return "OFFLINE_POOJA";
      if (urlType === "ONLINE" || urlType === "ONLINE_POOJA") return "ONLINE_POOJA";
      if (urlType === "POOJA") return "ONLINE_POOJA";
      const saved = sessionStorage.getItem("admin_services_type")?.toUpperCase();
      if (
        saved === "TEMPLE" ||
        saved === "ONLINE_POOJA" ||
        saved === "OFFLINE_POOJA"
      ) {
        return saved as ServiceTypeTab;
      }
    }
    return "ONLINE_POOJA";
  };

  // Restore pagination & tab state after initial client mount to avoid SSR hydration mismatch
  useEffect(() => {
    const savedPagination = getTablePaginationState("admin_services_state", {
      defaultStatus: "All Status",
      defaultLimit: 10,
    });
    setPage(savedPagination.page);
    setRowsPerPage(savedPagination.rowsPerPage);
    if (savedPagination.status && savedPagination.status !== "Temple") {
      setStatusFilter(savedPagination.status);
    }
    const initialType = getInitialServiceType();
    setServiceType(initialType);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("admin_services_type", initialType);
    }
    setIsMounted(true);
  }, []);

  // Sync serviceType if URL query parameter changes
  useEffect(() => {
    if (!urlTypeParam || !isMounted) return;
    const upper = urlTypeParam.toUpperCase();
    let detectedType: ServiceTypeTab | null = null;
    if (upper === "TEMPLE") detectedType = "TEMPLE";
    else if (upper === "OFFLINE" || upper === "OFFLINE_POOJA") detectedType = "OFFLINE_POOJA";
    else if (upper === "ONLINE" || upper === "ONLINE_POOJA" || upper === "POOJA") detectedType = "ONLINE_POOJA";

    if (detectedType && detectedType !== serviceType) {
      setServiceType(detectedType);
      setPage(0);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("admin_services_type", detectedType);
      }
    }
  }, [urlTypeParam, isMounted, serviceType]);

  const handleServiceTypeChange = (newType: ServiceTypeTab) => {
    setServiceType(newType);
    setPage(0);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("admin_services_type", newType);
      let typeParam = "online_pooja";
      if (newType === "OFFLINE_POOJA") typeParam = "offline_pooja";
      else if (newType === "TEMPLE") typeParam = "temple";

      const url = new URL(window.location.href);
      url.searchParams.set("type", typeParam);
      url.searchParams.set("page", "1");
      window.history.replaceState(null, "", url.toString());
    }
  };

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      const isActiveParam =
        statusFilter === "Active"
          ? true
          : statusFilter === "Inactive"
            ? false
            : undefined;

      const isOnlineParam = serviceType === "ONLINE_POOJA" ? true : undefined;
      const isOfflineParam = serviceType === "OFFLINE_POOJA" ? true : undefined;
      const isTemple = serviceType === "TEMPLE";

      const res = await getAllServicesAPI(
        page + 1,
        rowsPerPage,
        searchValue,
        isActiveParam,
        undefined,
        undefined,
        undefined,
        undefined,
        isTemple,
        isOnlineParam,
        isOfflineParam
      );

      if (res) {
        let list: any[] = [];
        if (Array.isArray(res)) {
          list = res;
        } else if (res.data?.data && Array.isArray(res.data.data)) {
          list = res.data.data;
        } else if (res.data && Array.isArray(res.data)) {
          list = res.data;
        } else if (res.services && Array.isArray(res.services)) {
          list = res.services;
        }

        const count =
          res.data?.pagination?.total ??
          res.pagination?.total ??
          res.data?.total ??
          res.total ??
          list.length;

        setServices(list);
        setTotalCount(count);
      }
    } catch (err) {
      console.error("Failed to fetch services", err);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchValue, statusFilter, serviceType]);

  useEffect(() => {
    if (!isMounted) return;
    const timer = setTimeout(() => {
      fetchServices();
    }, 500);
    return () => clearTimeout(timer);
  }, [fetchServices, isMounted]);

  useEffect(() => {
    if (!isMounted) return;
    let typeParam = "online_pooja";
    if (serviceType === "OFFLINE_POOJA") typeParam = "offline_pooja";
    else if (serviceType === "TEMPLE") typeParam = "temple";

    syncTablePagination(
      "admin_services_state",
      { page, rowsPerPage, status: statusFilter },
      {
        defaultStatus: "All Status",
        defaultLimit: 10,
        extraUrlParams: { type: typeParam },
      }
    );
  }, [page, rowsPerPage, statusFilter, serviceType, isMounted]);

  const confirmStatusChange = async () => {
    if (!statusChangeTarget) return;
    try {
      const res = await updateServiceStatusAPI(
        statusChangeTarget.service.id,
        statusChangeTarget.isActive,
      );
      if (res.success) {
        showSnackbar("Status updated successfully", "success");
        setServices(
          services.map((s) =>
            s.id === statusChangeTarget.service.id
              ? { ...s, isActive: statusChangeTarget.isActive }
              : s,
          ),
        );
      } else {
        showSnackbar(res.message || "Failed to update status", "error");
      }
    } catch (error) {
      console.error(error);
      showSnackbar("Error updating status", "error");
    }
    setStatusChangeTarget(null);
  };

  const confirmDelete = async () => {
    if (deleteTarget) {
      try {
        const res = await deleteServiceAPI(deleteTarget);
        if (res.success) {
          showSnackbar("Service deleted successfully", "success");
          setServices(services.filter((s) => s.id !== deleteTarget));
        } else {
          showSnackbar(res.message || "Failed to delete service", "error");
        }
      } catch (error: any) {
        showSnackbar(
          error.response?.data?.message || "Error deleting service",
          "error",
        );
      }
    }
    setDeleteTarget(null);
  };

  const columns: Column<any>[] = useMemo(() => {
    const isTemple = serviceType === "TEMPLE";
    const cols: Column<any>[] = [
      {
        id: "details",
        label: "SERVICE DETAILS",
        width: isTemple ? "32%" : "40%",
        minWidth: 220,
        render: (service) => {
          const title = service.name || "Untitled Service";
          const imageSrc =
            service.iconDownloadurl ||
            service.iconDownloadUrl ||
            service.iconUrl ||
            service.image ||
            service.imageUrl ||
            PLACEHOLDER;

          return (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.8 }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: "10px",
                  overflow: "hidden",
                  bgcolor: "#f1f5f9",
                  flexShrink: 0,
                  position: "relative",
                  border: "1px solid #e2e8f0",
                }}
              >
                <Image
                  src={imageSrc}
                  alt={title}
                  fill
                  sizes="44px"
                  style={{ objectFit: "cover" }}
                  unoptimized
                />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  component={NextLink}
                  href={`/admin/services/${service.slug || service.id}`}
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 700,
                    fontSize: "0.92rem",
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
                  {title}
                </Typography>
                {service.category?.name && (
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
                    {service.category.name}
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
        width: isTemple ? "18%" : "20%",
        minWidth: 130,
        render: (service) => {
          const priceDisplay = formatServicePriceRange(service);

          return (
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "0.92rem",
                color: "#1e293b",
              }}
            >
              {priceDisplay}
            </Typography>
          );
        },
      },
      {
        id: "bookings",
        label: "BOOKINGS",
        width: isTemple ? "12%" : "15%",
        minWidth: 110,
        render: (service) => (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 600,
              fontSize: "0.88rem",
              color: "#64748b",
            }}
          >
            {service.totalBookings || service._count?.bookings || 0} Bookings
          </Typography>
        ),
      },
    ];

    if (isTemple) {
      cols.push({
        id: "temple",
        label: "TEMPLE",
        width: "20%",
        minWidth: 150,
        render: (service) => {
          const templeObj = service.temple;
          const templeName =
            templeObj?.name ||
            (typeof templeObj === "string" ? templeObj : null) ||
            service.templeName;

          if (templeName) {
            return (
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  color: "#1e293b",
                }}
              >
                {templeName}
              </Typography>
            );
          }

          return (
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 500,
                fontSize: "0.85rem",
                color: "#94a3b8",
              }}
            >
              No temple associated
            </Typography>
          );
        },
      });
    }

    cols.push(
      {
        id: "status",
        label: "STATUS",
        width: isTemple ? "10%" : "15%",
        minWidth: 120,
        render: (service) => {
          const isAct = service.isActive ?? true;
          return (
            <AdminStatusSelect
              value={isAct ? "Active" : "Inactive"}
              options={[
                { value: "Active", label: "Active" },
                { value: "Inactive", label: "Inactive" },
              ]}
              onChange={(val) =>
                setStatusChangeTarget({
                  service,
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
        align: "right",
        width: isTemple ? "8%" : "10%",
        minWidth: 70,
        render: (service) => (
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <AdminTableActionMenu
              actions={[
                {
                  label: "View Details",
                  icon: <VisibilityIcon fontSize="small" />,
                  href: `/admin/services/${service.slug || service.id}`,
                },
                {
                  label: "Edit",
                  icon: <EditIcon fontSize="small" />,
                  href: `/admin/services/edit/${service.slug || service.id}`,
                },
                {
                  label: "Delete",
                  icon: <DeleteIcon fontSize="small" />,
                  onClick: () => setDeleteTarget(service.id),
                  color: "#ef4444",
                },
              ]}
            />
          </Box>
        ),
      }
    );

    return cols;
  }, [serviceType]);

  const renderMobileServiceCard = (service: any, index: number) => {
    const title = service.name || "Untitled Service";
    const imageSrc =
      service.iconDownloadurl ||
      service.iconDownloadUrl ||
      service.iconUrl ||
      service.image ||
      service.imageUrl ||
      PLACEHOLDER;
    const priceDisplay = formatServicePriceRange(service);
    const bookingsCount = service.totalBookings || service._count?.bookings || 0;
    const isAct = service.isActive ?? true;
    const serviceSlugOrId = service.slug || service.id;

    const templeObj = service.temple;
    const templeName =
      templeObj?.name ||
      (typeof templeObj === "string" ? templeObj : null) ||
      service.templeName;

    return (
      <Paper
        key={service.id || index}
        elevation={0}
        onClick={() => router.push(`/admin/services/${serviceSlugOrId}`)}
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
        {/* Card Header: Mode / ID Tag on Left, Status + Actions on Right */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                fontSize: "12px",
                color: COLORS.PRIMARY,
                bgcolor: "#FFF0E6",
                border: "1px solid #FFD4BC",
                borderRadius: "6px",
                px: 0.8,
                py: 0.2,
                letterSpacing: "0.02em",
              }}
            >
              #{service.id}
            </Typography>
            {serviceType === "TEMPLE" && templeName ? (
              <Chip
                label={templeName}
                size="small"
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  fontSize: "11px",
                  bgcolor: "#F1F5F9",
                  color: "#334155",
                  borderRadius: "6px",
                  height: 22,
                  maxWidth: 150,
                }}
              />
            ) : service.category?.name ? (
              <Chip
                label={service.category.name}
                size="small"
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  fontSize: "11px",
                  bgcolor: "#F1F5F9",
                  color: "#334155",
                  borderRadius: "6px",
                  height: 22,
                  maxWidth: 140,
                }}
              />
            ) : null}
          </Box>

          <Box
            sx={{ display: "flex", alignItems: "center", gap: 0.8 }}
            onClick={(e) => e.stopPropagation()}
          >
            <AdminStatusSelect
              size="small"
              value={isAct ? "Active" : "Inactive"}
              options={[
                { value: "Active", label: "Active" },
                { value: "Inactive", label: "Inactive" },
              ]}
              onChange={(val) =>
                setStatusChangeTarget({
                  service,
                  isActive: val === "Active",
                })
              }
            />

            <AdminTableActionMenu
              actions={[
                {
                  label: "View Details",
                  icon: <VisibilityIcon fontSize="small" />,
                  href: `/admin/services/${serviceSlugOrId}`,
                },
                {
                  label: "Edit",
                  icon: <EditIcon fontSize="small" />,
                  href: `/admin/services/edit/${serviceSlugOrId}`,
                },
                {
                  label: "Delete",
                  icon: <DeleteIcon fontSize="small" />,
                  onClick: () => setDeleteTarget(service.id),
                  color: "#ef4444",
                },
              ]}
            />
          </Box>
        </Box>

        {/* Card Body: Thumbnail + Service Title */}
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
              src={imageSrc}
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

        {/* Info Grid (Price & Bookings) */}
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
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {priceDisplay}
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
                letterSpacing: "0.02em",
              }}
            >
              Bookings
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "13px",
                color: "#64748b",
                fontWeight: 600,
              }}
            >
              {bookingsCount} Bookings
            </Typography>
          </Box>
        </Box>
      </Paper>
    );
  };

  const createServiceHref = useMemo(() => {
    if (serviceType === "ONLINE_POOJA") return "/admin/services/add?type=online_pooja";
    if (serviceType === "TEMPLE") return "/admin/services/add?type=temple";
    return "/admin/services/add?type=offline_pooja";
  }, [serviceType]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5, md: 3 } }}>
      <AdminPageHeader
        title="Services"
        subtitle="Manage online, offline, and temple pooja services"
        searchPlaceholder="Search services..."
        searchValue={searchValue}
        onSearchChange={(val) => {
          setSearchValue(val);
          setPage(0);
        }}
        actionButtonText="Create Service"
        actionButtonHref={createServiceHref}
        onActionButtonClick={() => {
          if (typeof window !== "undefined") {
            sessionStorage.setItem("admin_services_type", serviceType);
          }
        }}
        actionButtonIcon={<AddIcon />}
      />

      {/* Primary Service Type Tabs */}
      <Box sx={{ borderBottom: "1px solid #E2E8F0" }}>
        <Tabs
          value={serviceType}
          onChange={(_, val) => handleServiceTypeChange(val)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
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
          <Tab value="ONLINE_POOJA" label="Online Pooja Services" />
          <Tab value="OFFLINE_POOJA" label="Offline Pooja Services" />
          <Tab value="TEMPLE" label="Temple Services" />
        </Tabs>
      </Box>

      <AdminDataTable
        columns={columns}
        data={services}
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
        keyExtractor={(service) => service.id}
        getRowHref={(service) => `/admin/services/${service.slug || service.id}`}
        renderMobileCard={renderMobileServiceCard}
        emptyMessage={
          serviceType === "TEMPLE"
            ? "No temple services found matching your criteria."
            : serviceType === "ONLINE_POOJA"
              ? "No online pooja services found matching your criteria."
              : "No offline pooja services found matching your criteria."
        }
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title="Confirm Service Deletion"
        itemName={services.find((s) => s.id === deleteTarget)?.name}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <ConfirmStatusDialog
        open={Boolean(statusChangeTarget)}
        title="Change Service Status"
        itemName={statusChangeTarget?.service?.name}
        newStatus={statusChangeTarget?.isActive ? "Active" : "Inactive"}
        onClose={() => setStatusChangeTarget(null)}
        onConfirm={confirmStatusChange}
      />
    </Box>
  );
}
