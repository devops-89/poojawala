"use client";
import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Grid,
  IconButton,
  InputBase,
  Pagination,
  Paper,
  Skeleton,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import TempleHinduIcon from "@mui/icons-material/TempleHindu";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import { getTemplesAPI } from "@/api/templeControllers";
import { getAllServicesAPI } from "@/api/serviceControllers";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import CustomerPageHeader from "../CustomerPageHeader";
import CustomerTempleCard from "./CustomerTempleCard";

export default function CustomerTemplesContent() {
  const [temples, setTemples] = useState<any[]>([]);
  const [activeTempleIds, setActiveTempleIds] = useState<Set<string>>(new Set());
  const [templeServicesReady, setTempleServicesReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Search state with debouncing
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const itemsPerPage = 6;

  // Fetch active temple services once so "Book Pooja" is only shown for temples with configured services
  useEffect(() => {
    let isCancelled = false;

    const fetchActiveTempleServices = async () => {
      try {
        const res = await getAllServicesAPI(
          1,
          500,
          "",
          true,
          undefined,
          undefined,
          undefined,
          undefined,
          true
        );
        if (isCancelled) return;

        let list: any[] = [];
        if (Array.isArray(res)) list = res;
        else if (Array.isArray(res?.data?.data?.data)) list = res.data.data.data;
        else if (Array.isArray(res?.data?.data)) list = res.data.data;
        else if (Array.isArray(res?.data)) list = res.data;
        else if (Array.isArray(res?.services)) list = res.services;

        const ids = new Set<string>();
        list.forEach((s: any) => {
          if (!s || s.isActive === false) return;
          const tid = s.templeId ?? s.temple?.id;
          if (tid !== undefined && tid !== null && String(tid).trim() !== "") {
            ids.add(String(tid));
          }
        });
        setActiveTempleIds(ids);
      } catch (err) {
        console.error("Failed to fetch active temple services:", err);
      } finally {
        if (!isCancelled) setTempleServicesReady(true);
      }
    };

    fetchActiveTempleServices();
    return () => {
      isCancelled = true;
    };
  }, []);

  // Debouncing effect: updates debouncedSearch 400ms after user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1); // Reset to page 1 on new search term
    }, 400);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleResetSearch = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setPage(1);
  };

  // Fetch temples via API whenever page or debouncedSearch changes
  useEffect(() => {
    let isCancelled = false;

    const fetchTemples = async () => {
      try {
        setLoading(true);

        const res = await getTemplesAPI(
          page,
          itemsPerPage,
          debouncedSearch.trim(),
          true
        );

        if (isCancelled) return;

        let list: any[] = [];
        if (res) {
          if (Array.isArray(res)) {
            list = res;
          } else if (res.data) {
            if (Array.isArray(res.data.data)) list = res.data.data;
            else if (Array.isArray(res.data)) list = res.data;
            else if (Array.isArray(res.data.temples)) list = res.data.temples;
          } else if (res.temples && Array.isArray(res.temples)) {
            list = res.temples;
          }
        }

        const activeTemples = list.filter((t: any) => t.isActive !== false);
        setTemples(activeTemples);

        const pagination =
          res?.data?.pagination || res?.pagination || res?.data || {};
        const total =
          pagination?.total ||
          pagination?.totalCount ||
          res?.total ||
          activeTemples.length;
        const calcPages =
          pagination?.totalPages ||
          pagination?.pageCount ||
          Math.ceil(total / itemsPerPage) ||
          1;

        setTotalCount(total);
        setTotalPages(calcPages);
      } catch (err) {
        console.error("Failed to fetch temples from API:", err);
      } finally {
        if (!isCancelled) setLoading(false);
      }
    };

    fetchTemples();

    return () => {
      isCancelled = true;
    };
  }, [page, debouncedSearch]);

  const hasSearchFilter = Boolean(searchTerm.trim());

  return (
    <Box sx={{ pb: { xs: 4, sm: 6 } }}>
      {/* Header */}
      <CustomerPageHeader
        title="Explore Sacred Temples"
        subtitle="Discover holy shrines, sacred pilgrimage destinations, and book authentic temple rituals."
        backHref="/customer/dashboard"
        titleSx={{
          color: "#2C1810",
          fontSize: { xs: "1.45rem", sm: "2.1rem", md: "2.4rem" },
        }}
        subtitleSx={{
          color: "#7C6A60",
          fontSize: { xs: "13.5px", sm: "15px" },
          maxWidth: 620,
        }}
        sx={{ mb: { xs: 2.5, sm: 3.5 } }}
      />

      {/* Search Bar with Debouncing */}
      <Box sx={{ mb: { xs: 2.5, sm: 3.5 } }}>
        <Paper
          elevation={0}
          sx={{
            px: { xs: 1, sm: 1.5 },
            py: "2px",
            minHeight: "42px",
            display: "flex",
            alignItems: "center",
            borderRadius: "12px",
            border: "1.5px solid #EFE6D5",
            bgcolor: "#FFFFFF",
            boxShadow: "0 2px 6px rgba(44, 24, 16, 0.02)",
            transition: "all 0.2s ease",
            "&:hover": {
              borderColor: "#FFD4BC",
            },
            "&:focus-within": {
              borderColor: COLORS.PRIMARY,
              boxShadow: "0 0 0 3px rgba(255, 98, 0, 0.12)",
            },
          }}
        >
          <IconButton sx={{ p: "6px", color: COLORS.PRIMARY }} aria-label="search">
            <SearchIcon sx={{ fontSize: 19 }} />
          </IconButton>
          <InputBase
            sx={{
              ml: 1,
              flex: 1,
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: "13.5px", sm: "14.5px" },
              color: "#2C1810",
            }}
            placeholder="Search temples by name, deity, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <IconButton
              sx={{ p: "8px", color: "#94a3b8" }}
              aria-label="clear search"
              onClick={handleResetSearch}
            >
              <ClearIcon fontSize="small" />
            </IconButton>
          )}
        </Paper>

        {/* Results summary and reset button */}
        {hasSearchFilter && (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 1,
              mt: 1.25,
              px: 0.5,
            }}
          >
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "12.5px",
                color: "#7C6A60",
                fontWeight: 500,
              }}
            >
              {loading
                ? "Searching sacred temples..."
                : `Found ${totalCount} temple${totalCount === 1 ? "" : "s"} for "${searchTerm}"`}
            </Typography>
            <Button
              size="small"
              onClick={handleResetSearch}
              startIcon={<RestartAltIcon fontSize="small" />}
              sx={{
                fontFamily: FONTS.OUTFIT,
                textTransform: "none",
                color: COLORS.PRIMARY,
                fontSize: "12.5px",
                fontWeight: 600,
                "&:hover": { bgcolor: "rgba(255, 98, 0, 0.05)" },
              }}
            >
              Clear Search
            </Button>
          </Box>
        )}
      </Box>

      {/* Main Content Area */}
      {loading ? (
        <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
          {[1, 2, 3, 4].map((n) => (
            <Grid size={{ xs: 12, md: 6 }} key={n}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 1.75, sm: 2.25, md: 2, lg: 2.25 },
                  borderRadius: "20px",
                  border: "1.5px solid #EFE6D5",
                  bgcolor: "#FFFFFF",
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  gap: { xs: 1.5, sm: 2 },
                }}
              >
                <Skeleton
                  variant="rectangular"
                  sx={{
                    width: { xs: "100%", sm: 170, md: 145, lg: 180 },
                    height: { xs: 225, sm: 185, md: 175, lg: 190 },
                    borderRadius: "14px",
                    flexShrink: 0,
                  }}
                  animation="wave"
                />
                <Box sx={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <Box>
                    <Skeleton variant="text" height={26} width="65%" animation="wave" />
                    <Skeleton variant="text" height={18} width="45%" animation="wave" />
                    <Skeleton variant="text" height={16} width="95%" animation="wave" sx={{ mt: 1 }} />
                    <Skeleton variant="text" height={16} width="80%" animation="wave" />
                  </Box>
                  <Box sx={{ display: "flex", gap: 1.5, mt: 2 }}>
                    <Skeleton variant="rectangular" width={110} height={34} sx={{ borderRadius: "20px" }} />
                    <Skeleton variant="rectangular" width={110} height={34} sx={{ borderRadius: "20px" }} />
                  </Box>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      ) : temples.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: { xs: 4, sm: 6 },
            textAlign: "center",
            borderRadius: "20px",
            border: "1.5px dashed #FFD4BC",
            bgcolor: "#FAF7F4",
            maxWidth: 540,
            mx: "auto",
            my: 2,
          }}
        >
          <Box
            sx={{
              width: 60,
              height: 60,
              borderRadius: "50%",
              bgcolor: "#FFF0E6",
              border: "1px solid #FFD4BC",
              color: COLORS.PRIMARY,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 2,
            }}
          >
            <TempleHinduIcon sx={{ fontSize: 30 }} />
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#2C1810",
              fontSize: { xs: "1.1rem", sm: "1.25rem" },
              mb: 1,
            }}
          >
            No Temples Found
          </Typography>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              color: "#7C6A60",
              fontSize: "13.5px",
              lineHeight: 1.6,
              maxWidth: 440,
              mx: "auto",
              mb: 2.5,
            }}
          >
            {hasSearchFilter
              ? `We couldn't find any temples matching "${searchTerm}". Try checking your spelling or searching another location.`
              : "No sacred temples are currently available in this category. Please check back later."}
          </Typography>
          {hasSearchFilter && (
            <Button
              variant="contained"
              onClick={handleResetSearch}
              sx={{
                bgcolor: COLORS.PRIMARY,
                color: "#ffffff",
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "13px",
                borderRadius: "20px",
                textTransform: "none",
                px: 3,
                py: 0.8,
                boxShadow: "0 4px 14px rgba(255, 98, 0, 0.25)",
                "&:hover": {
                  bgcolor: COLORS.PRIMARY_DARK,
                },
              }}
            >
              Reset Search
            </Button>
          )}
        </Paper>
      ) : (
        <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
          {temples.map((temple) => {
            const hasEmbeddedServices =
              Array.isArray(temple?.services) &&
              temple.services.some((s: any) => s && s.isActive !== false);
            const hasActiveServices =
              hasEmbeddedServices ||
              (templeServicesReady && activeTempleIds.has(String(temple.id)));
            return (
              <CustomerTempleCard
                key={temple.id}
                temple={temple}
                hasActiveServices={hasActiveServices}
              />
            );
          })}
        </Grid>
      )}

      {!loading && temples.length > 0 && totalPages > 1 && (
        <Box sx={{ width: "100%", display: "flex", justifyContent: "center", mt: { xs: 3.5, sm: 5 }, mb: { xs: 2, md: 4 } }}>
          <Pagination
            count={totalPages || 1}
            page={page}
            shape="rounded"
            size="medium"
            onChange={(_, value) => {
              setPage(value);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            sx={{
              "& .MuiPagination-ul": {
                flexWrap: "wrap",
                justifyContent: "center",
                rowGap: 0.75,
              },
              "& .MuiPaginationItem-root": {
                fontFamily: FONTS.OUTFIT,
                fontWeight: 600,
                fontSize: { xs: "13px", sm: "14px" },
                color: "#2C1810",
                borderRadius: "10px",
                border: "1px solid #EFE6D5",
                bgcolor: "#FFFFFF",
                mx: { xs: 0.25, sm: 0.4 },
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: "#FAF4EE",
                  borderColor: "#FFD4BC",
                  color: COLORS.PRIMARY,
                },
                "&.Mui-selected": {
                  bgcolor: COLORS.PRIMARY,
                  color: "#FFFFFF",
                  borderColor: COLORS.PRIMARY,
                  fontWeight: 800,
                  boxShadow: "0 4px 12px rgba(255, 98, 0, 0.28)",
                  "&:hover": { bgcolor: COLORS.PRIMARY_DARK },
                },
              },
            }}
          />
        </Box>
      )}
    </Box>
  );
}
