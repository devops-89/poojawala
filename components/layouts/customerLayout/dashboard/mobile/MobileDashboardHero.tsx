'use client';

import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import SearchIcon from '@mui/icons-material/Search';
import SelfImprovementOutlinedIcon from '@mui/icons-material/SelfImprovementOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import TempleHinduOutlinedIcon from '@mui/icons-material/TempleHinduOutlined';
import {
  Autocomplete,
  Box,
  Button,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';

import { getServiceCategoriesAPI } from '@/api/serviceControllers';
import { useUserStore } from '@/stores/userStore';
import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import { normalizePoojaText } from '@/utils/helpers';
import { City, State } from '@/utils/indianLocations';
import { CategoryOption } from '@/utils/types';

const QUICK_ACTIONS = [
  {
    label: 'Book Pooja',
    href: '/customer/services?isOffline=true',
    icon: SelfImprovementOutlinedIcon,
  },
  {
    label: 'Temples',
    href: '/customer/temples',
    icon: TempleHinduOutlinedIcon,
  },
  {
    label: 'Samagri',
    href: '/customer/products',
    icon: ShoppingBagOutlinedIcon,
  },
  {
    label: 'Bookings',
    href: '/customer/bookings',
    icon: EventNoteOutlinedIcon,
  },
] as const;

const mobileInputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    fontFamily: FONTS.OUTFIT,
    fontSize: '13px',
    minHeight: '42px',
    py: '4px !important',
    bgcolor: '#FFFDF9',
    '& fieldset': { borderColor: '#E2E8F0' },
    '&:hover fieldset': { borderColor: COLORS.PRIMARY },
    '&.Mui-focused': {
      bgcolor: COLORS.WHITE,
      '& fieldset': {
        borderColor: COLORS.PRIMARY,
        borderWidth: '1.5px',
      },
    },
  },
  '& .MuiOutlinedInput-input': {
    py: '4px !important',
    fontSize: '13px',
  },
};

