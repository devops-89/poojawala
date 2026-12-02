'use client';

import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  Chip,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import React from 'react';

import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import { ProductCategory } from '../types';

interface MobileProductsFilterBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  categoriesList: ProductCategory[];
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  productCount: number;
  loading: boolean;
}

const MobileProductsFilterBar = ({
  searchTerm,
  onSearchChange,
  categoriesList,
  selectedCategory,
  onCategoryChange,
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
        sx={{ mb: categoriesList.length > 0 ? 1.25 : 0 }}
      />

      {/* Horizontal Category Filter Strip */}
      {categoriesList.length > 0 && (
        <Box
          sx={{
            display: 'flex',
            gap: 0.75,
            overflowX: 'auto',
            pb: 0.5,
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          {[
            { id: 'ALL', name: 'All Categories' },
            ...categoriesList.map((cat) => ({
              id: String(cat.id),
              name: cat.name,
            })),
          ].map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <Chip
                key={cat.id}
                label={cat.name}
                clickable
                size="small"
                onClick={() => onCategoryChange(cat.id)}
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: '12px',
                  fontWeight: active ? 700 : 600,
                  borderRadius: '20px',
                  px: 0.5,
                  height: 30,
                  flexShrink: 0,
                  bgcolor: active ? COLORS.PRIMARY : COLORS.WHITE,
                  color: active ? COLORS.WHITE : COLORS.TEXT_DARK,
                  border: `1px solid ${active ? COLORS.PRIMARY : COLORS.BORDER_LIGHT}`,
                  '&:hover': {
                    bgcolor: active ? COLORS.PRIMARY_HOVER : '#FFF5EC',
                  },
                }}
              />
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default React.memo(MobileProductsFilterBar);
