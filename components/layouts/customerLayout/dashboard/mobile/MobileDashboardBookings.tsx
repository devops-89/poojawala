'use client';

import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import React from 'react';

import MobileSectionHeader from '@/components/layouts/home-layout/mobile/MobileSectionHeader';
import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';

interface MobileDashboardBookingsProps {
  recentBookings: any[];
}

const getStatusColors = (status?: string) => {
  const s = (status || '').toUpperCase();
  if (s === 'COMPLETED') {
    return { bg: '#ECFDF5', color: '#059669' };
  }
  if (s === 'CONFIRMED' || s === 'ACCEPTED' || s === 'IN_PROGRESS') {
    return { bg: '#EFF6FF', color: '#2563EB' };
  }
  if (s === 'CANCELLED' || s === 'REJECTED') {
    return { bg: '#FEF2F2', color: '#DC2626' };
  }
  return { bg: '#FFF7ED', color: '#EA580C' };
};

const MobileDashboardBookings = ({
  recentBookings,
}: MobileDashboardBookingsProps) => {
  const router = useRouter();

  if (!recentBookings || recentBookings.length === 0) {
    return null;
  }

  return (
    <Box component="section" sx={{ mb: 2 }}>
      <MobileSectionHeader
        eyebrow="YOUR JOURNEY"
        title="Recent Bookings"
        actionLabel="View All"
        onAction={() => router.push('/customer/bookings')}
      />

      <Stack spacing={1.5}>
        {recentBookings.map((row) => {
          const statusStyle = getStatusColors(row.status);
          const statusLabel = row.status
            ? row.status.charAt(0).toUpperCase() +
              row.status.slice(1).toLowerCase()
            : 'Pending';
          const amount = row.finalAmount ?? row.servicePrice ?? row.finalamount;
          const serviceTitle =
            row.service?.name ||
            row.serviceName ||
            row.service?.title ||
            row.poojaName ||
            row.title ||
            'Pooja Service';
          const scheduledText = row.scheduledAt
            ? new Date(row.scheduledAt).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })
            : 'Schedule TBD';

          return (
            <Paper
              key={row.id}
              elevation={0}
              onClick={() => router.push(`/customer/bookings/${row.id}`)}
              sx={{
                p: 1.75,
                borderRadius: '16px',
                bgcolor: COLORS.WHITE,
                border: `1px solid ${COLORS.BORDER_LIGHT}`,
                cursor: 'pointer',
                transition: 'transform 0.15s ease',
                '&:active': { transform: 'scale(0.99)' },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 1,
                  mb: 1,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: '11px',
                      fontWeight: 700,
                      color: COLORS.TEXT_MUTED,
                      mb: 0.25,
                    }}
                  >
                    Booking ID: B-{row.id}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: '15px',
                      color: COLORS.TEXT_DARK,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {serviceTitle}
                  </Typography>
                </Box>

                <Chip
                  label={statusLabel}
                  size="small"
                  sx={{
                    height: 24,
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 700,
                    fontSize: '11px',
                    bgcolor: statusStyle.bg,
                    color: statusStyle.color,
                    borderRadius: '8px',
                    flexShrink: 0,
                  }}
                />
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  pt: 1,
                  borderTop: `1px solid ${COLORS.CREAM_LIGHT}`,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <CalendarTodayOutlinedIcon
                    sx={{ fontSize: 14, color: COLORS.TEXT_MUTED }}
                  />
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: '12px',
                      color: COLORS.TEXT_SECONDARY,
                    }}
                  >
                    {scheduledText}
                  </Typography>
                  {amount !== undefined && amount !== null && (
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontSize: '13px',
                        fontWeight: 700,
                        color: COLORS.PRIMARY,
                        ml: 0.75,
                      }}
                    >
                      ₹{Number(amount).toLocaleString('en-IN')}
                    </Typography>
                  )}
                </Box>

                <Button
                  size="small"
                  endIcon={<ChevronRightIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 700,
                    fontSize: '12px',
                    color: COLORS.PRIMARY,
                    textTransform: 'none',
                    p: 0,
                    minWidth: 'auto',
                    '&:hover': { bgcolor: 'transparent' },
                  }}
                >
                  Details
                </Button>
              </Box>
            </Paper>
          );
        })}
      </Stack>
    </Box>
  );
};

export default React.memo(MobileDashboardBookings);
