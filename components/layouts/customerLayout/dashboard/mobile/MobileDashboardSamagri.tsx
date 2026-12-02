'use client';

import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import CheckIcon from '@mui/icons-material/Check';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { Box, Button, Paper, Skeleton, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';

import { addToCartAPI, deleteCartItemAPI } from '@/api/cartControllers';
import {
  formatPricingUnit,
  getAllProductsAPI,
} from '@/api/productControllers';
import MobileSectionHeader from '@/components/layouts/home-layout/mobile/MobileSectionHeader';
import { useCartStore } from '@/stores/cartStore';
import { useSnackbarStore } from '@/stores/snackbarStore';
import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import {
  extractProductImage,
  getProductInitials,
  stripHtml,
} from '@/utils/helpers';

interface MobileDashboardSamagriProps {
  maxItems?: number;
}

interface SamagriProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  image: string;
  unitString: string;
}

const extractProductsList = (res: any): any[] => {
  const payload = res?.data || res;
  if (Array.isArray(payload?.products)) return payload.products;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;
  return [];
};

const MobileDashboardSamagri = ({
  maxItems = 3,
}: MobileDashboardSamagriProps) => {
  const router = useRouter();
  const [products, setProducts] = useState<SamagriProduct[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const cartItems = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const openCart = useCartStore((s) => s.openCart);
  const setCartFromApi = useCartStore((s) => s.setCartFromApi);
  const fetchCartFromApi = useCartStore((s) => s.fetchCartFromApi);
  const showSnackbar = useSnackbarStore((s) => s.showSnackbar);

  useEffect(() => {
    let isMounted = true;
    fetchCartFromApi();

    getAllProductsAPI(1, maxItems, '', undefined, true)
      .then((res) => {
        if (!isMounted) return;
        const rawList = extractProductsList(res).slice(0, maxItems);
        const mapped: SamagriProduct[] = rawList.map((p: any) => ({
          id: String(p.id ?? p._id),
          title: p.name || p.title || 'Pooja Samagri',
          description:
            stripHtml(p.description || '') ||
            'Authentic consecrated pooja samagri for rituals.',
          price: Number(p.price ?? p.sellingPrice ?? p.mrp ?? 0),
          image: extractProductImage(p),
          unitString: formatPricingUnit(p.pricingUnit || p.unit || ''),
        }));
        setProducts(mapped);
      })
      .catch((err) => {
        console.error('Failed to fetch pooja samagri for mobile:', err);
        if (isMounted) setProducts([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [maxItems, fetchCartFromApi]);

  const selectedProductIds = useMemo(
    () =>
      cartItems.map((i) =>
        i.productId ? String(i.productId) : String(i.id),
      ),
    [cartItems],
  );

  const handleToggleCart = async (item: SamagriProduct) => {
    if (pendingId === item.id) return;
    setPendingId(item.id);
    const isSelected = selectedProductIds.includes(item.id);

    try {
      if (isSelected) {
        const existingCartItem = cartItems.find((i) =>
          i.productId ? String(i.productId) === item.id : String(i.id) === item.id,
        );
        const targetId = existingCartItem ? existingCartItem.id : item.id;
        removeItem(targetId);
        try {
          const res = await deleteCartItemAPI(targetId);
          setCartFromApi(res);
        } catch (err) {
          console.error('Failed to remove item from backend cart:', err);
        }
        showSnackbar(`Removed ${item.title} from your cart`, 'info');
      } else {
        try {
          const res = await addToCartAPI(item.id, 1);
          setCartFromApi(res);
        } catch (err) {
          console.error('Failed to add item to backend cart:', err);
          addItem({
            id: item.id,
            productId: item.id,
            title: item.title,
            price: item.price,
            image: item.image,
            unitString: item.unitString,
            description: item.description,
          });
        }
        showSnackbar(
          `Added ${item.title} (₹${item.price}) to your cart`,
          'success',
        );
        openCart();
      }
    } finally {
      setPendingId(null);
    }
  };

  return (
    <Box component="section" sx={{ mb: 3.5 }}>
      <MobileSectionHeader
        eyebrow="POOJA SAMAGRI"
        title="Essential Pooja Products"
        actionLabel="View All"
        onAction={() => router.push('/customer/products')}
      />

      {loading ? (
        <Box sx={{ display: 'flex', gap: 1.5, overflowX: 'auto', pb: 0.5 }}>
          {[1, 2, 3].map((n) => (
            <Paper
              key={n}
              elevation={0}
              sx={{
                minWidth: 210,
                borderRadius: '16px',
                border: `1px solid ${COLORS.BORDER_LIGHT}`,
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              <Skeleton variant="rectangular" height={120} />
              <Box sx={{ p: 1.5 }}>
                <Skeleton variant="text" width="80%" height={20} />
                <Skeleton variant="text" width="50%" height={16} />
                <Skeleton
                  variant="rounded"
                  height={32}
                  sx={{ mt: 1.25, borderRadius: '8px' }}
                />
              </Box>
            </Paper>
          ))}
        </Box>
      ) : products.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            textAlign: 'center',
            borderRadius: '16px',
            bgcolor: COLORS.CREAM_LIGHT,
            border: `1px dashed ${COLORS.BORDER_LIGHT}`,
          }}
        >
          <Inventory2OutlinedIcon
            sx={{ color: COLORS.PRIMARY, fontSize: 28, mb: 0.5 }}
          />
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: '13px',
              fontWeight: 600,
              color: COLORS.TEXT_SECONDARY,
            }}
          >
            No pooja samagri items available right now.
          </Typography>
        </Paper>
      ) : (
        <Box
          sx={{
            display: 'flex',
            gap: 1.5,
            overflowX: 'auto',
            scrollSnapType: 'x mandatory',
            pb: 0.75,
            '&::-webkit-scrollbar': { display: 'none' },
            msOverflowStyle: 'none',
            scrollbarWidth: 'none',
          }}
        >
          {products.map((item) => {
            const isAdded = selectedProductIds.includes(item.id);

            return (
              <Paper
                key={item.id}
                elevation={0}
                sx={{
                  width: 215,
                  minWidth: 215,
                  scrollSnapAlign: 'start',
                  borderRadius: '16px',
                  bgcolor: COLORS.WHITE,
                  border: `1px solid ${COLORS.BORDER_LIGHT}`,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  flexShrink: 0,
                }}
              >
                <Box
                  onClick={() => router.push(`/customer/products/${item.id}`)}
                  sx={{
                    height: 122,
                    bgcolor: COLORS.CREAM_LIGHT,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    p: 1,
                    borderBottom: `1px solid ${COLORS.CREAM_SOFT}`,
                  }}
                >
                  {item.image ? (
                    <Box
                      component="img"
                      src={item.image}
                      alt={item.title}
                      sx={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain',
                        borderRadius: '8px',
                      }}
                    />
                  ) : (
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 800,
                        fontSize: '22px',
                        color: COLORS.PRIMARY,
                      }}
                    >
                      {getProductInitials(item.title)}
                    </Typography>
                  )}
                </Box>

                <Box
                  sx={{
                    p: 1.5,
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                  }}
                >
                  <Typography
                    onClick={() => router.push(`/customer/products/${item.id}`)}
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: '14px',
                      color: COLORS.TEXT_DARK,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      cursor: 'pointer',
                      mb: 0.35,
                    }}
                  >
                    {item.title}
                  </Typography>

                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: 0.75,
                      mb: 1.25,
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 800,
                        fontSize: '15px',
                        color: COLORS.PRIMARY,
                      }}
                    >
                      ₹{item.price.toLocaleString('en-IN')}
                    </Typography>
                    {item.unitString && (
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: '11px',
                          color: COLORS.TEXT_MUTED,
                        }}
                      >
                        / {item.unitString}
                      </Typography>
                    )}
                  </Box>

                  <Button
                    fullWidth
                    size="small"
                    disabled={pendingId === item.id}
                    variant={isAdded ? 'outlined' : 'contained'}
                    startIcon={
                      isAdded ? (
                        <CheckIcon sx={{ fontSize: 15 }} />
                      ) : (
                        <AddShoppingCartIcon sx={{ fontSize: 15 }} />
                      )
                    }
                    onClick={() => handleToggleCart(item)}
                    sx={{
                      mt: 'auto',
                      borderRadius: '10px',
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: '12.5px',
                      textTransform: 'none',
                      py: 0.7,
                      ...(isAdded
                        ? {
                            borderColor: COLORS.PRIMARY,
                            color: COLORS.PRIMARY,
                            bgcolor: '#FFF5EC',
                          }
                        : {
                            bgcolor: COLORS.PRIMARY,
                            color: COLORS.WHITE,
                            boxShadow: 'none',
                            '&:hover': { bgcolor: COLORS.PRIMARY_HOVER },
                          }),
                    }}
                  >
                    {isAdded ? 'Added' : 'Add to Cart'}
                  </Button>
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default React.memo(MobileDashboardSamagri);