const MobileDashboardHero = () => {
  const router = useRouter();
  const profile = useUserStore((state) => state.profile);
  const fetchProfile = useUserStore((state) => state.fetchProfile);

  const [serviceMode, setServiceMode] = useState<'offline' | 'online'>('offline');
  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [onlineSearch, setOnlineSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryOption | null>(null);
  const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([]);
  const [searchError, setSearchError] = useState<string>('');

  useEffect(() => {
    if (!profile) {
      fetchProfile();
    }
  }, [profile, fetchProfile]);

  useEffect(() => {
    if (serviceMode !== 'online' || categoryOptions.length > 0) return;
    let isActive = true;
    const fetchCategories = async () => {
      try {
        const res = await getServiceCategoriesAPI(1, 100, '', true, 'SERVICE');
        const list =
          Array.isArray(res)
            ? res
            : Array.isArray(res?.data?.data)
              ? res.data.data
              : Array.isArray(res?.data)
                ? res.data
                : Array.isArray(res?.data?.categories)
                  ? res.data.categories
                  : Array.isArray(res?.categories)
                    ? res.categories
                    : [];
        if (!isActive) return;
        const formatted: CategoryOption[] = list
          .filter((c: any) => c.isActive !== false)
          .map((c: any) => ({
            id: String(c.id || c._id),
            name: normalizePoojaText(c.name || c.title || 'Category'),
          }));
        setCategoryOptions([
          { id: 'All', name: 'All Categories' },
          ...formatted,
        ]);
      } catch (err) {
        console.error('Failed to fetch service categories:', err);
      }
    };
    fetchCategories();
    return () => {
      isActive = false;
    };
  }, [serviceMode, categoryOptions.length]);

  const allStates = useMemo(() => State.getStatesOfCountry('IN') || [], []);
  const stateOptions = useMemo(
    () => allStates.map((s) => s.name).sort((a, b) => a.localeCompare(b)),
    [allStates],
  );

  const cityOptions = useMemo(() => {
    if (!selectedState) return [];
    const matched = allStates.find(
      (s) => s.name.toLowerCase().trim() === selectedState.toLowerCase().trim(),
    );
    if (!matched) return [];
    const names = (City.getCitiesOfState('IN', matched.isoCode) || []).map((c) => c.name);
    return Array.from(new Set(names)).sort((a, b) => a.localeCompare(b));
  }, [allStates, selectedState]);

  const handleStateChange = (_: unknown, newValue: string | null) => {
    setSelectedState(newValue || '');
    setSelectedCity('');
    if (searchError) setSearchError('');
  };

  const handleCityChange = (_: unknown, newValue: string | null) => {
    setSelectedCity(newValue || '');
    if (searchError) setSearchError('');
  };

  const handleSearchServices = () => {
    const params = new URLSearchParams();

    if (serviceMode === 'online') {
      const trimmedSearch = onlineSearch.trim();
      const hasCategory = Boolean(selectedCategory);

      if (!trimmedSearch && !hasCategory) {
        setSearchError('Please enter a pooja name or select a Category.');
        return;
      }

      setSearchError('');
      params.set('isOnline', 'true');
      if (trimmedSearch) {
        params.set('search', trimmedSearch);
      }
      if (
        selectedCategory &&
        selectedCategory.id !== 'All' &&
        selectedCategory.name !== 'All Categories'
      ) {
        params.set('categoryId', String(selectedCategory.id));
        params.set('category', selectedCategory.name);
      }
      router.push(`/customer/services?${params.toString()}`);
      return;
    }

    if (!selectedState.trim() && !selectedCity.trim()) {
      setSearchError('Please select a State or City.');
      return;
    }

    setSearchError('');
    params.set('isOffline', 'true');
    if (selectedState.trim()) params.set('state', selectedState.trim());
    if (selectedCity.trim()) params.set('city', selectedCity.trim());
    router.push(`/customer/services?${params.toString()}`);
  };

  const firstName =
    profile?.firstName?.trim() ||
    profile?.name?.split(' ')[0]?.trim() ||
    'Devotee';

  return (
    <Box sx={{ mb: 3 }}>
      {/* Welcome Banner Card */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: '20px',
          background:
            'linear-gradient(145deg, #FFF7ED 0%, #FFFDF9 55%, #FDE8D2 100%)',
          border: `1px solid ${COLORS.BORDER_LIGHT}`,
          mb: 1.75,
        }}
      >
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: COLORS.PRIMARY,
            mb: 0.5,
          }}
        >
          Namaste, {firstName} Ji
        </Typography>

        <Typography
          component="h1"
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            fontSize: '21px',
            lineHeight: 1.25,
            color: COLORS.TEXT_DARK,
            mb: 0.75,
          }}
        >
          Sacred Vedic Rituals at Your Doorstep
        </Typography>

        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontSize: '13px',
            lineHeight: 1.5,
            color: COLORS.TEXT_SECONDARY,
            mb: 1.75,
          }}
        >
          Find experienced Purohits, online poojas, temple darshans, and authentic samagri.
        </Typography>

        {/* Search & Filter Box */}
        <Box
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSearchServices();
          }}
          sx={{
            bgcolor: COLORS.WHITE,
            borderRadius: '16px',
            p: 1.5,
            border: `1px solid ${COLORS.BORDER_LIGHT}`,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
              mb: 1.25,
            }}
          >
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: '14px',
                color: COLORS.TEXT_DARK,
              }}
            >
              Find Pooja Services
            </Typography>

            <Box
              sx={{
                display: 'inline-flex',
                p: '3px',
                borderRadius: '10px',
                bgcolor: '#FFF4EB',
                border: '1px solid #FFE2CC',
              }}
            >
              {(['offline', 'online'] as const).map((mode) => {
                const active = serviceMode === mode;
                return (
                  <Button
                    key={mode}
                    type="button"
                    size="small"
                    onClick={() => {
                      setServiceMode(mode);
                      if (searchError) setSearchError('');
                    }}
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: '11.5px',
                      fontWeight: active ? 700 : 600,
                      textTransform: 'none',
                      borderRadius: '8px',
                      px: 1.35,
                      py: 0.35,
                      minWidth: 0,
                      bgcolor: active ? COLORS.PRIMARY : 'transparent',
                      color: active ? COLORS.WHITE : '#64748B',
                      boxShadow: active
                        ? '0 2px 6px rgba(255, 98, 0, 0.25)'
                        : 'none',
                      '&:hover': {
                        bgcolor: active
                          ? COLORS.PRIMARY_HOVER
                          : 'rgba(255, 98, 0, 0.08)',
                      },
                    }}
                  >
                    {mode === 'offline' ? 'Offline' : 'Online'}
                  </Button>
                );
              })}
            </Box>
          </Box>

          <Stack spacing={1.25}>
            {serviceMode === 'offline' ? (
              <>
                <Autocomplete
                  size="small"
                  options={stateOptions}
                  value={selectedState || null}
                  onChange={handleStateChange}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Select State"
                      slotProps={{
                        ...params.slotProps,
                        input: {
                          ...params.slotProps?.input,
                          startAdornment: (
                            <>
                              <InputAdornment position="start">
                                <LocationOnOutlinedIcon
                                  sx={{ color: COLORS.PRIMARY, fontSize: 18 }}
                                />
                              </InputAdornment>
                              {params.slotProps?.input?.startAdornment}
                            </>
                          ),
                        },
                      }}
                      sx={mobileInputSx}
                    />
                  )}
                />

                <Autocomplete
                  size="small"
                  options={cityOptions}
                  value={selectedCity || null}
                  onChange={handleCityChange}
                  disabled={!selectedState}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder={
                        selectedState ? 'Select City' : 'Choose state first'
                      }
                      slotProps={{
                        ...params.slotProps,
                        input: {
                          ...params.slotProps?.input,
                          startAdornment: (
                            <>
                              <InputAdornment position="start">
                                <LocationOnOutlinedIcon
                                  sx={{
                                    color: selectedState ? COLORS.PRIMARY : '#94A3B8',
                                    fontSize: 18,
                                  }}
                                />
                              </InputAdornment>
                              {params.slotProps?.input?.startAdornment}
                            </>
                          ),
                        },
                      }}
                      sx={mobileInputSx}
                    />
                  )}
                />
              </>
            ) : (
              <>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Search pooja (e.g. Rudrabhishek, Vastu...)"
                  value={onlineSearch}
                  onChange={(e) => {
                    setOnlineSearch(e.target.value);
                    if (searchError) setSearchError('');
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ color: COLORS.PRIMARY, fontSize: 18 }} />
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={mobileInputSx}
                />

                <Autocomplete
                  size="small"
                  options={categoryOptions}
                  getOptionLabel={(option) => option.name}
                  value={selectedCategory}
                  onChange={(_, newValue) => {
                    setSelectedCategory(newValue);
                    if (searchError) setSearchError('');
                  }}
                  isOptionEqualToValue={(option, value) =>
                    String(option.id) === String(value.id)
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Select Category"
                      slotProps={{
                        ...params.slotProps,
                        input: {
                          ...params.slotProps?.input,
                          startAdornment: (
                            <>
                              <InputAdornment position="start">
                                <CategoryOutlinedIcon
                                  sx={{ color: COLORS.PRIMARY, fontSize: 18 }}
                                />
                              </InputAdornment>
                              {params.slotProps?.input?.startAdornment}
                            </>
                          ),
                        },
                      }}
                      sx={mobileInputSx}
                    />
                  )}
                />
              </>
            )}

            {searchError && (
              <Typography
                sx={{
                  color: '#d32f2f',
                  fontSize: '12px',
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                }}
              >
                {searchError}
              </Typography>
            )}

            <Button
              fullWidth
              type="submit"
              variant="contained"
              startIcon={<SearchIcon sx={{ fontSize: 18 }} />}
              sx={{
                bgcolor: COLORS.PRIMARY,
                color: COLORS.WHITE,
                borderRadius: '12px',
                minHeight: '42px',
                py: 0.9,
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: '13.5px',
                textTransform: 'none',
                boxShadow: `0 4px 12px ${COLORS.PRIMARY_SHADOW}`,
                '&:hover': { bgcolor: COLORS.PRIMARY_HOVER },
              }}
            >
              {serviceMode === 'online' ? 'Search Online Services' : 'Find Sacred Poojas'}
            </Button>
          </Stack>
        </Box>
      </Paper>

      {/* Quick Actions Strip */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 0.85,
        }}
      >
        {QUICK_ACTIONS.map((action) => {
          const IconComponent = action.icon;
          return (
            <Paper
              key={action.label}
              elevation={0}
              onClick={() => router.push(action.href)}
              sx={{
                px: 0.75,
                py: 1.2,
                borderRadius: '14px',
                bgcolor: COLORS.WHITE,
                border: `1px solid ${COLORS.BORDER_LIGHT}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.65,
                cursor: 'pointer',
                transition: 'transform 0.15s ease',
                '&:active': { transform: 'scale(0.97)' },
              }}
            >
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '10px',
                  bgcolor: COLORS.CREAM_LIGHT,
                  color: COLORS.PRIMARY,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IconComponent sx={{ fontSize: 18 }} />
              </Box>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  fontSize: '11px',
                  color: COLORS.TEXT_DARK,
                  textAlign: 'center',
                  lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                }}
              >
                {action.label}
              </Typography>
            </Paper>
          );
        })}
      </Box>
    </Box>
  );
};

export default React.memo(MobileDashboardHero);
