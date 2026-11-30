'use client';
import { FONTS } from "@/utils/fonts";

import { COLORS } from "@/utils/enums";

import {
  Autocomplete,
  Avatar,
  Box,
  Chip,
  TextField,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import moment from 'moment';
import React from 'react';

interface AddBookingPurohitSectionProps {
  purohits: any[];
  values: any;
  errors: any;
  touched: any;
  handleBlur: any;
  setFieldValue: any;
  setPurohitSearchText: (text: string) => void;
}

export default function AddBookingPurohitSection({
  purohits,
  values,
  errors,
  touched,
  handleBlur,
  setFieldValue,
  setPurohitSearchText,
}: AddBookingPurohitSectionProps) {
  return (
    <>
      {/* Select Purohit */}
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
          Select Purohit
        </Typography>
        <Autocomplete
          options={purohits}
          isOptionEqualToValue={(option: any, val: any) =>
            option?.id === val?.id
          }
          getOptionLabel={(option: any) => {
            if (!option) return '';
            const fName = option.firstName || option.user?.firstName || '';
            const lName = option.lastName || option.user?.lastName || '';
            const contact =
              option.phone ||
              option.user?.phone ||
              option.email ||
              option.user?.email ||
              '';
            const name = `${fName} ${lName}`.trim() || `Purohit #${option.id}`;
            return contact ? `${name} (${contact})` : name;
          }}
          slotProps={{
            popper: {
              sx: {
                zIndex: 1300,
              },
              modifiers: [
                {
                  name: 'preventOverflow',
                  options: {
                    padding: 8,
                  },
                },
              ],
            },
            paper: {
              sx: {
                borderRadius: '12px',
                mt: 0.5,
                boxShadow: '0 8px 24px rgba(44, 24, 16, 0.08)',
                border: '1px solid #EFEAE3',
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box',
                overflow: 'hidden',
                '& .MuiAutocomplete-noOptions': {
                  fontSize: { xs: '12.5px', sm: '13px' },
                  fontFamily: FONTS.OUTFIT,
                  color: '#64748B',
                  py: 1.5,
                  px: 2,
                },
                '& .MuiAutocomplete-loading': {
                  fontSize: { xs: '12.5px', sm: '13px' },
                  fontFamily: FONTS.OUTFIT,
                  color: '#64748B',
                  py: 1.5,
                  px: 2,
                },
                '& .MuiAutocomplete-listbox': {
                  p: 0.8,
                  '& .MuiAutocomplete-option': {
                    p: '0 !important',
                    my: '4px !important',
                    borderRadius: '8px !important',
                  },
                },
              },
            },
          }}
          renderOption={(props, option: any) => {
            const { key, ...optionProps } = props;
            const fName = option.firstName || option.user?.firstName || '';
            const lName = option.lastName || option.user?.lastName || '';
            const phone = option.phone || option.user?.phone || '';
            const name = `${fName} ${lName}`.trim() || `Purohit #${option.id}`;
            const prof = option.profile || option;
            const cityStr = prof.city || option.city || '';

            return (
              <Box
                key={key || option.id}
                component="li"
                {...optionProps}
                sx={{
                  display: 'flex !important',
                  alignItems: 'center',
                  gap: 1.5,
                  py: '10px !important',
                  px: '14px !important',
                  borderRadius: '8px !important',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease',
                  '&:hover': { bgcolor: '#FFF7ED !important' },
                  "&[aria-selected='true']": { bgcolor: '#FFF0E6 !important' },
                  "&[data-focus='true']": { bgcolor: '#FFF7ED !important' },
                }}
              >
                <Avatar
                  sx={{
                    width: 34,
                    height: 34,
                    bgcolor: '#FFF0E6',
                    color: COLORS.PRIMARY,
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    fontFamily: FONTS.OUTFIT,
                    flexShrink: 0,
                  }}
                >
                  {name.charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                      mb: 0.3,
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 600,
                        color: '#1e293b',
                        fontFamily: FONTS.OUTFIT,
                        fontSize: { xs: '13px', sm: '13.5px' },
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {name}
                    </Typography>
                    {cityStr && (
                      <Chip
                        label={cityStr}
                        size="small"
                        sx={{
                          height: 18,
                          fontSize: '10.5px',
                          fontFamily: FONTS.OUTFIT,
                          bgcolor: '#F1F5F9',
                          color: '#475569',
                          fontWeight: 500,
                          flexShrink: 0,
                        }}
                      />
                    )}
                  </Box>
                  <Typography
                    sx={{
                      color: '#64748b',
                      fontSize: { xs: '11.5px', sm: '12px' },
                      fontFamily: FONTS.OUTFIT,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {phone}
                  </Typography>
                </Box>
              </Box>
            );
          }}
          filterOptions={(x) => x}
          onInputChange={(_, newInputValue, reason) => {
            if (reason === 'input' || reason === 'clear') {
              setPurohitSearchText(newInputValue);
            }
          }}
          onChange={(_, newValue) => {
            setFieldValue('purohitId', newValue ? newValue.id : '');
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              variant="outlined"
              placeholder={
                !values.bookingMode ||
                !values.customerId ||
                !values.serviceId
                  ? 'Select customer & service first'
                  : 'Search purohit...'
              }
              error={touched.purohitId && Boolean(errors.purohitId)}
              helperText={
                touched.purohitId ? (errors.purohitId as string) : undefined
              }
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '10px',
                  height: { xs: '40px', sm: '42px' },
                  fontSize: { xs: '13px', sm: '13.5px' },
                  fontFamily: FONTS.OUTFIT,
                  '& input': { py: 0 },
                },
              }}
            />
          )}
        />
      </Grid>

      {/* Booking Date & Time */}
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
    </>
  );
}
