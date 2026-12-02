'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { getCustomerBookingsAPI } from '@/api/bookingControllers';
import { getAllServicesAPI } from '@/api/serviceControllers';
import { formatServicePriceRange } from '@/utils/helpers';
import { ServiceCardProps } from '@/utils/types';

const DEFAULT_SERVICE_IMAGE = '/images/home/poojaPackages/satyanarayan.webp';
const DASHBOARD_SERVICES_LIMIT = 3;
const DASHBOARD_BOOKINGS_LIMIT = 2;

const extractServicesList = (res: any): any[] => {
  const payload = res?.data || res;
  if (Array.isArray(payload?.services)) return payload.services;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;
  return [];
};

const extractBookingsList = (res: any): any[] => {
  const bookings = res?.data?.bookings ?? res?.bookings;
  return Array.isArray(bookings) ? bookings : [];
};

export const mapServiceToMobileCard = (item: any): ServiceCardProps => ({
  id: String(item.id ?? item._id ?? ''),
  slug: item.slug,
  title: item.name || item.title || 'Sacred Pooja',
  image:
    item.iconDownloadurl ||
    item.iconUrl ||
    item.bannerDownloadurl ||
    item.bannerUrl ||
    item.imageUrl ||
    item.image ||
    item.bannerImage ||
    DEFAULT_SERVICE_IMAGE,
  description: item.description || item.shortDescription || '',
  price: formatServicePriceRange(item),
  duration: item.durationMinutes ? `${item.durationMinutes} mins` : undefined,
  category: item.category?.name || item.categoryName,
  isOnline: Boolean(item.isOnline ?? true),
  isOffline: Boolean(item.isOffline ?? true),
});

export function useCustomerDashboardOverview() {
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loadingServices, setLoadingServices] = useState<boolean>(true);
  const [loadingBookings, setLoadingBookings] = useState<boolean>(true);

  const fetchDashboardData = useCallback(
    async (isActive: () => boolean = () => true) => {
    setLoadingServices(true);
    setLoadingBookings(true);

    const [servicesResult, bookingsResult] = await Promise.allSettled([
      getAllServicesAPI(1, DASHBOARD_SERVICES_LIMIT, '', true),
      getCustomerBookingsAPI(),
    ]);

    if (!isActive()) return;

    if (servicesResult.status === 'fulfilled') {
      const list = extractServicesList(servicesResult.value);
      setServices(list.slice(0, DASHBOARD_SERVICES_LIMIT));
    } else {
      console.error(
        'Failed to fetch services for dashboard:',
        servicesResult.reason,
      );
      setServices([]);
    }
    setLoadingServices(false);

    if (bookingsResult.status === 'fulfilled') {
      const bookings = extractBookingsList(bookingsResult.value);
      setRecentBookings(bookings.slice(0, DASHBOARD_BOOKINGS_LIMIT));
    } else {
      console.error(
        'Failed to fetch bookings for dashboard:',
        bookingsResult.reason,
      );
      setRecentBookings([]);
    }
    setLoadingBookings(false);
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchDashboardData(() => isMounted);
    return () => {
      isMounted = false;
    };
  }, [fetchDashboardData]);

  const mobileServiceCards = useMemo(
    () => services.map(mapServiceToMobileCard),
    [services],
  );

  return {
    services,
    mobileServiceCards,
    recentBookings,
    loadingServices,
    loadingBookings,
  };
}
