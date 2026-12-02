'use client';

import { Box, useMediaQuery } from '@mui/material';

import CustomerProductsFeatures from './CustomerProductsFeatures';
import CustomerProductsHero from './CustomerProductsHero';
import DesktopProductsGrid from './DesktopProductsGrid';
import MobileCustomerProducts from './mobile/MobileCustomerProducts';
import ProductFilterHeader from './ProductFilterHeader';
import { useCustomerProducts } from './useCustomerProducts';

export default function CustomerProductsContent() {
  const isMobile = useMediaQuery('(max-width:599.95px)');
  const {
    products,
    loading,
    searchTerm,
    setSearchTerm,
    categoriesList,
    selectedCategory,
    setSelectedCategory,
    selectedItemIdSet,
    pendingProductId,
    toggleItem,
    resetFilters,
  } = useCustomerProducts();

  if (isMobile) {
    return (
      <MobileCustomerProducts
        products={products}
        loading={loading}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        categoriesList={categoriesList}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedItemIdSet={selectedItemIdSet}
        pendingProductId={pendingProductId}
        onToggleCart={toggleItem}
        onResetFilters={resetFilters}
      />
    );
  }

  return (
    <Box sx={{ pb: { xs: 5, md: 8 } }}>
      {/* Hero Section */}
      <CustomerProductsHero />

      <ProductFilterHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        categoriesList={categoriesList}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />

      <DesktopProductsGrid
        products={products}
        loading={loading}
        searchTerm={searchTerm}
        selectedCategory={selectedCategory}
        selectedItemIdSet={selectedItemIdSet}
        pendingProductId={pendingProductId}
        onToggleCart={toggleItem}
        onResetFilters={resetFilters}
      />

      <CustomerProductsFeatures />
    </Box>
  );
}
