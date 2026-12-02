'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { addToCartAPI, deleteCartItemAPI } from '@/api/cartControllers';
import { getAllProductsAPI } from '@/api/productControllers';
import { getServiceCategoriesAPI } from '@/api/serviceControllers';
import { useCartStore } from '@/stores/cartStore';
import { useSnackbarStore } from '@/stores/snackbarStore';
import { extractProductImage, stripHtml } from '@/utils/helpers';
import { ProductCategory, ProductItem } from './types';

const PRODUCTS_LIMIT = 100;
const SEARCH_DEBOUNCE_MS = 300;

const extractApiList = (res: any, nestedKey: 'categories' | 'products'): any[] => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res[nestedKey])) return res[nestedKey];
  if (res.data) {
    if (Array.isArray(res.data)) return res.data;
    if (Array.isArray(res.data[nestedKey])) return res.data[nestedKey];
    if (Array.isArray(res.data.data)) return res.data.data;
  }
  return [];
};

const formatProductUnit = (p: any): string => {
  const pQty = p.quantity || p.packQuantity || p.qty;
  const pUnit = p.pricingUnit || p.unit;

  if (pQty && pUnit) return `${pQty} ${pUnit}`.toUpperCase();
  if (pUnit) return `${pUnit}`.toUpperCase();
  if (pQty) return `${pQty} PACK`;
  return '';
};

const mapRawProduct = (p: any, idx: number): ProductItem => {
  const catObj = p.category;
  const catName =
    typeof catObj === 'object' && catObj !== null
      ? catObj.name
      : typeof p.category === 'string'
        ? p.category
        : p.categoryName || '';

  const catId =
    p.categoryId ||
    (typeof catObj === 'object' && catObj !== null ? catObj.id : null);

  return {
    id: String(p.id || idx + 1),
    title: p.name || p.title || `Sacred Product ${idx + 1}`,
    description:
      stripHtml(p.description || p.shortDescription || '') ||
      'Pure authentic pooja item sourced directly with devotion.',
    price: Number(p.salePrice || p.price || p.basePrice || p.minPrice || 0),
    image: extractProductImage(p),
    unitString: formatProductUnit(p),
    categoryId: catId,
    categoryName: catName,
  };
};

export function useCustomerProducts() {
  const showSnackbar = useSnackbarStore((state) => state.showSnackbar);
  const cartItems = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const openCart = useCartStore((state) => state.openCart);
  const setCartFromApi = useCartStore((state) => state.setCartFromApi);
  const fetchCartFromApi = useCartStore((state) => state.fetchCartFromApi);

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [categoriesList, setCategoriesList] = useState<ProductCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [pendingProductId, setPendingProductId] = useState<string | null>(null);

  const requestIdRef = useRef<number>(0);

  const selectedItemIdSet = useMemo(
    () =>
      new Set(
        cartItems.map((i) => String(i.productId ? i.productId : i.id)),
      ),
    [cartItems],
  );

  // Sync cart & load product categories on mount
  useEffect(() => {
    let isMounted = true;
    fetchCartFromApi();

    getServiceCategoriesAPI(1, 100, '', true, 'PRODUCT')
      .then((res) => {
        if (!isMounted) return;
        const list = extractApiList(res, 'categories');
        const activeCategories = list.filter((c: any) => c.isActive !== false);
        setCategoriesList(activeCategories);
      })
      .catch((err) => {
        console.error('Failed to fetch product categories:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [fetchCartFromApi]);

  // Debounced race-safe product fetching
  useEffect(() => {
    let isMounted = true;
    const currentRequestId = ++requestIdRef.current;

    const timer = setTimeout(async () => {
      if (!isMounted) return;
      setLoading(true);

      try {
        const categoryIdParam =
          selectedCategory !== 'ALL' ? selectedCategory : undefined;
        const res = await getAllProductsAPI(
          1,
          PRODUCTS_LIMIT,
          searchTerm,
          undefined,
          true,
          categoryIdParam,
        );

        if (!isMounted || currentRequestId !== requestIdRef.current) return;

        const rawList = extractApiList(res, 'products');
        let formatted = rawList.map(mapRawProduct);

        if (selectedCategory !== 'ALL') {
          formatted = formatted.filter(
            (item) =>
              String(item.categoryId) === String(selectedCategory) ||
              item.categoryName?.toLowerCase() ===
                selectedCategory.toLowerCase(),
          );
        }

        setProducts(formatted);
      } catch (err) {
        console.error('Failed to fetch products:', err);
        if (isMounted && currentRequestId === requestIdRef.current) {
          setProducts([]);
        }
      } finally {
        if (isMounted && currentRequestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [searchTerm, selectedCategory]);

  const toggleItem = useCallback(
    async (item: ProductItem) => {
      if (pendingProductId === item.id) return;
      setPendingProductId(item.id);

      const isSelected = selectedItemIdSet.has(item.id);

      try {
        if (isSelected) {
          const existingCartItem = cartItems.find((i) =>
            i.productId
              ? String(i.productId) === item.id
              : String(i.id) === item.id,
          );
          const targetId = existingCartItem ? existingCartItem.id : item.id;
          removeItem(targetId);

          try {
            const res = await deleteCartItemAPI(targetId);
            setCartFromApi(res);
          } catch (err) {
            console.error('Failed to remove product from backend cart:', err);
          }
          showSnackbar(`Removed ${item.title} from your cart`, 'info');
        } else {
          try {
            const res = await addToCartAPI(item.id, 1);
            setCartFromApi(res);
          } catch (err) {
            console.error('Failed to add product to backend cart:', err);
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
        setPendingProductId(null);
      }
    },
    [
      pendingProductId,
      selectedItemIdSet,
      cartItems,
      removeItem,
      setCartFromApi,
      showSnackbar,
      addItem,
      openCart,
    ],
  );

  const resetFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedCategory('ALL');
  }, []);

  return {
    products,
    loading,
    searchTerm,
    setSearchTerm,
    categoriesList,
    selectedCategory,
    setSelectedCategory,
    selectedItemIdSet,
    pendingProductId,
    toggleItem,
    resetFilters,
  };
}
