"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import {
  deleteBlogAPI,
  getAllBlogsAPI,
  updateBlogStatusAPI,
} from "@/api/blogControllers";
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
import StarIcon from "@mui/icons-material/Star";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Box, Chip, Paper, Typography } from "@mui/material";
import Image from "next/image";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import AdminTableActionMenu from "../common/AdminTableActionMenu";

const PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' rx='8' fill='%23e2e8f0'/%3E%3Cpath d='M16 30 Q24 18 32 30' stroke='%2394a3b8' stroke-width='2' fill='none'/%3E%3Ccircle cx='20' cy='22' r='3' fill='%2394a3b8'/%3E%3C/svg%3E";

const getAuthorName = (blog: any) => {
  if (!blog) return "Editorial Team";
  const authorData = blog.author || blog.authorName || blog.createdBy || blog.user;
  if (!authorData) return "Editorial Team";
  if (typeof authorData === "string") return authorData;
  if (typeof authorData === "object") {
    const name = `${authorData.firstName || ""} ${authorData.lastName || ""}`.trim();
    if (name) return name;
    if (authorData.username) return authorData.username;
    if (authorData.name) return authorData.name;
    if (authorData.email) return authorData.email;
  }
  return "Editorial Team";
};

const getCategoryName = (blog: any) => {
  if (!blog) return "Spiritual";
  const catData = blog.category || blog.categoryName;
  if (!catData) return "Spiritual";
  if (typeof catData === "string") return catData;
  if (typeof catData === "object") {
    return catData.name || catData.title || catData.categoryName || "Spiritual";
  }
  return "Spiritual";
};

const getBlogTitle = (blog: any) => {
  if (!blog) return "";
  const titleVal = blog.title || blog.heading || blog.name;
  if (!titleVal) return "Untitled Blog Article";
  if (typeof titleVal === "string") return titleVal;
  if (typeof titleVal === "object") return titleVal.name || titleVal.title || "Untitled Blog Article";
  return String(titleVal);
};

const getBlogDescription = (blog: any) => {
  if (!blog) return "Sacred insights & Vedic rituals guide";
  const descVal = blog.excerpt || blog.description || blog.shortDescription || blog.content || blog.body || blog.metaDescription || blog.slug;
  if (!descVal) return "Sacred insights & Vedic rituals guide";
  const raw = typeof descVal === "string" ? descVal : descVal.text || descVal.description || "";
  const clean = raw.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  return clean || "Sacred insights & Vedic rituals guide";
};

const STATUS_TABS = [
  { id: "All", label: "All Blogs" },
  { id: "PUBLISHED", label: "Published" },
  { id: "DRAFT", label: "Draft" },
];

import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";

