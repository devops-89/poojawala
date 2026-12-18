'use client';

import CheckIcon from '@mui/icons-material/Check';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { Box, Button, Paper, Typography } from '@mui/material';
import React from 'react';

import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import ProductCardMedia from './ProductCardMedia';
import { ProductItem } from './types';

interface DesktopProductCardProps {
  item: ProductItem;
  isAdded: boolean;
  isPending: boolean;
  onToggleCart: (item: ProductItem) => void;
}

const DesktopProductCard = ({
  item,
  isAdded,
  isPending,
  onToggleCart,
}: DesktopProductCardProps) => {
  return (
    <Paper
      elevation={0}
      sx={{
        bgcolor: '#FFFFFF',
        border: isAdded ? '1.5px solid #FF6200' : '1.5px solid #EFE6D5',
        borderRadius: '20px',
        overflow: 'hidden',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.25s ease-in-out',
        boxShadow: isAdded
          ? '0 8px 24px rgba(255, 98, 0, 0.12)'
          : '0 2px 10px rgba(44, 24, 16, 0.04)',
        '&:hover': {
          transform: 'translateY(-4px)',
          borderColor: '#FFD4BC',
          boxShadow: '0 12px 28px -6px rgba(44, 24, 16, 0.10)',
        },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          height: { xs: 210, sm: 220, md: 240 },
          bgcolor: '#FAF7F4',
          borderBottom: '1px solid #EFE6D5',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 1.5,
        }}
      >
        <ProductCardMedia src={item.image} title={item.title} />

        <Box
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 0.6,
            zIndex: 2,
          }}
        >
          {item.categoryName ? (
            <Box
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(4px)',
                border: '1px solid #FFD4BC',
                color: COLORS.PRIMARY,
                borderRadius: '20px',
                px: 1.25,
                py: 0.3,
                fontSize: '10.5px',
                fontWeight: 700,
                fontFamily: FONTS.OUTFIT,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              }}
            >
              {item.categoryName}
            </Box>
          ) : null}

          {isAdded && (
            <Box
              sx={{
                bgcolor: '#16A34A',
                color: 'white',
                borderRadius: '20px',
                px: 1.25,
                py: 0.3,
                fontSize: '11px',
                fontWeight: 700,
                fontFamily: FONTS.OUTFIT,
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                boxShadow: '0 2px 8px rgba(22, 163, 74, 0.3)',
              }}
            >
              <CheckIcon sx={{ fontSize: 13 }} /> In Cart
            </Box>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          p: { xs: 2, sm: 2.25 },
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          minWidth: 0,
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ mb: 1.5 }}>
          <Typography
            variant="h6"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: '#2C1810',
              fontSize: { xs: '16px', sm: '17px' },
              lineHeight: 1.3,
              mb: 0.75,
            }}
          >
            {item.title}
          </Typography>

          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              color: '#7C6A60',
              fontSize: '12.5px',
              lineHeight: 1.5,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {item.description}
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            pt: 1.5,
            borderTop: '1px dashed #EFE6D5',
            gap: 1,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: '10px',
                fontWeight: 700,
                letterSpacing: '0.5px',
                color: '#8A7A70',
                textTransform: 'uppercase',
                fontFamily: FONTS.OUTFIT,
                lineHeight: 1,
                mb: 0.25,
              }}
            >
              Price
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                fontSize: { xs: '17px', sm: '19px' },
                color: '#2C1810',
                lineHeight: 1.2,
              }}
            >
              ₹{item.price}
              {item.unitString && (
                <Typography
                  component="span"
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#8A7A70',
                    ml: 0.5,
                  }}
                >
                  / {item.unitString}
                </Typography>
              )}
            </Typography>
          </Box>

          <Button
            disabled={isPending}
            onClick={() => onToggleCart(item)}
            variant="contained"
            startIcon={
              isAdded ? (
                <CheckIcon sx={{ fontSize: '15px !important' }} />
              ) : (
                <ShoppingBagOutlinedIcon sx={{ fontSize: '15px !important' }} />
              )
            }
            sx={{
              bgcolor: isAdded ? '#16A34A' : COLORS.PRIMARY,
              color: 'white',
              borderRadius: '20px',
              px: { xs: 1.75, sm: 2, lg: 2.5 },
              py: 0.75,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              fontWeight: 700,
              fontSize: '13px',
              fontFamily: FONTS.OUTFIT,
              textTransform: 'none',
              boxShadow: isAdded
                ? '0 4px 12px rgba(22, 163, 74, 0.25)'
                : '0 4px 12px rgba(255, 98, 0, 0.25)',
              '&:hover': {
                bgcolor: isAdded ? '#15803D' : COLORS.PRIMARY_DARK,
                boxShadow: isAdded
                  ? '0 6px 16px rgba(22, 163, 74, 0.35)'
                  : '0 6px 16px rgba(255, 98, 0, 0.35)',
              },
            }}
          >
            {isAdded ? 'Added' : '+ Add'}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default React.memo(DesktopProductCard);
