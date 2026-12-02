'use client';

import SelfImprovementIcon from '@mui/icons-material/SelfImprovement';
import { Box, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import React from 'react';

import MobileSectionHeader from '@/components/layouts/home-layout/mobile/MobileSectionHeader';
import MobileServiceCard from '@/components/layouts/servicesLayout/mobile/MobileServiceCard';
import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import { ServiceCardProps } from '@/utils/types';

interface MobileDashboardServicesProps {
  services: ServiceCardProps[];
  loading: boolean;
}

const MobileDashboardServices = ({
  services,
  loading,
}: MobileDashboardServicesProps) => {
  const router = useRouter();

  return (
    <Box component="section" sx={{ mb: 3.5 }}>
      <MobileSectionHeader
        eyebrow="CURATED FOR YOU"
        title="Sacred Pooja Services"
        actionLabel="View All"
        onAction={() => router.push('/customer/services?isOffline=true')}
      />

      {loading ? (
        <Stack spacing={1.5}>
          {[1, 2, 3].map((item) => (
            <Paper
              key={item}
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
                  <Skeleton variant="text" width="75%" height={22} />
                  <Skeleton variant="text" width="95%" height={16} />
                  <Skeleton variant="text" width="55%" height={20} sx={{ mt: 0.75 }} />
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 1, mt: 1.25 }}>
                <Skeleton variant="rounded" height={34} sx={{ flex: 1, borderRadius: '8px' }} />
                <Skeleton variant="rounded" height={34} sx={{ flex: 1, borderRadius: '8px' }} />
              </Box>
            </Paper>
          ))}
        </Stack>
      ) : services.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 3,
            textAlign: 'center',
            borderRadius: '16px',
            bgcolor: COLORS.CREAM_LIGHT,
            border: `1px dashed ${COLORS.BORDER_LIGHT}`,
          }}
        >
          <SelfImprovementIcon
            sx={{ color: COLORS.PRIMARY, fontSize: 30, mb: 0.75 }}
          />
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: '15px',
              color: COLORS.TEXT_DARK,
              mb: 0.5,
            }}
          >
            No Pooja Services Available
          </Typography>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: '12.5px',
              color: COLORS.TEXT_MUTED,
            }}
          >
            Please check back soon or explore other sacred rituals.
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={1.75}>
          {services.map((service) => (
            <MobileServiceCard key={service.id} {...service} />
          ))}
        </Stack>
      )}
    </Box>
  );
};

export default React.memo(MobileDashboardServices);
