'use client';

import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  Grid,
  IconButton,
  Paper,
  Typography,
} from '@mui/material';
import React from 'react';

import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import { normalizePoojaText } from '@/utils/helpers';
import { ServicePlanOption } from './servicePlanHelpers';

interface ServicePlansModalProps {
  open: boolean;
  onClose: () => void;
  serviceName: string;
  plans: ServicePlanOption[];
  selectedPlanKey?: string | null;
  onSelectPlan: (plan: ServicePlanOption) => void;
}

const ServicePlansModal = ({
  open,
  onClose,
  serviceName,
  plans,
  selectedPlanKey,
  onSelectPlan,
}: ServicePlansModalProps) => {
  const isSinglePlan = plans.length === 1;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={isSinglePlan ? 'sm' : 'md'}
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
          py: { xs: 2, sm: 2.5 },
          bgcolor: '#FAF4EE',
          borderBottom: '1px solid #EFE6D5',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5 }}>
            <AutoAwesomeIcon sx={{ fontSize: 15, color: COLORS.PRIMARY }} />
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                color: COLORS.PRIMARY,
              }}
            >
              Step 1 · Choose Your Plan
            </Typography>
          </Box>

          <Typography
            component="h2"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              fontSize: { xs: '20px', sm: '24px' },
              color: '#1A0B05',
              lineHeight: 1.2,
            }}
          >
            {normalizePoojaText(serviceName)} Plans
          </Typography>

          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: '13px',
              color: '#64534A',
              mt: 0.4,
            }}
          >
            Compare inclusions and select a plan to choose your pooja date.
          </Typography>
        </Box>

        <IconButton
          onClick={onClose}
          aria-label="Close plans modal"
          sx={{
            bgcolor: COLORS.WHITE,
            border: '1px solid #EFE6D5',
            color: '#4A3222',
            width: 36,
            height: 36,
            flexShrink: 0,
            '&:hover': { bgcolor: '#FFF0E6', color: COLORS.PRIMARY },
          }}
        >
          <CloseIcon sx={{ fontSize: 19 }} />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: { xs: 2, sm: 3.5 } }}>
        <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ alignItems: 'stretch' }}>
          {plans.map((plan) => {
            const isHighlighted =
              selectedPlanKey === plan.key ||
              (!selectedPlanKey && plan.key === 'standard') ||
              isSinglePlan;

            return (
              <Grid
                size={{ xs: 12, md: isSinglePlan ? 12 : 6 }}
                key={plan.key}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2.25, sm: 3 },
                    height: '100%',
                    borderRadius: '20px',
                    bgcolor: isHighlighted ? '#FFFFFF' : '#FFFCF8',
                    border: isHighlighted
                      ? `2px solid ${COLORS.PRIMARY}`
                      : '1.5px solid #EFE6D5',
                    boxShadow: isHighlighted
                      ? '0 10px 28px rgba(255, 98, 0, 0.12)'
                      : '0 2px 10px rgba(44, 24, 16, 0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      borderColor: COLORS.PRIMARY,
                    },
                  }}
                >
                  <Box>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 1.5,
                        pb: 2,
                        borderBottom: '1px solid #F3E8DB',
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            flexWrap: 'wrap',
                            mb: 0.4,
                          }}
                        >
                          <Typography
                            sx={{
                              fontFamily: FONTS.OUTFIT,
                              fontWeight: 800,
                              fontSize: { xs: '19px', sm: '22px' },
                              color: '#1A0B05',
                            }}
                          >
                            {plan.label}
                          </Typography>
                          {plan.badge && (
                            <Chip
                              label={plan.badge}
                              size="small"
                              sx={{
                                bgcolor: COLORS.PRIMARY,
                                color: COLORS.WHITE,
                                fontFamily: FONTS.OUTFIT,
                                fontWeight: 700,
                                fontSize: '10px',
                                height: 22,
                                borderRadius: '10px',
                              }}
                            />
                          )}
                        </Box>

                        {plan.subtitle && (
                          <Typography
                            sx={{
                              fontFamily: FONTS.OUTFIT,
                              fontSize: '12.5px',
                              color: '#7C6A60',
                              lineHeight: 1.4,
                            }}
                          >
                            {plan.subtitle}
                          </Typography>
                        )}
                      </Box>

                      <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                        <Typography
                          sx={{
                            fontFamily: FONTS.OUTFIT,
                            fontWeight: 800,
                            fontSize: { xs: '22px', sm: '26px' },
                            color: COLORS.PRIMARY,
                            lineHeight: 1.1,
                          }}
                        >
                          {plan.price > 0
                            ? `₹${plan.price.toLocaleString('en-IN')}`
                            : 'On Request'}
                        </Typography>

                        {plan.tokenAmount && plan.tokenAmount > 0 && (
                          <Typography
                            sx={{
                              fontFamily: FONTS.OUTFIT,
                              fontSize: '11px',
                              fontWeight: 600,
                              color: '#7C6A60',
                              mt: 0.35,
                            }}
                          >
                            Token: ₹{plan.tokenAmount.toLocaleString('en-IN')}
                          </Typography>
                        )}
                      </Box>
                    </Box>

                    {plan.durationText && (
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.6,
                          mt: 1.5,
                          px: 1.25,
                          py: 0.4,
                          borderRadius: '8px',
                          bgcolor: '#FAF4EE',
                          border: '1px solid #EFE6D5',
                        }}
                      >
                        <AccessTimeIcon
                          sx={{ fontSize: 14, color: COLORS.PRIMARY }}
                        />
                        <Typography
                          sx={{
                            fontFamily: FONTS.OUTFIT,
                            fontSize: '12px',
                            fontWeight: 600,
                            color: '#4A3222',
                          }}
                        >
                          Duration: {plan.durationText}
                        </Typography>
                      </Box>
                    )}

                    <Box sx={{ my: 2 }}>
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: '11px',
                          fontWeight: 700,
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          color: '#8C7A6B',
                          mb: 1.25,
                        }}
                      >
                        Plan Inclusions
                      </Typography>

                      {plan.features.length > 0 ? (
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1.15,
                          }}
                        >
                          {plan.features.map((feat, idx) => (
                            <Box
                              key={idx}
                              sx={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: 1,
                              }}
                            >
                              <CheckIcon
                                sx={{
                                  fontSize: 17,
                                  color: COLORS.PRIMARY,
                                  mt: 0.2,
                                  flexShrink: 0,
                                }}
                              />
                              <Typography
                                sx={{
                                  fontFamily: FONTS.OUTFIT,
                                  fontSize: '13.5px',
                                  color: '#3D2B22',
                                  fontWeight: 500,
                                  lineHeight: 1.45,
                                }}
                              >
                                {feat}
                              </Typography>
                            </Box>
                          ))}
                        </Box>
                      ) : (
                        <Typography
                          sx={{
                            fontFamily: FONTS.OUTFIT,
                            fontSize: '13px',
                            color: '#7C6A60',
                          }}
                        >
                          Includes verified Vedic Purohit and authentic ceremony
                          guidance.
                        </Typography>
                      )}
                    </Box>
                  </Box>

                  <Button
                    fullWidth
                    variant={isHighlighted ? 'contained' : 'outlined'}
                    endIcon={<ArrowForwardIcon sx={{ fontSize: 17 }} />}
                    onClick={() => onSelectPlan(plan)}
                    sx={{
                      mt: 1,
                      py: 1.25,
                      borderRadius: '12px',
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: '14.5px',
                      textTransform: 'none',
                      ...(isHighlighted
                        ? {
                            bgcolor: COLORS.PRIMARY,
                            color: COLORS.WHITE,
                            boxShadow: '0 6px 18px rgba(255, 98, 0, 0.28)',
                            '&:hover': { bgcolor: COLORS.PRIMARY_DARK },
                          }
                        : {
                            borderColor: COLORS.PRIMARY,
                            borderWidth: '1.5px',
                            color: COLORS.PRIMARY,
                            '&:hover': {
                              bgcolor: COLORS.PRIMARY,
                              color: COLORS.WHITE,
                              borderColor: COLORS.PRIMARY,
                            },
                          }),
                    }}
                  >
                    Select {plan.label} Plan
                  </Button>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      </DialogContent>
    </Dialog>
  );
};

export default React.memo(ServicePlansModal);
