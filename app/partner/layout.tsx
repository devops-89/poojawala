'use client';
import { Box, Drawer, CircularProgress } from '@mui/material';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import PortalSidebar from '@/components/layouts/portalLayout/PortalSidebar';
import PortalHeader from '@/components/layouts/portalLayout/PortalHeader';
import SocketProvider from '@/components/providers/SocketProvider';
import RaiseTicketModal from '@/components/widgets/RaiseTicketModal';
import { useUserStore } from '@/stores/userStore';
import { USER_ROLE } from '@/utils/enums';

const drawerWidth = 260;

const parsePartnerSessionUser = (): { isAuthorized: boolean; role: string | null } => {
  if (typeof window === 'undefined') return { isAuthorized: false, role: null };
  const userStr = sessionStorage.getItem('user');
  if (!userStr) return { isAuthorized: false, role: null };
  try {
    const userObj = JSON.parse(userStr);
    const role = String(userObj?.role || '').toUpperCase();
    if (role === 'PUROHIT' || role === 'ASTROLOGER') {
      return { isAuthorized: true, role };
    }
    return { isAuthorized: false, role: null };
  } catch {
    return { isAuthorized: false, role: null };
  }
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [storedRole, setStoredRole] = useState<string | null>(null);
  const [isAuthorizedSession, setIsAuthorizedSession] = useState(false);
  const { profile, fetchProfile } = useUserStore();

  const normalizedPath = (pathname || '').replace(/\/$/, '') || '/';
  const isPublicRegister = normalizedPath === '/partner' || normalizedPath === '/partner/register';
  const isAstrologyRoute = normalizedPath.startsWith('/partner/astrologybookings');
  const isPurohitRoute =
    normalizedPath === '/partner/dashboard' ||
    normalizedPath.startsWith('/partner/dashboard/') ||
    normalizedPath === '/partner/bookings' ||
    normalizedPath.startsWith('/partner/bookings/') ||
    normalizedPath === '/partner/earnings' ||
    normalizedPath.startsWith('/partner/earnings/') ||
    normalizedPath === '/partner/my-services' ||
    normalizedPath.startsWith('/partner/my-services/') ||
    normalizedPath === '/partner/services' ||
    normalizedPath.startsWith('/partner/services/');

  useEffect(() => {
    setMounted(true);
    try {
      const u = JSON.parse(sessionStorage.getItem('user') || '{}');
      if (u?.role) {
        setStoredRole(u.role);
      } else {
        const r = sessionStorage.getItem('role') || sessionStorage.getItem('activeRole');
        if (r) setStoredRole(r);
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (!isPublicRegister) {
      fetchProfile();
    }
  }, [fetchProfile, isPublicRegister]);

  // Determine active role safely without SSR hydration mismatch
  const effectiveRole =
    profile?.role ||
    profile?.user?.role ||
    storedRole;

  const isAstrologer =
    !isPurohitRoute &&
    (isAstrologyRoute ||
      effectiveRole === USER_ROLE.ASTROLOGER ||
      effectiveRole === 'ASTROLOGER');

  const allowedAstrologerPaths = [
    '/partner/astrologybookings',
    '/partner/profile',
    '/partner/profile/edit',
    '/partner/support',
  ];

  const isAstrologerRestricted =
    isAstrologer &&
    !allowedAstrologerPaths.some(
      (p) => normalizedPath === p || normalizedPath.startsWith(p + '/')
    );

  useEffect(() => {
    const checkAuth = () => {
      const { isAuthorized, role } = parsePartnerSessionUser();
      if (isAuthorized && role) {
        const currentRole = role === 'ASTROLOGER' ? 'ASTROLOGER' : 'PUROHIT';
        sessionStorage.setItem('activeRole', currentRole);
        sessionStorage.setItem('role', currentRole);
      }
      setIsAuthorizedSession(isAuthorized);

      if (isPublicRegister) {
        if (isAuthorized) {
          if (role === 'ASTROLOGER') {
            router.replace('/partner/astrologybookings');
          } else {
            router.replace('/partner/dashboard');
          }
        }
      } else {
        if (!isAuthorized) {
          router.replace('/sign-in');
        } else if (role === 'ASTROLOGER') {
          const isAllowed = allowedAstrologerPaths.some(
            (p) => normalizedPath === p || normalizedPath.startsWith(p + '/')
          );
          if (!isAllowed) {
            router.replace('/partner/astrologybookings');
          }
        }
      }
    };

    checkAuth();

    // Prevent browser back/forward cache (bfcache) from showing protected partner pages after logout
    const handlePageShow = () => {
      const { isAuthorized } = parsePartnerSessionUser();
      setIsAuthorizedSession(isAuthorized);
      if (!isPublicRegister && !isAuthorized) {
        window.location.replace('/sign-in');
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [normalizedPath, router, isAstrologer, isPublicRegister]);

  // Do not show sidebar on the login or registration page
  if (isPublicRegister) {
    return <Box sx={{ bgcolor: '#FFFDF9', minHeight: '100vh' }}>{children}</Box>;
  }

  // Block protected partner routes from rendering before client auth verification completes
  if (!isAuthorizedSession) {
    return null;
  }

  // If an astrologer is on a restricted Purohit page, show loader while redirecting
  if (isAstrologerRestricted) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', bgcolor: '#F9FAFB' }}>
        <CircularProgress sx={{ color: '#FF6200' }} />
      </Box>
    );
  }

  return (
    <SocketProvider>
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F9FAFB' }}>
        <PortalHeader
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          isAstrologer={isAstrologer}
        />

        {/* Sidebar ONLY for Purohit - Never rendered for Astrologer */}
        {!isAstrologer && (
          <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
            <Drawer
              variant="temporary"
              open={mobileOpen}
              onClose={() => setMobileOpen(false)}
              ModalProps={{ keepMounted: true }}
              sx={{
                display: { xs: 'block', md: 'none' },
                '& .MuiDrawer-paper': {
                  boxSizing: 'border-box',
                  width: { xs: 290, sm: 320 },
                  borderRight: 'none',
                  boxShadow: '8px 0 32px rgba(0,0,0,0.15)',
                },
              }}
            >
              <PortalSidebar setMobileOpen={setMobileOpen} />
            </Drawer>
            <Drawer
              variant="permanent"
              sx={{
                display: { xs: 'none', md: 'block' },
                '& .MuiDrawer-paper': {
                  boxSizing: 'border-box',
                  width: drawerWidth,
                  borderRight: 'none',
                },
              }}
              open
            >
              <PortalSidebar setMobileOpen={setMobileOpen} />
            </Drawer>
          </Box>
        )}

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 1.5, sm: 2.5, md: 4 },
            mt: isAstrologer ? { xs: '66px', md: '80px' } : { xs: '68px', md: '88px' },
            width: isAstrologer ? '100%' : { xs: '100%', md: `calc(100% - ${drawerWidth}px)` },
            maxWidth: '100vw',
            overflowX: 'hidden',
          }}
        >
          {children}
        </Box>
        <RaiseTicketModal />
      </Box>
    </SocketProvider>
  );
}
