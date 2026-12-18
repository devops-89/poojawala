'use client';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CloseIcon from '@mui/icons-material/Close';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import moment from 'moment';
import React, { useEffect, useState } from 'react';

import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import { normalizePoojaText } from '@/utils/helpers';
import { ServicePlanOption } from './servicePlanHelpers';

export interface PoojaBookingDateDetails {
  preferredDate: string;
  areaLandmark: string;
  specialRequirements: string;
}

interface ServiceBookingDateModalProps {
  open: boolean;
  onClose: () => void;
  onBackToPlans: () => void;
  serviceName: string;
  selectedPlan: ServicePlanOption | null;
  onSubmit: (details: PoojaBookingDateDetails) => void;
}

const inputSx = {
  '& .MuiOutlinedInput-root, & .MuiPickersOutlinedInput-root': {
    borderRadius: '14px',
    fontFamily: FONTS.OUTFIT,
    fontSize: '14px',
    bgcolor: COLORS.WHITE,
    transition: 'all 0.2s ease',
    '& fieldset, & .MuiPickersOutlinedInput-notchedOutline': {
      borderColor: '#E6D6C7',
      borderWidth: '1.5px',
    },
    '&:hover fieldset, &:hover .MuiPickersOutlinedInput-notchedOutline': {
      borderColor: '#FFB07A',
    },
    '&.Mui-focused fieldset, &.Mui-focused .MuiPickersOutlinedInput-notchedOutline':
      {
        borderColor: COLORS.PRIMARY,
        borderWidth: '1.5px',
      },
  },
  '& .MuiPickersInputBase-input, & .MuiInputBase-input': {
    fontFamily: FONTS.OUTFIT,
    fontSize: '14px',
    color: '#1A0B05',
  },
};

const FieldLabel = ({
  title,
  hint = 'Optional',
}: {
  title: string;
  hint?: string;
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 1,
      mb: 0.75,
      flexWrap: 'wrap',
    }}
  >
    <Typography
      sx={{
        fontFamily: FONTS.OUTFIT,
        fontWeight: 700,
        fontSize: '13px',
        color: '#2C1810',
        lineHeight: 1.3,
      }}
    >
      {title}
    </Typography>
    {hint && (
      <Typography
        component="span"
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontSize: '11.5px',
          fontWeight: 500,
          color: '#8C7A6B',
        }}
      >
        {hint}
      </Typography>
    )}
  </Box>
);

