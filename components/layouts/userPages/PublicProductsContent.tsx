"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Box, Container } from "@mui/material";
import { useRouter } from "next/navigation";
import { getAllProductsAPI } from "@/api/productControllers";
import { getServiceCategoriesAPI } from "@/api/serviceControllers";
import { useSnackbarStore } from "@/stores/snackbarStore";
import {
  extractProductImage,
  isCustomerLoggedIn,
  stripHtml,
} from "@/utils/helpers";
import CustomerProductsHero from "@/components/layouts/customerLayout/products/CustomerProductsHero";
import ProductFilterHeader from "@/components/layouts/customerLayout/products/ProductFilterHeader";
import DesktopProductsGrid from "@/components/layouts/customerLayout/products/DesktopProductsGrid";
import CustomerProductsFeatures from "@/components/layouts/customerLayout/products/CustomerProductsFeatures";
import {
  ProductCategory,
  ProductItem,
} from "@/components/layouts/customerLayout/products/types";

const PRODUCTS_LIMIT = 100;
const SEARCH_DEBOUNCE_MS = 300;
const EMPTY_ID_SET = new Set<string>();

const extractApiList = (
  res: any,
  nestedKey: "categories" | "products",
): any[] => {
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
  return "";
};

const mapRawProduct = (p: any, idx: number): ProductItem => {
  const catObj = p.category;
  const catName =
    typeof catObj === "object" && catObj !== null
      ? catObj.name
      : typeof p.category === "string"
        ? p.category
        : p.categoryName || "";
  const catId =
    p.categoryId ||
    (typeof catObj === "object" && catObj !== null ? catObj.id : null);

  return {
    id: String(p.id || idx + 1),
    title: p.name || p.title || `Sacred Product ${idx + 1}`,
    description:
      stripHtml(p.description || p.shortDescription || "") ||
      "Pure authentic pooja item sourced directly with devotion.",
    price: Number(p.salePrice || p.price || p.basePrice || p.minPrice || 0),
    image: extractProductImage(p),
    unitString: formatProductUnit(p),
    categoryId: catId,
    categoryName: catName,
  };
};

export default function PublicProductsContent() {
  const router = useRouter();
  const showSnackbar = useSnackbarStore((state) => state.showSnackbar);

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [categoriesList, setCategoriesList] = useState<ProductCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const requestIdRef = useRef<number>(0);

  useEffect(() => {
    let isMounted = true;
    getServiceCategoriesAPI(1, 100, "", true, "PRODUCT")
      .then((res) => {
        if (!isMounted) return;
        const list = extractApiList(res, "categories");
        setCategoriesList(list.filter((c: any) => c.isActive !== false));
      })
      .catch((err) => {
        console.error("Failed to fetch public product categories:", err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const currentRequestId = ++requestIdRef.current;

    const timer = setTimeout(async () => {
      if (!isMounted) return;
      setLoading(true);
      try {
        const categoryIdParam =
          selectedCategory !== "ALL" ? selectedCategory : undefined;
        const res = await getAllProductsAPI(
          1,
          PRODUCTS_LIMIT,
          searchTerm,
          undefined,
          true,
          categoryIdParam,
        );
        if (!isMounted || currentRequestId !== requestIdRef.current) return;

        const rawList = extractApiList(res, "products");
        let formatted = rawList.map(mapRawProduct);

        if (selectedCategory !== "ALL") {
          formatted = formatted.filter(
            (item) =>
              String(item.categoryId) === String(selectedCategory) ||
              item.categoryName?.toLowerCase() ===
                selectedCategory.toLowerCase(),
          );
        }
        setProducts(formatted);
      } catch (err) {
        console.error("Failed to fetch public products:", err);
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

  const handleProductAction = useCallback(
    (item: ProductItem) => {
      if (isCustomerLoggedIn()) {
        router.push("/customer/products");
        return;
      }
      showSnackbar(`Sign in to order ${item.title} (₹${item.price})`, "info");
      router.push("/sign-in?redirect=/customer/products");
    },
    [router, showSnackbar],
  );

  const handleResetFilters = useCallback(() => {
    setSearchTerm("");
    setSelectedCategory("ALL");
  }, []);

  return (
    <Box sx={{ bgcolor: "#FFFDF9", minHeight: "100vh", py: { xs: 3, md: 5 } }}>
      <Container maxWidth="lg">
        <CustomerProductsHero />

        <ProductFilterHeader
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          categoriesList={categoriesList}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />

        <DesktopProductsGrid
          products={products}
          loading={loading}
          searchTerm={searchTerm}
          selectedCategory={selectedCategory}
          selectedItemIdSet={EMPTY_ID_SET}
          pendingProductId={null}
          onToggleCart={handleProductAction}
          onResetFilters={handleResetFilters}
        />

        <Box sx={{ mt: { xs: 4, md: 6 } }}>
          <CustomerProductsFeatures />
        </Box>
      </Container>
    </Box>
  );
}
