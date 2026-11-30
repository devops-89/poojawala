import { Metadata } from 'next';
import { Suspense } from 'react';
import { Box, CircularProgress } from '@mui/material';
import AdminServiceCategoriesContent from '@/components/layouts/adminLayout/services/AdminServiceCategoriesContent';

export const metadata: Metadata = {
  title: 'Categories | 1Pooja Admin',
  description: 'Manage service and product categories.',
};

export default function AdminServiceCategoriesPage() {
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
      <AdminServiceCategoriesContent />
    </Suspense>
  );
}
