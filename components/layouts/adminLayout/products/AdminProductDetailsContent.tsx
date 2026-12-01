"use client";
import { COLORS } from "@/utils/enums";

import { getProductByIdAPI } from "@/api/productControllers";
import AdminDetailsHeader from "@/components/layouts/adminLayout/common/AdminDetailsHeader";
import ProductHeaderCard from "@/components/layouts/adminLayout/products/components/ProductHeaderCard";
import ProductInfoCard from "@/components/layouts/adminLayout/products/components/ProductInfoCard";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import NextLink from "next/link";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function AdminProductDetailsContent() {
  const params = useParams();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { showSnackbar } = useSnackbarStore();
  const loadedIdentifierRef = React.useRef<{ id?: string; slug?: string } | null>(null);

  useEffect(() => {
    const identifier = params.id as string;
    if (!identifier) return;

    const loaded = loadedIdentifierRef.current;
    if (
      loaded &&
      (loaded.slug === identifier || String(loaded.id) === String(identifier))
    ) {
      return;
    }

    let cancelled = false;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        const res = await getProductByIdAPI(identifier);
        if (cancelled) return;
        const data = res?.data?.data || res?.data || res;
        if (data && (data.id || data.name)) {
          loadedIdentifierRef.current = {
            id: data.id ? String(data.id) : undefined,
            slug: data.slug || undefined,
          };
          setProduct(data);
          if (data.id && typeof window !== "undefined") {
            localStorage.setItem("last_product_id", String(data.id));
            sessionStorage.setItem("last_product_id", String(data.id));
            if (data.slug) {
              const s = String(data.slug).toLowerCase();
              localStorage.setItem(`slug_to_id_${s}`, String(data.id));
              sessionStorage.setItem(`slug_to_id_${s}`, String(data.id));
              localStorage.setItem(`product_slug_${s}`, String(data.id));
              sessionStorage.setItem(`product_slug_${s}`, String(data.id));
              if (/^\d+$/.test(String(identifier))) {
                window.history.replaceState(null, "", `/admin/products/${data.slug}`);
              }
            }
          }
        } else {
          showSnackbar("Failed to load product details", "error");
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Error fetching product details:", error);
          showSnackbar("Error fetching product details", "error");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDetails();
    return () => {
      cancelled = true;
    };
  }, [params.id, showSnackbar]);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "50vh",
        }}
      >
        <CircularProgress sx={{ color: COLORS.PRIMARY }} />
      </Box>
    );
  }

  if (!product) {
    return (
      <Box sx={{ textAlign: "center", py: 10 }}>
        <Typography variant="h5" color="text.secondary">
          Product not found
        </Typography>
        <Button
          component={NextLink}
          href="/admin/products"
          sx={{ mt: 2, color: COLORS.PRIMARY }}
        >
          Back to Products
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 2.5, md: 3 } }}>
      <AdminDetailsHeader
        title="Product Details"
        breadcrumbs={[
          { label: "Products", href: "/admin/products" },
          { label: product.name || "Product Details" },
        ]}
        backHref="/admin/products"
        backLabel="Back to Products"
      />

      <ProductHeaderCard product={product} />

      <ProductInfoCard product={product} />
    </Box>
  );
}
