'use client';

import { Box, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';

import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import { getProductInitials } from '@/utils/helpers';

interface ProductCardMediaProps {
  src?: string;
  title?: string;
  badgeSize?: number | { xs: number; sm: number };
}

const ProductCardMedia = ({
  src,
  title,
  badgeSize = { xs: 74, sm: 84 },
}: ProductCardMediaProps) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const initials = getProductInitials(title || '');
  const isLogo = !src || src.includes('1Poojalogo') || src.includes('logo');

  if (isLogo || imgError) {
    return (
      <Box
        sx={{
          width: badgeSize,
          height: badgeSize,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #FFF0E6 0%, #FFE2D1 100%)',
          border: '2px solid #FFD4BC',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 6px 18px rgba(255, 98, 0, 0.12)',
          userSelect: 'none',
          transition: 'transform 0.3s ease',
          '&:hover': {
            transform: 'scale(1.05)',
          },
        }}
      >
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            fontSize: typeof badgeSize === 'number' ? Math.round(badgeSize * 0.33) : { xs: '24px', sm: '28px' },
            color: COLORS.PRIMARY,
            letterSpacing: '0.5px',
          }}
        >
          {initials}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={src}
      alt={title}
      onError={() => setImgError(true)}
      sx={{
        maxWidth: '100%',
        maxHeight: '100%',
        width: 'auto',
        height: 'auto',
        objectFit: 'contain',
        transition: 'transform 0.35s ease',
        '&:hover': {
          transform: 'scale(1.05)',
        },
      }}
    />
  );
};

export default React.memo(ProductCardMedia);
