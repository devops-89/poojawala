'use client';

import React from 'react';
import {
  Box,
  Typography,
  TextField,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import { FormikProps } from 'formik';
import { FONTS } from '@/utils/fonts';
import { COLORS } from '@/utils/enums';
import { allowOnlyLettersOnKeyDown, sanitizeLettersOnly } from '@/utils/helpers';

interface Step3Props {
  formik: FormikProps<any>;
  hideTitle?: boolean;
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: '12.5px', sm: '13.5px' },
    bgcolor: '#FFFFFF',
    minHeight: { xs: '42px', sm: '44px' },
    '& fieldset': { borderColor: '#EFE6D5' },
    '&:hover fieldset': { borderColor: '#FFD4BC' },
    '&.Mui-focused fieldset': { borderColor: COLORS.PRIMARY },
  },
  '& .MuiInputBase-input, & .MuiOutlinedInput-input': {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: '12.5px', sm: '13.5px' },
    py: { xs: '8px', sm: '10px' },
  },
  '& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus, & input:-webkit-autofill:active': {
    WebkitBoxShadow: '0 0 0 1000px #FFFFFF inset !important',
    WebkitTextFillColor: '#1e293b !important',
    caretColor: '#1e293b',
    transition: 'background-color 50000s ease-in-out 0s',
  },
  '& .MuiInputLabel-root': {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: '12.5px', sm: '13.5px' },
    '&.Mui-focused': { color: COLORS.PRIMARY },
    '&.MuiInputLabel-shrink': {
      fontSize: { xs: '11px', sm: '12px' },
    },
  },
};

export default function Step3BankDetails({ formik, hideTitle = false }: Step3Props) {
  return (
    <Box>
      {!hideTitle && (
      <Typography
        variant="h5"
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 700,
          fontSize: { xs: '17px', sm: '20px', md: '22px' },
          lineHeight: 1.35,
          mb: { xs: 2, md: 3 },
        }}
      >
        Bank or UPI Details{" "}
        <Box
          component="span"
          sx={{
            fontSize: { xs: "13.5px", sm: "15px" },
            fontWeight: 500,
            color: "#64748B",
            display: { xs: "block", sm: "inline" },
            mt: { xs: 0.3, sm: 0 },
          }}
        >
          (बैंक या यूपीआई विवरण)
        </Box>
      </Typography>
      )}

      <Box sx={{ mb: { xs: 2.5, md: 3.5 } }}>
        <FormControl component="fieldset">
          <RadioGroup
            name="paymentMethod"
            value={formik.values.paymentMethod}
            onChange={formik.handleChange}
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 1.2, sm: 3 },
            }}
          >
            <FormControlLabel
              value="BANK"
              control={<Radio size="small" sx={{ color: COLORS.PRIMARY, '&.Mui-checked': { color: COLORS.PRIMARY } }} />}
              label={
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight:
                      formik.values.paymentMethod === 'BANK' ? 600 : 500,
                    fontSize: { xs: '13px', sm: '13.5px' },
                    color: '#1e293b',
                  }}
                >
                  Bank Account (बैंक खाता)
                </Typography>
              }
              sx={{ m: 0, gap: 0.8 }}
            />
            <FormControlLabel
              value="UPI"
              control={<Radio size="small" sx={{ color: COLORS.PRIMARY, '&.Mui-checked': { color: COLORS.PRIMARY } }} />}
              label={
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight:
                      formik.values.paymentMethod === 'UPI' ? 600 : 500,
                    fontSize: { xs: '13px', sm: '13.5px' },
                    color: '#1e293b',
                  }}
                >
                  UPI ID (यूपीआई आईडी)
                </Typography>
              }
              sx={{ m: 0, gap: 0.8 }}
            />
          </RadioGroup>
        </FormControl>
      </Box>

      {formik.values.paymentMethod === 'UPI' ? (
        <Grid container spacing={{ xs: 2, md: 3 }} sx={{ justifyContent: 'center' }}>
          <Grid size={{ xs: 12, md: 8 }}>
            <TextField
              fullWidth
              size="small"
              name="upiId"
              label="UPI ID / यूपीआई आईडी (e.g. 9876543210@ybl) *"
              variant="outlined"
              value={formik.values.upiId}
              onChange={(e) => {
                formik.setFieldValue('upiId', e.target.value.trim());
              }}
              error={formik.touched.upiId && Boolean(formik.errors.upiId)}
              helperText={formik.touched.upiId && (formik.errors.upiId as string)}
              sx={fieldSx}
            />
          </Grid>
        </Grid>
      ) : (
        <Grid container spacing={{ xs: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              name="accountName"
              label="Account Holder Name (खाताधारक का नाम) *"
              variant="outlined"
              value={formik.values.accountName}
              onKeyDown={allowOnlyLettersOnKeyDown}
              onChange={(e) => {
                formik.setFieldValue('accountName', sanitizeLettersOnly(e.target.value));
              }}
              error={
                formik.touched.accountName &&
                Boolean(formik.errors.accountName)
              }
              helperText={
                formik.touched.accountName &&
                (formik.errors.accountName as string)
              }
              sx={fieldSx}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              name="bankName"
              label="Bank Name (बैंक का नाम) *"
              variant="outlined"
              value={formik.values.bankName}
              onKeyDown={allowOnlyLettersOnKeyDown}
              onChange={(e) => {
                formik.setFieldValue('bankName', sanitizeLettersOnly(e.target.value));
              }}
              error={formik.touched.bankName && Boolean(formik.errors.bankName)}
              helperText={
                formik.touched.bankName && (formik.errors.bankName as string)
              }
              sx={fieldSx}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              name="accountNumber"
              label="Account Number (खाता संख्या) *"
              variant="outlined"
              value={formik.values.accountNumber}
              onKeyDown={(e) => {
                if (
                  !/\d/.test(e.key) &&
                  !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter', 'Home', 'End'].includes(e.key) &&
                  !e.ctrlKey &&
                  !e.metaKey
                ) {
                  e.preventDefault();
                }
              }}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '').slice(0, 18);
                formik.setFieldValue('accountNumber', val);
              }}
              error={
                formik.touched.accountNumber &&
                Boolean(formik.errors.accountNumber)
              }
              helperText={
                formik.touched.accountNumber &&
                (formik.errors.accountNumber as string)
              }
              sx={fieldSx}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              name="ifscCode"
              label="IFSC Code (आईएफएससी कोड) *"
              variant="outlined"
              value={formik.values.ifscCode}
              onChange={(e) => {
                const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11);
                formik.setFieldValue('ifscCode', val);
              }}
              error={formik.touched.ifscCode && Boolean(formik.errors.ifscCode)}
              helperText={
                formik.touched.ifscCode && (formik.errors.ifscCode as string)
              }
              sx={fieldSx}
            />
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
