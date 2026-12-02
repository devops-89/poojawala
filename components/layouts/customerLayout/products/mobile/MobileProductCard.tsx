'use client';

import CheckIcon from '@mui/icons-material/Check';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { Box, Button, Paper, Typography } from '@mui/material';
import React from 'react';

import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import ProductCardMedia from '../ProductCardMedia';
import { ProductItem } from '../types';

interface MobileProductCardProps {
  item: ProductItem;
  isAdded: boolean;
  isPending: boolean;
  onToggleCart: (item: ProductItem) => void;
}

const MobileProductCard = ({
  item,
  isAdded,
  isPending,
  onToggleCart,
}: MobileProductCardProps) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 1.5,
        borderRadius: '16px',
        bgcolor: COLORS.WHITE,
        border: isAdded
          ? `1.5px solid ${COLORS.PRIMARY}`
          : `1px solid ${COLORS.BORDER_LIGHT}`,
        boxShadow: isAdded
          ? '0 6px 18px rgba(255, 98, 0, 0.12)'
          : '0 2px 10px rgba(44, 24, 16, 0.04)',
      }}
    >
      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'stretch' }}>
        {/* Product Thumbnail */}
        <Box
          sx={{
            width: 92,
            height: 92,
            borderRadius: '12px',
            bgcolor: '#FAF7F4',
            border: '1px solid #EFE6D5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 0.75,
            flexShrink: 0,
            overflow: 'hidden',
          }}
        >
          <ProductCardMedia src={item.image} title={item.title} badgeSize={54} />
        </Box>

        {/* Details & Action */}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <Box>
            {item.categoryName && (
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: '10px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: COLORS.PRIMARY,
                  mb: 0.2,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.categoryName}
              </Typography>
            )}

            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: '15px',
                lineHeight: 1.25,
                color: COLORS.TEXT_DARK,
                mb: 0.35,
                display: '-webkit-box',
                WebkitLineClamp: 1,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {item.title}
            </Typography>

            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: '12px',
                lineHeight: 1.4,
                color: COLORS.TEXT_MUTED,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {item.description}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              mt: 1,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  fontSize: '16px',
                  color: COLORS.TEXT_DARK,
                  lineHeight: 1.1,
                }}
              >
                ₹{item.price.toLocaleString('en-IN')}
                {item.unitString && (
                  <Box
                    component="span"
                    sx={{
                      fontSize: '11px',
                      fontWeight: 600,
                      color: COLORS.TEXT_MUTED,
                      ml: 0.4,
                    }}
                  >
                    / {item.unitString}
                  </Box>
                )}
              </Typography>
            </Box>

            <Button
              size="small"
              disabled={isPending}
              onClick={() => onToggleCart(item)}
              variant="contained"
              startIcon={
                isAdded ? (
                  <CheckIcon sx={{ fontSize: '14px !important' }} />
                ) : (
                  <ShoppingBagOutlinedIcon sx={{ fontSize: '14px !important' }} />
                )
              }
              sx={{
                bgcolor: isAdded ? '#16A34A' : COLORS.PRIMARY,
                color: COLORS.WHITE,
                borderRadius: '10px',
                px: 1.5,
                py: 0.55,
                minHeight: 32,
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: '12.5px',
                textTransform: 'none',
                flexShrink: 0,
                boxShadow: 'none',
                '&:hover': {
                  bgcolor: isAdded ? '#15803D' : COLORS.PRIMARY_HOVER,
                },
              }}
            >
              {isAdded ? 'Added' : '+ Add'}
            </Button>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

export default React.memo(MobileProductCard);
