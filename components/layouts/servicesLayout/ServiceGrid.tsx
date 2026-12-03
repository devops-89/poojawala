import { getAllServicesAPI } from '@/api/serviceControllers';
import EmptyStateCard from '@/components/widgets/EmptyStateCard';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import { Box, CircularProgress, Grid, Pagination, Typography } from '@mui/material';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ServiceGridProps } from '@/utils/types';
import ServiceCard from './ServiceCard';
import { FONTS } from '@/utils/fonts';
import { COLORS } from '@/utils/enums';
import { formatServicePriceRange, normalizePoojaText } from '@/utils/helpers';

export default function ServiceGrid({
  activeCategory,
  selectedCategoryId,
  selectedTempleId,
  selectedTempleName,
  activeFilters,
  searchQuery,
  selectedState,
  selectedCity,
  isOnline,
  isOffline,
  CardComponent,
}: ServiceGridProps) {
  const CardToRender = CardComponent || ServiceCard;
  const searchParams = useSearchParams();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(() => {
    const urlPage = searchParams.get('page');
    return urlPage && !isNaN(Number(urlPage)) ? Number(urlPage) : 1;
  });
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 6;
  const gridTopRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  // Sync page to URL search params
  useEffect(() => {
    const url = new URL(window.location.href);
    if (page > 1) {
      url.searchParams.set('page', String(page));
    } else {
      url.searchParams.delete('page');
    }
    window.history.replaceState(null, '', url.toString());
  }, [page]);

  // Reset page to 1 when filters change (except on initial mount)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    setPage(1);
  }, [searchQuery, selectedState, selectedCity, selectedCategoryId, activeCategory, selectedTempleId, isOnline, isOffline]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const cityParam =
          !isOnline && selectedCity && selectedCity !== 'All' && selectedCity !== 'All Cities'
            ? selectedCity
            : undefined;
        const stateParam =
          !isOnline && selectedState && selectedState !== 'All' && selectedState !== 'All States'
            ? selectedState
            : undefined;
        const templeParam =
          selectedTempleId && selectedTempleId !== 'All' && selectedTempleId !== 'All Temples'
            ? selectedTempleId
            : undefined;

        const effectiveCatId =
          (selectedCategoryId && selectedCategoryId !== "All" && selectedCategoryId !== "All Categories"
            ? selectedCategoryId
            : "") ||
          (typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("categoryId") || ""
            : "");

        const response = await getAllServicesAPI(
          page,
          itemsPerPage,
          searchQuery || "",
          true,
          cityParam,
          stateParam,
          effectiveCatId || undefined,
          templeParam,
          false,
          isOnline ? true : undefined,
          isOffline ? true : undefined
        );

        let fetchedServices = [];
        const rawData = response;

        if (Array.isArray(rawData)) {
          fetchedServices = rawData;
        } else if (rawData?.data && Array.isArray(rawData.data)) {
          fetchedServices = rawData.data;
        } else if (rawData?.data?.data && Array.isArray(rawData.data.data)) {
          fetchedServices = rawData.data.data;
        } else if (rawData?.data?.data?.data && Array.isArray(rawData.data.data.data)) {
          fetchedServices = rawData.data.data.data;
        } else if (rawData?.services && Array.isArray(rawData.services)) {
          fetchedServices = rawData.services;
        } else if (rawData?.data?.services && Array.isArray(rawData.data.services)) {
          fetchedServices = rawData.data.services;
        }

        let activeOnly = fetchedServices.filter((s: any) => s.isActive !== false);

        if (isOffline) {
          activeOnly = activeOnly.filter(
            (s: any) =>
              Boolean(s.isOffline) ||
              (!Boolean(s.isOnline) && String(s.bookingMode || '').toUpperCase() !== 'ONLINE')
          );
        } else if (isOnline) {
          activeOnly = activeOnly.filter(
            (s: any) =>
              Boolean(s.isOnline) ||
              String(s.bookingMode || '').toUpperCase() === 'ONLINE'
          );
        }

        if (effectiveCatId) {
          activeOnly = activeOnly.filter((s: any) => {
            const sCatId = s.categoryId || s.category?.id || (typeof s.category === "object" ? s.category?.id : "");
            if (sCatId && String(sCatId) === String(effectiveCatId)) return true;

            if (Array.isArray(s.categories)) {
              if (s.categories.some((c: any) => String(c?.id || c?._id || c) === String(effectiveCatId))) return true;
              if (activeCategory && activeCategory !== 'All Categories' && s.categories.some((c: any) => (c?.name || c)?.toLowerCase() === activeCategory.toLowerCase())) return true;
            }

            if (Array.isArray(s.categoryIds) && s.categoryIds.some((id: any) => String(id) === String(effectiveCatId))) return true;

            if (activeCategory && activeCategory !== 'All' && activeCategory !== 'All Categories') {
              const catName = s.category?.name || (typeof s.category === "string" ? s.category : "");
              if (catName.toLowerCase() === activeCategory.toLowerCase()) return true;
              if (typeof s.categories === 'string' && s.categories.toLowerCase().includes(activeCategory.toLowerCase())) return true;
            }

            // Fallback: If backend returned it for the requested categoryId, keep it
            return true;
          });
        } else if (activeCategory && activeCategory !== 'All' && activeCategory !== 'All Categories') {
          activeOnly = activeOnly.filter((s: any) => {
            const catName = s.category?.name || (typeof s.category === "string" ? s.category : "");
            if (catName.toLowerCase() === activeCategory.toLowerCase()) return true;
            if (Array.isArray(s.categories)) {
              return s.categories.some((c: any) => (c?.name || c)?.toLowerCase() === activeCategory.toLowerCase());
            }
            if (typeof s.categories === 'string') {
              return s.categories.toLowerCase().includes(activeCategory.toLowerCase());
            }
            return false;
          });
        }

        if (templeParam) {
          activeOnly = activeOnly.filter((s: any) => {
            const sTempleId = s.templeId || s.temple?.id || (typeof s.temple === "object" ? s.temple?.id : "");
            return String(sTempleId) === String(templeParam);
          });
        }

        const pagination = rawData?.data?.pagination || rawData?.pagination || rawData?.data || {};
        const hasCustomFilter =
          Boolean(effectiveCatId) ||
          Boolean(templeParam) ||
          Boolean(activeCategory && activeCategory !== 'All Categories');

        const total = hasCustomFilter
          ? activeOnly.length
          : (pagination?.total || pagination?.totalCount || rawData?.total || activeOnly.length);
        const calcTotalPages = hasCustomFilter
          ? (Math.ceil(total / itemsPerPage) || 1)
          : (pagination?.totalPages || pagination?.pageCount || Math.ceil(total / itemsPerPage) || 1);

        setTotalCount(total);
        setTotalPages(calcTotalPages);

        const formattedServices = activeOnly.map((s: any) => {
          const computedPriceStr = formatServicePriceRange(s, "");
          const resolvedCatName =
            (Array.isArray(s.categories) && s.categories[0]?.name) ||
            s.category?.name ||
            (typeof s.category === "string" ? s.category : "") ||
            (activeCategory && activeCategory !== 'All Categories' ? activeCategory : 'All');

          return {
            id: s.id || s._id,
            title: normalizePoojaText(s.name || s.title || 'Service'),
            categoryId: s.categoryId || s.category?.id || (Array.isArray(s.categories) && s.categories[0]?.id) || (typeof s.category === "object" ? s.category?.id : ""),
            category: normalizePoojaText(resolvedCatName),
            description: normalizePoojaText(s.description || ''),
            duration: "",
            price: computedPriceStr,
            image: s.iconDownloadurl || s.iconUrl || s.imageUrl || '/images/home/poojaPackages/satyanarayan.webp',
            language: s.language || 'all',
            experience: s.experience || 'all',
            location: s.location || 'all',
            availability: s.availability || s.serviceMode || 'All',
            rituals: s.rituals || 'all',
            isOnline: Boolean(s.isOnline),
            isOffline: Boolean(s.isOffline),
            slug: s.slug || null,
          };
        });

        if (typeof window !== "undefined" && activeOnly.length > 0) {
          activeOnly.forEach((s: any) => {
            const sid = s.id || s._id;
            if (sid && s.slug) {
              const lowerSlug = String(s.slug).toLowerCase();
              localStorage.setItem(`slug_to_id_${lowerSlug}`, String(sid));
              sessionStorage.setItem(`slug_to_id_${lowerSlug}`, String(sid));
              localStorage.setItem(`service_slug_${lowerSlug}`, String(sid));
              sessionStorage.setItem(`service_slug_${lowerSlug}`, String(sid));
            }
          });
        }

        setServices(formattedServices.length > 0 ? formattedServices : []);
      } catch (error) {
        console.error("Error fetching services:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [page, searchQuery, selectedState, selectedCity, selectedCategoryId, selectedTempleId, isOnline, isOffline]);

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
    if (gridTopRef.current) {
      const y = gridTopRef.current.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress sx={{ color: COLORS.PRIMARY }} />
      </Box>
    );
  }

  return (
    <Box ref={gridTopRef}>
      {/* Header Row */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: { xs: 0.5, sm: 2 }, mb: { xs: 2, sm: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: { xs: 1, sm: 1.5 }, flexWrap: 'wrap' }}>
          <Typography variant="h5" component="h2" sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, color: '#1A1A1A', fontSize: { xs: '20px', sm: '24px', md: '28px' } }}>
            Top Services for You
          </Typography>
          <Typography sx={{ fontFamily: FONTS.OUTFIT, fontSize: { xs: '13px', sm: '14px' }, color: '#64748B', fontWeight: 500 }}>
            {totalCount || services.length} services available
          </Typography>
        </Box>
      </Box>

      {/* List Content */}
      {services.length === 0 ? (
        <EmptyStateCard
          icon={<AutoAwesomeOutlinedIcon sx={{ fontSize: 32 }} />}
          title="No Services Found"
          description="No pooja services are currently available matching your search or selected category/city filter. Try adjusting your filters!"
        />
      ) : (
        <Grid container spacing={CardComponent ? 2 : 3} sx={{ alignItems: 'stretch' }}>
          {services.map(service => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={service.id} sx={{ display: 'flex' }}>
              <CardToRender
                id={service.id}
                slug={service.slug}
                title={service.title}
                image={service.image}
                description={service.description}
                price={service.price}
                duration={service.duration}
                category={service.category}
                isOnline={service.isOnline}
                isOffline={service.isOffline}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={handlePageChange}
            shape="rounded"
            sx={{
              '& .MuiPagination-ul': {
                justifyContent: 'center',
                flexWrap: 'wrap',
                rowGap: 0.75,
              },
              '& .MuiPaginationItem-root': {
                fontFamily: FONTS.OUTFIT,
                fontWeight: 600,
                '&.Mui-selected': {
                  bgcolor: COLORS.PRIMARY,
                  color: 'white',
                  '&:hover': { bgcolor: COLORS.PRIMARY_DARK }
                }
              }
            }}
          />
        </Box>
      )}
    </Box>
  );
}
