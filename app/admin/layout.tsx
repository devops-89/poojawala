'use client';
import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { usePathname, useRouter } from 'next/navigation';
import AdminSidebar from '@/components/layouts/adminLayout/AdminSidebar';
import AdminHeader from '@/components/layouts/adminLayout/AdminHeader';

const hasValidAdminSession = (): boolean => {
  if (typeof window === 'undefined') return false;
  const userStr = sessionStorage.getItem('user');
  if (!userStr) return false;
  try {
    const user = JSON.parse(userStr);
    const role = String(user?.role || '').toUpperCase();
    return role === 'ADMIN' || role === 'SUPER_ADMIN' || role === 'SUPERADMIN';
  } catch {
    return false;
  }
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const valid = hasValidAdminSession();
      if (valid) {
        sessionStorage.setItem('activeRole', 'ADMIN');
        sessionStorage.setItem('role', 'ADMIN');
      }
      setIsAuthorized(valid);

      if (pathname === '/admin') {
        if (valid) {
          router.replace('/admin/dashboard');
        }
      } else if (!valid) {
        router.replace('/admin');
      }
    };

    checkAuth();

    // Prevent browser back/forward cache (bfcache) from showing protected admin pages after logout
    const handlePageShow = () => {
      const valid = hasValidAdminSession();
      setIsAuthorized(valid);
      if (pathname !== '/admin' && !valid) {
        window.location.replace('/admin');
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [pathname, router]);

  // Do not show sidebar on the login page
  if (pathname === '/admin') {
    return <Box sx={{ minHeight: '100vh' }}>{children}</Box>;
  }

  // Block protected admin routes from rendering before client auth verification completes
  if (!isAuthorized) {
    return null;
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F8FAFC' }}>
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <AdminHeader onMenuClick={() => setSidebarOpen(true)} />
        <Box component="main" sx={{ flex: 1, p: { xs: 2, sm: 2.5, md: 3, lg: 4 } }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