const ServiceBookingDateModal = ({
  open,
  onClose,
  onBackToPlans,
  serviceName,
  selectedPlan,
  onSubmit,
}: ServiceBookingDateModalProps) => {
  const [preferredDate, setPreferredDate] = useState<string>('');
  const [areaLandmark, setAreaLandmark] = useState<string>('');
  const [specialRequirements, setSpecialRequirements] = useState<string>('');
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);

  useEffect(() => {
    if (!open) {
      setOpenCalendar(false);
    }
  }, [open]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      preferredDate,
      areaLandmark: areaLandmark.trim(),
      specialRequirements: specialRequirements.trim(),
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      fullWidth
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: 'rgba(26, 11, 5, 0.55)',
            backdropFilter: 'blur(4px)',
          },
        },
        paper: {
          elevation: 0,
          sx: {
            width: '100%',
            maxWidth: '640px',
            borderRadius: { xs: '20px', sm: '24px' },
            bgcolor: '#FFFDF9',
            border: '1px solid #EFE0D1',
            boxShadow: '0 24px 60px rgba(26, 11, 5, 0.22)',
            outline: 'none',
            overflow: 'hidden',
            mx: { xs: 1.5, sm: 3 },
          },
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: { xs: 2.25, sm: 3.5 },
          py: { xs: 2.25, sm: 2.75 },
          background:
            'linear-gradient(135deg, #FFF7EF 0%, #FAF0E6 100%)',
          borderBottom: '1px solid #EFE0D1',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
            <Chip
              icon={
                <CalendarMonthIcon
                  sx={{ fontSize: '14px !important', color: `${COLORS.PRIMARY} !important` }}
                />
              }
              label="STEP 2 OF 2 · DATE & VENUE"
              size="small"
              sx={{
                bgcolor: 'rgba(255, 98, 0, 0.1)',
                color: COLORS.PRIMARY,
                border: '1px solid rgba(255, 98, 0, 0.22)',
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: '10.5px',
                letterSpacing: '0.07em',
                height: 24,
                borderRadius: '8px',
              }}
            />
          </Box>

          <Typography
            component="h2"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              fontSize: { xs: '20px', sm: '24px' },
              color: '#1A0B05',
              lineHeight: 1.2,
              letterSpacing: '-0.01em',
            }}
          >
            Select Pooja Date & Venue Details
          </Typography>

          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: '13.5px',
              fontWeight: 500,
              color: '#6E5A4F',
              mt: 0.5,
            }}
          >
            {normalizePoojaText(serviceName)}
          </Typography>
        </Box>

        <IconButton
          onClick={onClose}
          aria-label="Close booking date modal"
          sx={{
            bgcolor: COLORS.WHITE,
            border: '1px solid #EADCCF',
            color: '#4A3222',
            width: 36,
            height: 36,
            flexShrink: 0,
            boxShadow: '0 2px 8px rgba(44, 24, 16, 0.06)',
            '&:hover': {
              bgcolor: '#FFF0E6',
              borderColor: COLORS.PRIMARY,
              color: COLORS.PRIMARY,
            },
          }}
        >
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: { xs: 2.25, sm: 3.5 } }}>
        {/* Selected Plan Summary Card */}
        {selectedPlan && (
          <Paper
            elevation={0}
            sx={{
              px: 2,
              py: 1.6,
              mb: 3,
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #FFF5EB 0%, #FFFBF6 100%)',
              border: '1.5px solid #FFD8BF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
              flexWrap: 'wrap',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: '11px',
                  bgcolor: COLORS.PRIMARY,
                  color: COLORS.WHITE,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(255, 98, 0, 0.25)',
                }}
              >
                <AutoAwesomeIcon sx={{ fontSize: 19 }} />
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: '10.5px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.07em',
                    color: COLORS.PRIMARY,
                  }}
                >
                  Selected Plan
                </Typography>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 800,
                    fontSize: '15.5px',
                    color: '#1A0B05',
                    lineHeight: 1.25,
                  }}
                >
                  {selectedPlan.label} Plan
                  {selectedPlan.price > 0 &&
                    ` · ₹${selectedPlan.price.toLocaleString('en-IN')}`}
                </Typography>
              </Box>
            </Box>

            <Button
              size="small"
              variant="outlined"
              onClick={onBackToPlans}
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: '12.5px',
                color: COLORS.PRIMARY,
                borderColor: '#FFCBA8',
                bgcolor: COLORS.WHITE,
                borderRadius: '10px',
                px: 1.5,
                py: 0.5,
                textTransform: 'none',
                whiteSpace: 'nowrap',
                '&:hover': {
                  bgcolor: '#FFF0E6',
                  borderColor: COLORS.PRIMARY,
                },
              }}
            >
              Change Plan
            </Button>
          </Paper>
        )}

        <Box component="form" onSubmit={handleFormSubmit}>
          <Grid container spacing={2.25}>
            {/* Field 1: Preferred Date (Material UI DatePicker) */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <FieldLabel title="Preferred Date / इच्छित तिथि" />
              <LocalizationProvider dateAdapter={AdapterMoment}>
                <DatePicker
                  format="MM/DD/YYYY"
                  value={
                    preferredDate ? moment(preferredDate, 'YYYY-MM-DD') : null
                  }
                  minDate={moment().startOf('day')}
                  open={openCalendar}
                  onOpen={() => setOpenCalendar(true)}
                  onClose={() => setOpenCalendar(false)}
                  onChange={(newValue) => {
                    if (newValue && newValue.isValid()) {
                      setPreferredDate(newValue.format('YYYY-MM-DD'));
                    } else {
                      setPreferredDate('');
                    }
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      onClick: () => setOpenCalendar(true),
                      sx: inputSx,
                    },
                  }}
                />
              </LocalizationProvider>
            </Grid>

            {/* Field 2: Area / Landmark in City */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <FieldLabel title="Area / Landmark in City" />
              <TextField
                fullWidth
                placeholder="e.g. Sector 62, Indiranagar"
                value={areaLandmark}
                onChange={(e) => setAreaLandmark(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationOnOutlinedIcon
                          sx={{ color: COLORS.PRIMARY, fontSize: 19 }}
                        />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={inputSx}
              />
            </Grid>

            {/* Field 3: Special Requirements / Gotra / Note */}
            <Grid size={{ xs: 12 }}>
              <FieldLabel title="Special Requirements / Gotra / Note" />
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Mention your Gotra, language preference, family names for Sankalp, or any special rituals needed..."
                value={specialRequirements}
                onChange={(e) => setSpecialRequirements(e.target.value)}
                sx={inputSx}
              />
            </Grid>
          </Grid>

          {/* Footer Actions */}
          <Box
            sx={{
              mt: 3.25,
              pt: 2.25,
              borderTop: '1px solid #EFE0D1',
              display: 'flex',
              flexDirection: { xs: 'column-reverse', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'stretch', sm: 'center' },
              gap: 1.5,
            }}
          >
            <Button
              type="button"
              variant="outlined"
              onClick={onBackToPlans}
              startIcon={<ArrowBackIcon sx={{ fontSize: '18px !important' }} />}
              sx={{
                borderColor: '#DFCDBE',
                color: '#5C4A40',
                bgcolor: COLORS.WHITE,
                borderRadius: '12px',
                py: 1.15,
                px: 2.5,
                fontFamily: FONTS.OUTFIT,
                fontWeight: 600,
                fontSize: '14px',
                textTransform: 'none',
                '&:hover': {
                  borderColor: COLORS.PRIMARY,
                  color: COLORS.PRIMARY,
                  bgcolor: '#FFF8F2',
                },
              }}
            >
              Back to Plans
            </Button>

            <Button
              type="submit"
              variant="contained"
              endIcon={
                <ArrowForwardIcon sx={{ fontSize: '18px !important' }} />
              }
              sx={{
                background: 'linear-gradient(135deg, #FF6200 0%, #E64A00 100%)',
                color: COLORS.WHITE,
                borderRadius: '12px',
                py: 1.25,
                px: 3.5,
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: '14.5px',
                textTransform: 'none',
                boxShadow: '0 6px 20px rgba(255, 98, 0, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #E65500 0%, #CC3E00 100%)',
                  boxShadow: '0 8px 24px rgba(255, 98, 0, 0.38)',
                },
              }}
            >
              Proceed to Booking
            </Button>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default React.memo(ServiceBookingDateModal);
