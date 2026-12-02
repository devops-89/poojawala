'use client';

import { Box, Paper, Skeleton, Stack } from '@mui/material';
import React from 'react';

import { COLORS } from '@/utils/enums';
import CustomerProductsFeatures from '../CustomerProductsFeatures';
import ProductsEmptyState from '../ProductsEmptyState';
import { ProductCategory, ProductItem } from '../types';
import MobileProductCard from './MobileProductCard';
import MobileProductsFilterBar from './MobileProductsFilterBar';

interface MobileCustomerProductsProps {
  products: ProductItem[];
  loading: boolean;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  categoriesList: ProductCategory[];
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  selectedItemIdSet: Set<string>;
  pendingProductId: string | null;
  onToggleCart: (item: ProductItem) => void;
  onResetFilters: () => void;
}

const MOBILE_SKELETONS = [1, 2, 3, 4];

const MobileCustomerProducts = ({
  products,
  loading,
  searchTerm,
  onSearchChange,
  categoriesList,
  selectedCategory,
  onCategoryChange,
  selectedItemIdSet,
  pendingProductId,
  onToggleCart,
  onResetFilters,
}: MobileCustomerProductsProps) => {
  return (
    <Box sx={{ pb: 4 }}>
      <MobileProductsFilterBar
        searchTerm={searchTerm}
        onSearchChange={onSearchChange}
        categoriesList={categoriesList}
        selectedCategory={selectedCategory}
        onCategoryChange={onCategoryChange}
        productCount={products.length}
        loading={loading}
      />

      {loading ? (
        <Stack spacing={1.5}>
          {MOBILE_SKELETONS.map((n) => (
            <Paper
              key={n}
              elevation={0}
              sx={{
                p: 1.5,
                borderRadius: '16px',
                border: `1px solid ${COLORS.BORDER_LIGHT}`,
                bgcolor: COLORS.WHITE,
              }}
            >
              <Box sx={{ display: 'flex', gap: 1.5 }}>
                <Skeleton
                  variant="rounded"
                  width={92}
                  height={92}
                  sx={{ borderRadius: '12px', flexShrink: 0 }}
                />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width="35%" height={14} />
                  <Skeleton variant="text" width="80%" height={22} />
                  <Skeleton variant="text" width="95%" height={16} />
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mt: 1,
                    }}
                  >
                    <Skeleton variant="text" width="32%" height={22} />
                    <Skeleton
                      variant="rounded"
                      width={76}
                      height={30}
                      sx={{ borderRadius: '10px' }}
                    />
                  </Box>
                </Box>
              </Box>
            </Paper>
          ))}
        </Stack>
      ) : products.length === 0 ? (
        <ProductsEmptyState
          searchTerm={searchTerm}
          selectedCategory={selectedCategory}
          onReset={onResetFilters}
        />
      ) : (
        <Stack spacing={1.5}>
          {products.map((item) => (
            <MobileProductCard
              key={item.id}
              item={item}
              isAdded={selectedItemIdSet.has(item.id)}
              isPending={pendingProductId === item.id}
              onToggleCart={onToggleCart}
            />
          ))}
        </Stack>
      )}

      <CustomerProductsFeatures />
    </Box>
  );
};

export default React.memo(MobileCustomerProducts);
