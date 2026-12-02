'use client';

import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import React from 'react';

import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';

interface MobileProductsFilterBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  productCount: number;
  loading: boolean;
}

const MobileProductsFilterBar = ({
  searchTerm,
  onSearchChange,
  productCount,
  loading,
}: MobileProductsFilterBarProps) => {
  return (
    <Box id="mobile-products-list" sx={{ mb: 2 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          mb: 1.25,
        }}
      >
        <Typography
          component="h2"
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            fontSize: '18px',
            color: COLORS.TEXT_DARK,
          }}
        >
          Sacred Pooja Items
        </Typography>

        {!loading && (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: '12px',
              fontWeight: 600,
              color: COLORS.TEXT_MUTED,
            }}
          >
            {productCount} {productCount === 1 ? 'item' : 'items'}
          </Typography>
        )}
      </Box>

      {/* Search Input */}
      <TextField
        fullWidth
        size="small"
        placeholder="Search dhoop, kalash, samagri..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: COLORS.PRIMARY, fontSize: 19 }} />
              </InputAdornment>
            ),
            endAdornment: searchTerm ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  aria-label="Clear search"
                  onClick={() => onSearchChange('')}
                >
                  <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </InputAdornment>
            ) : null,
            sx: {
              fontFamily: FONTS.OUTFIT,
              fontSize: '13.5px',
              borderRadius: '12px',
              bgcolor: COLORS.WHITE,
              '& fieldset': { borderColor: COLORS.BORDER_LIGHT },
              '&.Mui-focused fieldset': {
                borderColor: `${COLORS.PRIMARY} !important`,
              },
            },
          },
        }}
        sx={{ mb: 0 }}
      />
    </Box>
  );
};

export default React.memo(MobileProductsFilterBar);
