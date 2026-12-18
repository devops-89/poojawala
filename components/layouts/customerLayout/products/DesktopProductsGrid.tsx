'use client';

import { Box, Grid, Paper, Skeleton } from '@mui/material';
import React from 'react';

import DesktopProductCard from './DesktopProductCard';
import ProductsEmptyState from './ProductsEmptyState';
import { ProductItem } from './types';

interface DesktopProductsGridProps {
  products: ProductItem[];
  loading: boolean;
  searchTerm: string;
  selectedCategory: string;
  selectedItemIdSet: Set<string>;
  pendingProductId: string | null;
  onToggleCart: (item: ProductItem) => void;
  onResetFilters: () => void;
}

const SKELETON_COUNT = [1, 2, 3, 4, 5, 6];

const DesktopProductsGrid = ({
  products,
  loading,
  searchTerm,
  selectedCategory,
  selectedItemIdSet,
  pendingProductId,
  onToggleCart,
  onResetFilters,
}: DesktopProductsGridProps) => {
  if (loading) {
    return (
      <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
        {SKELETON_COUNT.map((n) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={n}>
            <Paper
              elevation={0}
              sx={{
                bgcolor: '#FFFFFF',
                border: '1.5px solid #EFE6D5',
                borderRadius: '20px',
                overflow: 'hidden',
              }}
            >
              <Skeleton variant="rectangular" height={220} animation="wave" />
              <Box sx={{ p: 2.5 }}>
                <Skeleton variant="text" height={26} width="70%" animation="wave" />
                <Skeleton variant="text" height={18} width="95%" animation="wave" />
                <Skeleton variant="text" height={18} width="60%" animation="wave" />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                  <Skeleton variant="text" height={28} width="35%" animation="wave" />
                  <Skeleton
                    variant="rectangular"
                    height={34}
                    width={80}
                    sx={{ borderRadius: '20px' }}
                  />
                </Box>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    );
  }

  if (products.length === 0) {
    return (
      <ProductsEmptyState
        searchTerm={searchTerm}
        selectedCategory={selectedCategory}
        onReset={onResetFilters}
      />
    );
  }

  return (
    <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
      {products.map((item) => (
        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={item.id}>
          <DesktopProductCard
            item={item}
            isAdded={selectedItemIdSet.has(item.id)}
            isPending={pendingProductId === item.id}
            onToggleCart={onToggleCart}
          />
        </Grid>
      ))}
    </Grid>
  );
};

export default React.memo(DesktopProductsGrid);
