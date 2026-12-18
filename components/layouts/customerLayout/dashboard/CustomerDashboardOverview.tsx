'use client';

import { Box, useMediaQuery } from '@mui/material';

import ServiceDetailsPujaSamagri from '../services/serviceDetails/ServiceDetailsPujaSamagri';
import CustomerDashboardHero from './CustomerDashboardHero';
import DashboardRecentBookings from './DashboardRecentBookings';
import DashboardServicesSection from './DashboardServicesSection';
import MobileCustomerDashboard from './mobile/MobileCustomerDashboard';
import { useCustomerDashboardOverview } from './useCustomerDashboardOverview';

const SAMAGRI_SUBTITLE =
  "Explore essential pooja items, kits, and sacred offerings for your rituals. Add what you need — we'll arrange delivery right to your doorstep.";

export default function CustomerDashboardOverview() {
  const isMobile = useMediaQuery('(max-width:599.95px)');
  const {
    services,
    mobileServiceCards,
    recentBookings,
    loadingServices,
  } = useCustomerDashboardOverview();

  if (isMobile) {
    return (
      <MobileCustomerDashboard
        services={mobileServiceCards}
        recentBookings={recentBookings}
        loadingServices={loadingServices}
      />
    );
  }

  return (
    <Box>
      <CustomerDashboardHero />

      <DashboardServicesSection
        services={services}
        loadingServices={loadingServices}
      />

      <ServiceDetailsPujaSamagri
        maxItems={3}
        title="Essential Pooja Products & Samagri"
        subtitle={SAMAGRI_SUBTITLE}
        showSummaryBar={false}
      />

      {recentBookings.length > 0 && (
        <DashboardRecentBookings recentBookings={recentBookings} />
      )}
    </Box>
  );
}
