'use client';
import { useUserStore } from '@/stores/userStore';
import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';

import { ServiceCardProps } from '@/utils/types';
import { FONTS } from '@/utils/fonts';
import { COLORS } from '@/utils/enums';
import { createSlug, stripHtml, isCustomerLoggedIn, normalizePoojaText } from '@/utils/helpers';

export default function ServiceCard({
  id,
  slug,
  title,
  image,
  description,
  price,
  duration,
  isOnline,
  isOffline,
}: ServiceCardProps) {
  const router = useRouter();
  const { profile } = useUserStore();

  const handleCardClick = (e?: React.MouseEvent) => {
    const targetSlug = slug || (title ? createSlug(title) : id);
    if (!targetSlug) return;
    if (typeof window !== "undefined" && id) {
      if (slug) {
        const lower = String(slug).toLowerCase();
        localStorage.setItem(`slug_to_id_${lower}`, String(id));
        sessionStorage.setItem(`slug_to_id_${lower}`, String(id));
        localStorage.setItem(`service_slug_${lower}`, String(id));
        sessionStorage.setItem(`service_slug_${lower}`, String(id));
      }
      if (targetSlug) {
        const lowerT = String(targetSlug).toLowerCase();
        localStorage.setItem(`slug_to_id_${lowerT}`, String(id));
        sessionStorage.setItem(`slug_to_id_${lowerT}`, String(id));
      }
      localStorage.setItem("last_service_id", String(id));
      sessionStorage.setItem("last_service_id", String(id));
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const isCustomer = Boolean((profile?.role || "").toUpperCase() === "CUSTOMER" || isCustomerLoggedIn());
    const targetUrl = isCustomer ? `/customer/services/${targetSlug}` : `/services/${targetSlug}`;
    router.push(targetUrl);
  };

  const handleBookNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleCardClick(e);
  };

  const formattedPrice = (() => {
    if (!price || price === '0') return 'Price on Request';
    const cleanPrice = String(price).replace(/₹/g, '').trim();
    if (cleanPrice.includes('-')) {
      const parts = cleanPrice.split('-');
      const p1 = Number(parts[0].trim());
      const p2 = Number(parts[1].trim());
      const p1Str = !isNaN(p1) ? `₹${p1.toLocaleString('en-IN')}` : `₹${parts[0].trim()}`;
      const p2Str = !isNaN(p2) ? `₹${p2.toLocaleString('en-IN')}` : `₹${parts[1].trim()}`;
      return `${p1Str} - ${p2Str}`;
    }
    const p = Number(cleanPrice);
    return !isNaN(p) ? `₹${p.toLocaleString('en-IN')}` : `₹${cleanPrice}`;
  })();

  return (
    <Card
      elevation={0}
      onClick={handleCardClick}
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '20px',
        border: '1.5px solid #EFE6D5',
        bgcolor: '#FFFFFF',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease',
        '&:hover': {
          transform: 'translateY(-6px)',
          boxShadow: '0 12px 32px rgba(184, 134, 11, 0.12)',
          borderColor: '#D4B076',
        },
      }}
    >
      {/* Top Image Container - Full-bleed Edge-to-Edge */}
      <Box
        sx={{
          bgcolor: '#FAF4E8',
          borderBottom: '1px solid #EFE6D5',
          height: { xs: '190px', sm: '215px' },
          width: '100%',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          component="img"
          src={image}
          alt={title}
          loading="lazy"
          decoding="async"
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            display: 'block',
            transition: 'transform 0.35s ease',
            '.MuiCard-root:hover &': {
              transform: 'scale(1.04)',
            },
          }}
        />
      </Box>

      {/* Card Content Section */}
      <CardContent
        sx={{
          p: { xs: 2, sm: 2.25, md: 2.75 },
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          bgcolor: '#FFFDF9',
        }}
      >
        <Box sx={{ mb: 2 }}>
          {/* Title */}
          <Typography
            component="h3"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: { xs: '16.5px', sm: '18px' },
              color: '#2C1810',
              mb: 1,
              lineHeight: 1.3,
              minHeight: { xs: 'auto', sm: '48px' },
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {normalizePoojaText(title)}
          </Typography>

          {/* Description */}
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: '13px', sm: '13.5px' },
              color: '#5C4A40',
              lineHeight: 1.6,
              height: '64px',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {normalizePoojaText(stripHtml(description)) || 'Traditional Vedic pooja performed by an experienced Purohit.'}
          </Typography>
        </Box>

        {/* Bottom Section - Price Range & Button aligned at card bottom */}
        <Box sx={{ mt: 'auto', pt: 1 }}>
          {/* Price Range */}
          <Box sx={{ mb: 2 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#B8860B',
                textTransform: 'uppercase',
                mb: 0.5,
              }}
            >
              PRICE RANGE
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                fontSize: { xs: '18px', sm: '19px', md: '21px' },
                color: COLORS.PRIMARY,
                wordBreak: 'break-word',
              }}
            >
              {formattedPrice}
            </Typography>
          </Box>

          {/* Book Now Button */}
          <Button
            variant="contained"
            onClick={handleBookNow}
            sx={{
              width: '100%',
              bgcolor: COLORS.PRIMARY,
              color: '#FFFFFF',
              borderRadius: '12px',
              py: 1.3,
              fontSize: '15px',
              fontWeight: 700,
              fontFamily: FONTS.OUTFIT,
              textTransform: 'none',
              boxShadow: '0 4px 14px rgba(200, 75, 22, 0.25)',
              transition: 'all 0.25s ease-in-out',
              '&:hover': {
                bgcolor: COLORS.PRIMARY,
                boxShadow: '0 6px 18px rgba(255, 98, 0, 0.35)',
              },
            }}
          >
            Book Now
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
