'use client';

import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { Box, Button, Paper, Typography } from '@mui/material';
import React from 'react';

import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';

interface ProductsEmptyStateProps {
  searchTerm: string;
  selectedCategory: string;
  onReset: () => void;
}

const ProductsEmptyState = ({
  searchTerm,
  selectedCategory,
  onReset,
}: ProductsEmptyStateProps) => {
  const hasFilters = Boolean(searchTerm || selectedCategory !== 'ALL');

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 3.5, sm: 6 },
        textAlign: 'center',
        bgcolor: '#FAF7F4',
        border: '1.5px dashed #FFD4BC',
        borderRadius: '20px',
        my: { xs: 2, sm: 3 },
        maxWidth: 540,
        mx: 'auto',
      }}
    >
      <Box
        sx={{
          width: { xs: 52, sm: 60 },
          height: { xs: 52, sm: 60 },
          borderRadius: '50%',
          bgcolor: '#FFF0E6',
          border: '1px solid #FFD4BC',
          color: COLORS.PRIMARY,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 1.75,
        }}
      >
        <Inventory2OutlinedIcon sx={{ fontSize: { xs: 26, sm: 30 } }} />
      </Box>

      <Typography
        variant="h6"
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 800,
          color: '#2C1810',
          fontSize: { xs: '1.05rem', sm: '1.25rem' },
          mb: 0.75,
        }}
      >
        No Products Available
      </Typography>

      <Typography
        sx={{
          fontFamily: FONTS.OUTFIT,
          color: '#7C6A60',
          fontSize: { xs: '13px', sm: '13.5px' },
          lineHeight: 1.6,
          maxWidth: 440,
          mx: 'auto',
          mb: hasFilters ? 2.25 : 0,
        }}
      >
        {searchTerm
          ? `No products matched "${searchTerm}". Try resetting your search or category.`
          : 'Currently there are no pooja products matching this category. Please check back later!'}
      </Typography>

      {hasFilters && (
        <Button
          variant="contained"
          onClick={onReset}
          sx={{
            bgcolor: COLORS.PRIMARY,
            color: '#FFFFFF',
            fontFamily: FONTS.OUTFIT,
            borderRadius: '20px',
            textTransform: 'none',
            fontWeight: 700,
            fontSize: '13.5px',
            px: 3,
            py: 0.9,
            boxShadow: '0 4px 14px rgba(255, 98, 0, 0.25)',
            '&:hover': {
              bgcolor: COLORS.PRIMARY_DARK,
            },
          }}
        >
          Reset Filters
        </Button>
      )}
    </Paper>
  );
};

export default React.memo(ProductsEmptyState);
