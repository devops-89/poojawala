import { Metadata } from 'next';
import { Suspense } from 'react';
import { Box, CircularProgress } from '@mui/material';
import AdminCategoryDetailsContent from '@/components/layouts/adminLayout/services/categories/AdminCategoryDetailsContent';

export const metadata: Metadata = {
  title: 'Category Details | 1Pooja Admin',
  description: 'View and manage service category details on 1Pooja.',
};

export default function CategoryDetailsPage() {
  return (
    <Suspense
      fallback={
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '60vh',
          }}
        >
          <CircularProgress sx={{ color: '#FF6200' }} />
        </Box>
      }
    >
      <AdminCategoryDetailsContent />
    </Suspense>
  );
}
