'use client';
import { FONTS } from "@/utils/fonts";

import { Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import moment from 'moment';
import React from 'react';

interface AddBookingScheduleSectionProps {
  values: any;
  errors: any;
  touched: any;
  setFieldValue: (field: string, value: any, shouldValidate?: boolean) => void;
}

export default function AddBookingScheduleSection({
  values,
  errors,
  touched,
  setFieldValue,
}: AddBookingScheduleSectionProps) {
  return (
    <Grid size={{ xs: 12, sm: 6 }}>
      <Typography
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 700,
          fontSize: { xs: '12.5px', sm: '13px' },
          mb: 0.5,
          color: '#1e293b',
        }}
      >
        Booking Date & Time *
      </Typography>
      <DateTimePicker
        value={values.bookingDate ? moment(values.bookingDate) : null}
        format="DD/MM/YYYY hh:mm A"
        disablePast
        minDateTime={moment()}
        maxDateTime={moment().add(3, 'months').endOf('day')}
        maxDate={moment().add(3, 'months').endOf('day')}
        onChange={(newValue) => {
          setFieldValue(
            'bookingDate',
            newValue ? newValue.toISOString() : ''
          );
        }}
        slotProps={{
          textField: {
            size: 'small',
            name: 'bookingDate',
            variant: 'outlined',
            placeholder: 'DD/MM/YYYY hh:mm A',
            error: touched.bookingDate && Boolean(errors.bookingDate),
            helperText: touched.bookingDate
              ? (errors.bookingDate as string)
              : undefined,
            fullWidth: true,
            sx: {
              '& .MuiOutlinedInput-root': {
                borderRadius: '10px',
                height: { xs: '40px', sm: '42px' },
                fontSize: { xs: '13px', sm: '13.5px' },
                fontFamily: FONTS.OUTFIT,
                '& input': { py: 0 },
              },
            },
          } as any,
        }}
      />
    </Grid>
  );
}
