'use client';
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Chip, Paper, Skeleton, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useRouter } from 'next/navigation';
import { getAdminPayoutsAPI, getAdminFinanceStatsAPI } from '@/api/paymentControllers';
import AdminDataTable, { Column } from '@/components/layouts/adminLayout/common/AdminDataTable';
import AdminPageHeader from '@/components/layouts/adminLayout/common/AdminPageHeader';
import { sanitizeAdminSearchTerm } from '@/utils/helpers';
import {
  getTablePaginationState,
  syncTablePagination,
} from "@/utils/paginationHelper";

const formatInrAmount = (val: any): string => {
  const num = Number(val ?? 0);
  return isNaN(num) ? `₹${val ?? 0}` : `₹${num.toLocaleString('en-IN')}`;
};

const getDisplayBookingId = (txn: any): string =>
  txn.bookingId ? `B-${txn.bookingId}` : txn.paymentId ? `B-${txn.paymentId}` : '-';

const getPayoutDateText = (txn: any): string =>
  txn.partnerPayoutDate
    ? new Date(txn.partnerPayoutDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '-';

const renderPayoutTypeChip = (bookingType?: string) => {
  const isAstro = String(bookingType || '').toUpperCase() === 'ASTROLOGY';
  return (
    <Chip
      label={bookingType || '-'}
      size="small"
      sx={{
        fontWeight: 700,
        fontSize: '10.5px',
        height: 20,
        borderRadius: '6px',
        fontFamily: FONTS.OUTFIT,
        backgroundColor: isAstro ? '#F3E8FF' : '#E0F2FE',
        color: isAstro ? '#7E22CE' : '#0369A1',
        '& .MuiChip-label': { px: 1 },
      }}
    />
  );
};

const renderPayoutStatusChip = (statusRaw?: string) => {
  const st = String(statusRaw || '-').toUpperCase();
  const isPaid = st === 'PAID' || st === 'SUCCESS' || st === 'SETTLED';
  const isPending = st === 'PENDING';
  const palette = isPaid
    ? { backgroundColor: '#DCFCE7', color: '#15803D' }
    : isPending
      ? { backgroundColor: '#FEF3C7', color: '#B45309' }
      : { backgroundColor: '#F1F5F9', color: '#475569' };

  return (
    <Chip
      label={statusRaw || '-'}
      size="small"
      sx={{
        ...palette,
        fontWeight: 700,
        fontSize: '10.5px',
        height: 20,
        borderRadius: '6px',
        fontFamily: FONTS.OUTFIT,
        '& .MuiChip-label': { px: 1 },
      }}
    />
  );
};

export default function AdminFinancialsContent() {
  const router = useRouter();
  const initialPagination = getTablePaginationState("admin_financials_state", {
    defaultLimit: 10,
  });

  const [page, setPage] = useState(initialPagination.page);
  const [rowsPerPage, setRowsPerPage] = useState(initialPagination.rowsPerPage);
  const [searchTerm, setSearchTerm] = useState("");

  const [payouts, setPayouts] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState<any>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    syncTablePagination(
      "admin_financials_state",
      { page, rowsPerPage },
      { defaultLimit: 10 }
    );
  }, [page, rowsPerPage]);

  const fetchPayouts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminPayoutsAPI(page + 1, rowsPerPage);
      if (res.success && res.data?.data) {
        setPayouts(res.data.data);
        setTotalCount(res.data.meta?.total || 0);
      }
    } catch (error) {
      console.error('Error fetching admin payouts:', error);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage]);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await getAdminFinanceStatsAPI();
      const rawStats = res?.data?.data || res?.data;
      if (rawStats) {
        setStats(rawStats);
      }
    } catch (error) {
      console.error('Error fetching admin finance stats:', error);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayouts();
  }, [fetchPayouts]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleRefresh = () => {
    fetchPayouts();
    fetchStats();
  };

  const filteredPayouts = useMemo(() => {
    const q = sanitizeAdminSearchTerm(searchTerm).toLowerCase();
    if (!q) return payouts;
    return payouts.filter((txn) => {
      const idText = getDisplayBookingId(txn).toLowerCase();
      const partner = String(txn.partnerName || '').toLowerCase();
      const type = String(txn.bookingType || '').toLowerCase();
      const status = String(txn.partnerPayoutStatus || '').toLowerCase();
      return (
        idText.includes(q) ||
        String(txn.bookingId ?? '').includes(q) ||
        partner.includes(q) ||
        type.includes(q) ||
        status.includes(q)
      );
    });
  }, [payouts, searchTerm]);

  const columns: Column[] = useMemo(
    () => [
      {
        id: 'bookingId',
        label: 'BOOKING ID',
        width: '13%',
        minWidth: 105,
        render: (txn: any) => (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: '13.5px',
              fontWeight: 700,
              color: COLORS.PRIMARY,
              whiteSpace: 'nowrap',
            }}
          >
            {getDisplayBookingId(txn)}
          </Typography>
        ),
      },
      {
        id: 'bookingType',
        label: 'TYPE',
        width: '13%',
        minWidth: 110,
        render: (txn: any) => renderPayoutTypeChip(txn.bookingType),
      },
      {
        id: 'partnerName',
        label: 'PARTNER',
        width: '22%',
        minWidth: 160,
        render: (txn: any) => (
          <Typography
            noWrap
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: '13.5px',
              fontWeight: 600,
              color: '#1E293B',
            }}
          >
            {txn.partnerName || '-'}
          </Typography>
        ),
      },
      {
        id: 'payoutDate',
        label: 'PAYOUT DATE',
        width: '15%',
        minWidth: 125,
        render: (txn: any) => (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: '13px',
              color: '#64748B',
              whiteSpace: 'nowrap',
            }}
          >
            {getPayoutDateText(txn)}
          </Typography>
        ),
      },
      {
        id: 'finalAmount',
        label: 'GROSS AMOUNT',
        width: '13%',
        minWidth: 115,
        render: (txn: any) => (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: '13.5px',
              fontWeight: 700,
              color: '#0F172A',
              whiteSpace: 'nowrap',
            }}
          >
            {formatInrAmount(txn.finalAmount)}
          </Typography>
        ),
      },
      {
        id: 'payoutAmount',
        label: 'NET PAYOUT',
        width: '12%',
        minWidth: 110,
        render: (txn: any) => (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: '13.5px',
              fontWeight: 800,
              color: '#15803D',
              whiteSpace: 'nowrap',
            }}
          >
            {formatInrAmount(txn.payoutAmount)}
          </Typography>
        ),
      },
      {
        id: 'status',
        label: 'STATUS',
        width: '12%',
        minWidth: 100,
        render: (txn: any) => renderPayoutStatusChip(txn.partnerPayoutStatus),
      },
    ],
    [],
  );

  const renderMobilePayoutCard = (txn: any, index: number) => {
    const detailHref = txn.bookingId ? `/admin/bookings/${txn.bookingId}` : undefined;
    return (
      <Paper
        key={txn.paymentId || txn.bookingId || `payout-${index}`}
        elevation={0}
        onClick={detailHref ? () => router.push(detailHref) : undefined}
        sx={{
          p: 1.8,
          borderRadius: '14px',
          border: '1px solid #EFEAE3',
          bgcolor: '#FFFFFF',
          boxShadow: '0 1px 4px rgba(44, 24, 16, 0.04)',
          cursor: detailHref ? 'pointer' : 'default',
          display: 'flex',
          flexDirection: 'column',
          gap: 1.3,
          transition: 'all 0.2s ease',
          ...(detailHref && {
            '&:hover': {
              borderColor: '#E2D9CC',
              boxShadow: '0 4px 12px rgba(44, 24, 16, 0.08)',
            },
          }),
        }}
      >
        {/* Top Row: Booking ID + Status on Left, Booking Type on Right */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.85, flexWrap: 'wrap' }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: '13px',
                color: COLORS.PRIMARY,
                whiteSpace: 'nowrap',
              }}
            >
              {getDisplayBookingId(txn)}
            </Typography>
            {renderPayoutStatusChip(txn.partnerPayoutStatus)}
          </Box>

          {renderPayoutTypeChip(txn.bookingType)}
        </Box>

        {/* Middle Row: Partner Name + Payout Date */}
        <Box sx={{ minWidth: 0 }}>
          <Typography
            noWrap
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: '14px',
              color: '#1E293B',
              lineHeight: 1.3,
            }}
          >
            {txn.partnerName || '-'}
          </Typography>
          <Typography
            noWrap
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: '12px',
              color: '#64748B',
              mt: 0.2,
            }}
          >
            Payout Date: {getPayoutDateText(txn)}
          </Typography>
        </Box>

        {/* Bottom Info Grid: Gross Amount & Net Payout */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
            gap: 1,
            bgcolor: '#FAF8F5',
            p: 1.2,
            borderRadius: '10px',
            border: '1px solid #F0ECE4',
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: '10.5px',
                color: '#94A3B8',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.02em',
              }}
            >
              Gross Amount
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: '13.5px',
                color: '#0F172A',
                fontWeight: 700,
                lineHeight: 1.35,
              }}
            >
              {formatInrAmount(txn.finalAmount)}
            </Typography>
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: '10.5px',
                color: '#94A3B8',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.02em',
              }}
            >
              Net Payout
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: '13.5px',
                color: '#15803D',
                fontWeight: 800,
                lineHeight: 1.35,
              }}
            >
              {formatInrAmount(txn.payoutAmount)}
            </Typography>
          </Box>
        </Box>
      </Paper>
    );
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 2.5, md: 3 } }}>
      <AdminPageHeader
        title="Partner Payouts & Financials"
        subtitle="Manage and view all transaction ledger and automated partner payouts"
        searchPlaceholder="Search Booking ID, Partner, Status..."
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        actionButtonText="Refresh Data"
        actionButtonIcon={<RefreshIcon />}
        onActionButtonClick={handleRefresh}
      />

      {/* Finance Overview Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
          gap: { xs: 1.5, sm: 2 },
        }}
      >
        {[
          {
            title: 'Purohit Payout',
            value: statsLoading ? null : formatInrAmount(stats?.purohitPayoutAmount),
          },
          {
            title: 'Astrologer Payout',
            value: statsLoading ? null : formatInrAmount(stats?.astrologerPayoutAmount),
          },
          {
            title: 'Pending Payouts',
            value: statsLoading ? null : String(stats?.pendingPayoutsCount ?? 0),
          },
          {
            title: 'Successful Payouts',
            value: statsLoading ? null : String(stats?.successfulPayoutsCount ?? 0),
          },
        ].map((card, idx) => (
          <Paper
            key={idx}
            elevation={0}
            sx={{
              border: '1px solid #EFEAE3',
              borderRadius: { xs: '14px', sm: '16px' },
              bgcolor: '#FFFFFF',
              boxShadow: '0 2px 10px rgba(44, 24, 16, 0.03)',
              p: { xs: 1.75, sm: 2.25, md: 2.75 },
            }}
          >
            <Typography
              noWrap
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: '12px', sm: '13.5px' },
                fontWeight: 600,
                color: '#64748B',
              }}
            >
              {card.title}
            </Typography>
            {statsLoading ? (
              <Skeleton variant="text" width="60%" height={36} sx={{ mt: 0.75 }} />
            ) : (
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  mt: 0.75,
                  fontSize: { xs: '1.35rem', sm: '1.65rem', md: '1.85rem' },
                  fontWeight: 800,
                  color: COLORS.PRIMARY,
                  lineHeight: 1.2,
                }}
              >
                {card.value}
              </Typography>
            )}
          </Paper>
        ))}
      </Box>

      {/* Responsive Table / Mobile Cards */}
      <AdminDataTable
        columns={columns}
        data={filteredPayouts}
        isLoading={loading}
        totalCount={searchTerm.trim() ? filteredPayouts.length : totalCount}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(newRows) => {
          setRowsPerPage(newRows);
          setPage(0);
        }}
        minWidth={850}
        keyExtractor={(txn, idx) => txn.paymentId ?? txn.bookingId ?? `payout-${idx}`}
        getRowHref={(txn: any) => (txn.bookingId ? `/admin/bookings/${txn.bookingId}` : undefined)}
        renderMobileCard={renderMobilePayoutCard}
        emptyMessage="No payouts found matching your criteria."
      />
    </Box>
  );
}