export default function AdminBlogsContent() {
  const router = useRouter();

  const [isMounted, setIsMounted] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    const savedPagination = getTablePaginationState("admin_blogs_state", {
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
      "admin_blogs_state",
      { page, rowsPerPage, status: statusFilter },
      { defaultStatus: "All", defaultLimit: 10 }
    );
  }, [statusFilter, page, rowsPerPage, isMounted]);

  const [statusChangeTarget, setStatusChangeTarget] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const { showSnackbar } = useSnackbarStore();

  const fetchBlogs = useCallback(async () => {
    try {
      setLoading(true);

      let statusParam: string | undefined = undefined;
      if (statusFilter === "PUBLISHED") statusParam = "PUBLISHED";
      if (statusFilter === "DRAFT") statusParam = "DRAFT";

      const res = await getAllBlogsAPI(
        page + 1,
        rowsPerPage,
        searchValue,
        statusParam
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
        } else if (res.blogs && Array.isArray(res.blogs)) {
          rawList = res.blogs;
          total = res.total || res.blogs.length;
        }
      }

      setBlogs(rawList);
      setTotalCount(total || rawList.length);
    } catch (err: any) {
      console.error("Failed to fetch blogs", err);
      showSnackbar(
        err?.response?.data?.message || "Failed to fetch blogs",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchValue, statusFilter, showSnackbar]);

  useEffect(() => {
    if (!isMounted) return;
    const timer = setTimeout(() => {
      fetchBlogs();
    }, 400);
    return () => clearTimeout(timer);
  }, [fetchBlogs, isMounted]);

  const handleStatusChangeConfirm = async () => {
    if (!statusChangeTarget) return;
    try {
      const newStatus = statusChangeTarget.newStatus;
      const targetId = statusChangeTarget.blog.id ?? statusChangeTarget.blog._id;
      const res = await updateBlogStatusAPI(
        targetId,
        newStatus
      );
      if (res?.success !== false) {
        showSnackbar("Blog status updated successfully", "success");
        if (
          (statusFilter === "PUBLISHED" && newStatus !== "PUBLISHED") ||
          (statusFilter === "DRAFT" && newStatus !== "DRAFT")
        ) {
          setBlogs((prev) =>
            prev.filter((b) => (b.id ?? b._id) !== targetId)
          );
          setTotalCount((prev) => Math.max(0, prev - 1));
          fetchBlogs();
        } else {
          setBlogs((prev) =>
            prev.map((b) =>
              (b.id ?? b._id) === targetId
                ? { ...b, status: newStatus, isActive: newStatus === "PUBLISHED" }
                : b
            )
          );
        }
      } else {
        showSnackbar(
          res?.message || "Failed to update blog status",
          "error"
        );
      }
    } catch (error: any) {
      showSnackbar("Error updating blog status", "error");
    } finally {
      setStatusChangeTarget(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const targetId = deleteTarget.id ?? deleteTarget._id ?? deleteTarget;
      const res = await deleteBlogAPI(targetId);
      if (res?.success !== false) {
        showSnackbar("Blog deleted successfully", "success");
        setBlogs((prev) => prev.filter((b) => (b.id ?? b._id) !== targetId));
        setTotalCount((prev) => Math.max(0, prev - 1));
        fetchBlogs();
      } else {
        showSnackbar(res?.message || "Failed to delete blog", "error");
      }
    } catch (error: any) {
      showSnackbar("Error deleting blog", "error");
    } finally {
      setDeleteTarget(null);
    }
  };

  const getBlogId = (blog: any) => blog.id ?? blog._id;

  const getBlogImage = (blog: any) => {
    const raw =
      blog.coverImage || blog.downloadUrl || blog.imageUrl || blog.image;
    return raw || PLACEHOLDER;
  };

  const getBlogDate = (blog: any) => {
    const dateVal = blog.publishedAt || blog.createdAt || blog.updatedAt;
    if (!dateVal) return "-";
    const parsed = new Date(dateVal);
    if (isNaN(parsed.getTime())) return "-";
    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const renderFeaturedChip = (blog: any) => {
    const isFeatured = Boolean(blog.isFeatured || blog.featured);
    if (!isFeatured) return null;
    return (
      <Chip
        icon={<StarIcon sx={{ fontSize: "13px !important", color: "#b45309 !important" }} />}
        label="Featured"
        size="small"
        sx={{
          bgcolor: "#fef3c7",
          color: "#92400e",
          fontWeight: 700,
          fontSize: "10.5px",
          height: 22,
          borderRadius: "6px",
          fontFamily: FONTS.OUTFIT,
          border: "1px solid #fde68a",
          flexShrink: 0,
        }}
      />
    );
  };

  const renderBlogStatusControl = (blog: any) => {
    const isAct =
      blog.status === "PUBLISHED" ||
      blog.isActive === true ||
      (blog.status !== "DRAFT" && blog.isActive !== false);
    return (
      <AdminStatusSelect
        size="small"
        value={isAct ? "Published" : "Draft"}
        options={[
          { value: "Published", label: "Published" },
          { value: "Draft", label: "Draft" },
        ]}
        onChange={(val) =>
          setStatusChangeTarget({
            blog,
            newStatus: val === "Published" ? "PUBLISHED" : "DRAFT",
          })
        }
      />
    );
  };

  const getBlogActions = (blog: any) => {
    const blogId = getBlogId(blog);
    return [
      {
        label: "View Details",
        icon: <VisibilityIcon fontSize="small" />,
        href: `/admin/blogs/${blogId}`,
      },
      {
        label: "Edit",
        icon: <EditIcon fontSize="small" />,
        href: `/admin/blogs/edit/${blogId}`,
      },
      {
        label: "Delete",
        icon: <DeleteIcon fontSize="small" />,
        onClick: () => setDeleteTarget(blog),
        color: "#ef4444",
      },
    ];
  };

  const columns: Column<any>[] = [
    {
      id: "title",
      label: "BLOG",
      width: "44%",
      minWidth: 280,
      render: (blog) => {
        const blogId = getBlogId(blog);
        const titleText = getBlogTitle(blog);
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
                src={getBlogImage(blog)}
                alt={titleText}
                fill
                sizes="44px"
                style={{ objectFit: "cover" }}
                unoptimized
              />
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                <Typography
                  component={NextLink}
                  href={`/admin/blogs/${blogId}`}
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
                  {titleText}
                </Typography>
                {renderFeaturedChip(blog)}
              </Box>
            </Box>
          </Box>
        );
      },
    },
    {
      id: "category",
      label: "CATEGORY",
      width: "16%",
      minWidth: 120,
      render: (blog) => (
        <Chip
          label={getCategoryName(blog)}
          size="small"
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 600,
            fontSize: "11.5px",
            bgcolor: "#F1F5F9",
            color: "#334155",
            borderRadius: "6px",
            height: 24,
            maxWidth: "100%",
          }}
        />
      ),
    },
    {
      id: "author",
      label: "AUTHOR",
      width: "18%",
      minWidth: 140,
      render: (blog) => (
        <Box sx={{ minWidth: 0 }}>
          <Typography
            noWrap
            sx={{
              color: "#1e293b",
              fontFamily: FONTS.OUTFIT,
              fontWeight: 600,
              fontSize: "0.875rem",
            }}
          >
            {getAuthorName(blog)}
          </Typography>
          <Typography
            noWrap
            sx={{
              color: "#94a3b8",
              fontFamily: FONTS.OUTFIT,
              fontSize: "0.75rem",
            }}
          >
            {getBlogDate(blog)}
          </Typography>
        </Box>
      ),
    },
    {
      id: "status",
      label: "STATUS",
      width: "14%",
      minWidth: 120,
      render: (blog) => renderBlogStatusControl(blog),
    },
    {
      id: "actions",
      label: "ACTIONS",
      width: "8%",
      minWidth: 70,
      align: "right",
      render: (blog) => (
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <AdminTableActionMenu actions={getBlogActions(blog)} />
        </Box>
      ),
    },
  ];

  const renderMobileBlogCard = (blog: any, index: number) => {
    const blogId = getBlogId(blog);
    const titleText = getBlogTitle(blog);
    const descText = getBlogDescription(blog);

    return (
      <Paper
        key={blogId ?? index}
        elevation={0}
        onClick={() => router.push(`/admin/blogs/${blogId}`)}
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
        {/* Top Row: Category + Featured on Left, Status + Actions on Right */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0, flex: 1 }}>
            <Chip
              label={getCategoryName(blog)}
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
            {renderFeaturedChip(blog)}
          </Box>

          <Box
            sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
            onClick={(e) => e.stopPropagation()}
          >
            {renderBlogStatusControl(blog)}
            <AdminTableActionMenu actions={getBlogActions(blog)} />
          </Box>
        </Box>

        {/* Body: Thumbnail + Blog Title & Excerpt */}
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
              src={getBlogImage(blog)}
              alt={titleText}
              fill
              sizes="48px"
              style={{ objectFit: "cover" }}
              unoptimized
            />
          </Box>
          <Box sx={{ minWidth: 0, flex: 1, pr: 2 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "14px",
                color: "#1e293b",
                lineHeight: 1.32,
                textWrap: "balance",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {titleText}
            </Typography>
            <Typography
              noWrap
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12px",
                color: "#64748b",
                mt: 0.3,
              }}
            >
              {descText}
            </Typography>
          </Box>
        </Box>

        {/* Info Grid: Author & Date */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.15fr) minmax(0, 0.85fr)",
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
              Author
            </Typography>
            <Typography
              noWrap
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#1e293b",
                fontWeight: 700,
                lineHeight: 1.35,
              }}
            >
              {getAuthorName(blog)}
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
              Date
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
              {getBlogDate(blog)}
            </Typography>
          </Box>
        </Box>
      </Paper>
    );
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5, md: 3 } }}>
      <AdminPageHeader
        title="Blogs Management"
        subtitle="Manage articles, spiritual insights, and published blog content."
        searchPlaceholder="Search blogs..."
        searchValue={searchValue}
        onSearchChange={(val) => {
          setSearchValue(val);
          setPage(0);
        }}
        actionButtonText="Create Blog"
        actionButtonHref="/admin/blogs/create"
        actionButtonIcon={<AddIcon />}
      />

      <AdminDataTable
        columns={columns}
        data={blogs}
        isLoading={loading}
        totalCount={totalCount}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={(newPage) => setPage(newPage)}
        onRowsPerPageChange={(newRowsPerPage) => {
          setRowsPerPage(newRowsPerPage);
          setPage(0);
        }}
        tabs={STATUS_TABS}
        activeTab={statusFilter}
        onTabChange={(tab) => {
          setStatusFilter(tab);
          setPage(0);
        }}
        keyExtractor={(blog) => getBlogId(blog) ?? blog?.slug ?? (blog ? getBlogTitle(blog) : "")}
        getRowHref={(blog) => `/admin/blogs/${getBlogId(blog)}`}
        renderMobileCard={renderMobileBlogCard}
        minWidth={900}
        emptyMessage="No blogs found matching your criteria."
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title="Confirm Blog Deletion"
        itemName={deleteTarget ? getBlogTitle(deleteTarget) : ""}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />

      <ConfirmStatusDialog
        open={Boolean(statusChangeTarget)}
        title="Change Blog Status"
        itemName={statusChangeTarget?.blog ? getBlogTitle(statusChangeTarget.blog) : ""}
        newStatus={statusChangeTarget?.newStatus === "PUBLISHED" ? "Published" : "Draft"}
        onClose={() => setStatusChangeTarget(null)}
        onConfirm={handleStatusChangeConfirm}
      />
    </Box>
  );
}
