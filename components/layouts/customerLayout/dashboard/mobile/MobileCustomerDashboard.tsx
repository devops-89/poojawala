'use client';

import { Box } from '@mui/material';
import React from 'react';

import { ServiceCardProps } from '@/utils/types';
import MobileDashboardBookings from './MobileDashboardBookings';
import MobileDashboardHero from './MobileDashboardHero';
import MobileDashboardSamagri from './MobileDashboardSamagri';
import MobileDashboardServices from './MobileDashboardServices';

interface MobileCustomerDashboardProps {
  services: ServiceCardProps[];
  recentBookings: any[];
  loadingServices: boolean;
}

const MobileCustomerDashboard = ({
  services,
  recentBookings,
  loadingServices,
}: MobileCustomerDashboardProps) => {
  return (
    <Box sx={{ pb: 3 }}>
      <MobileDashboardHero />
      <MobileDashboardServices services={services} loading={loadingServices} />
      <MobileDashboardSamagri maxItems={3} />
      <MobileDashboardBookings recentBookings={recentBookings} />
    </Box>
  );
};

export default React.memo(MobileCustomerDashboard);
