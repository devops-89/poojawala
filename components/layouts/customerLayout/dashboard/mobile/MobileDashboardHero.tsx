'use client';

import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import SearchIcon from '@mui/icons-material/Search';
import TempleHinduOutlinedIcon from '@mui/icons-material/TempleHinduOutlined';
import SelfImprovementOutlinedIcon from '@mui/icons-material/SelfImprovementOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import {
  Autocomplete,
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';

import { useUserStore } from '@/stores/userStore';
import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import { City, State } from '@/utils/indianLocations';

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

const STATE_KEY = 'user_selected_state';
const CITY_KEY = 'user_selected_city';

const MobileDashboardHero = () => {
  const router = useRouter();
  const profile = useUserStore((state) => state.profile);
  const fetchProfile = useUserStore((state) => state.fetchProfile);

  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');

  useEffect(() => {
    if (!profile) {
      fetchProfile();
    }
    if (typeof window !== 'undefined') {
      const savedState =
        sessionStorage.getItem(STATE_KEY) || localStorage.getItem(STATE_KEY);
      const savedCity =
        sessionStorage.getItem(CITY_KEY) || localStorage.getItem(CITY_KEY);
      if (savedState) setSelectedState(savedState);
      if (savedCity) setSelectedCity(savedCity);
    }
  }, [profile, fetchProfile]);

  const allStates = useMemo(() => State.getStatesOfCountry('IN'), []);
  const stateOptions = useMemo(
    () => allStates.map((s) => s.name),
    [allStates],
  );

  const cityOptions = useMemo(() => {
    if (!selectedState) return [];
    const matched = allStates.find(
      (s) => s.name.toLowerCase() === selectedState.toLowerCase(),
    );
    if (!matched) return [];
    return City.getCitiesOfState('IN', matched.isoCode).map((c) => c.name);
  }, [allStates, selectedState]);

  const handleStateChange = (_: any, newValue: string | null) => {
    const val = newValue || '';
    setSelectedState(val);
    setSelectedCity('');
    if (typeof window !== 'undefined') {
      if (val) {
        sessionStorage.setItem(STATE_KEY, val);
        localStorage.setItem(STATE_KEY, val);
      } else {
        sessionStorage.removeItem(STATE_KEY);
        localStorage.removeItem(STATE_KEY);
      }
      sessionStorage.removeItem(CITY_KEY);
      localStorage.removeItem(CITY_KEY);
    }
  };

  const handleCityChange = (_: any, newValue: string | null) => {
    const val = newValue || '';
    setSelectedCity(val);
    if (typeof window !== 'undefined') {
      if (val) {
        sessionStorage.setItem(CITY_KEY, val);
        localStorage.setItem(CITY_KEY, val);
      } else {
        sessionStorage.removeItem(CITY_KEY);
        localStorage.removeItem(CITY_KEY);
      }
    }
  };

  const handleSearchServices = () => {
    const params = new URLSearchParams();
    params.set('isOffline', 'true');
    if (selectedState) params.set('state', selectedState);
    if (selectedCity) params.set('city', selectedCity);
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
          p: 2.25,
          borderRadius: '20px',
          background:
            'linear-gradient(145deg, #FFF7ED 0%, #FFFDF9 55%, #FDE8D2 100%)',
          border: `1px solid ${COLORS.BORDER_LIGHT}`,
          mb: 2,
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
            mb: 2,
          }}
        >
          Select your city to discover verified Purohits, temple darshans, and authentic samagri.
        </Typography>

        {/* Location Filter Box */}
        <Box
          sx={{
            bgcolor: COLORS.WHITE,
            borderRadius: '16px',
            p: 1.5,
            border: `1px solid ${COLORS.BORDER_LIGHT}`,
          }}
        >
          <Stack spacing={1.25}>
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
                        <LocationOnOutlinedIcon
                          sx={{ color: COLORS.PRIMARY, fontSize: 18, mr: 0.5 }}
                        />
                      ),
                    },
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '10px',
                      fontFamily: FONTS.OUTFIT,
                      fontSize: '13px',
                      bgcolor: '#FFFDF9',
                    },
                  }}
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
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '10px',
                      fontFamily: FONTS.OUTFIT,
                      fontSize: '13px',
                      bgcolor: '#FFFDF9',
                    },
                  }}
                />
              )}
            />

            <Button
              fullWidth
              variant="contained"
              startIcon={<SearchIcon sx={{ fontSize: 18 }} />}
              onClick={handleSearchServices}
              sx={{
                bgcolor: COLORS.PRIMARY,
                color: COLORS.WHITE,
                borderRadius: '10px',
                py: 1,
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: '13.5px',
                textTransform: 'none',
                boxShadow: `0 4px 12px ${COLORS.PRIMARY_SHADOW}`,
                '&:hover': { bgcolor: COLORS.PRIMARY_HOVER },
              }}
            >
              Find Sacred Poojas
            </Button>
          </Stack>
        </Box>
      </Paper>

      {/* Quick Actions Strip */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 1,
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
                p: 1.25,
                borderRadius: '14px',
                bgcolor: COLORS.WHITE,
                border: `1px solid ${COLORS.BORDER_LIGHT}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.75,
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
                  fontSize: '11.5px',
                  color: COLORS.TEXT_DARK,
                  textAlign: 'center',
                  lineHeight: 1.2,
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
