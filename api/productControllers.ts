import { sanitizeAdminSearchTerm } from "@/utils/helpers";
import { userSecuredApi, userPublicApi } from "./config";

export enum PRODUCT_PRICING_UNIT {
  PIECE = "PIECE", // Sold per individual piece (diya, idol, etc.)
  PACK = "PACK", // Sold per pack/bundle (cotton batti, agarbatti, etc.)
  KG = "KG", // Sold per kilogram (ghee, atta, etc.)
  GRAM = "GRAM", // Sold per gram (saffron, chandan powder, etc.)
  LITER = "LITER", // Sold per litre (oil, gangajal, etc.)
  ML = "ML", // Sold per millilitre (essential oils, etc.)
}

export const PRODUCT_PRICING_UNIT_LABELS: Record<string, string> = {
  PIECE: "Piece",
  PACK: "Pack",
  KG: "Kg",
  GRAM: "Gram",
  LITER: "Liter",
  ML: "Ml",
};

export const formatPricingUnit = (unit?: string): string => {
  if (!unit) return "";
  const upper = unit.toUpperCase().trim();
  return (
    PRODUCT_PRICING_UNIT_LABELS[upper] ||
    unit.charAt(0).toUpperCase() + unit.slice(1).toLowerCase()
  );
};

const cacheProductSlugMapping = (product: any) => {
  if (typeof window === "undefined" || !product?.id || !product?.slug) return;
  try {
    const s = String(product.slug).toLowerCase();
    const idStr = String(product.id);
    localStorage.setItem(`slug_to_id_${s}`, idStr);
    sessionStorage.setItem(`slug_to_id_${s}`, idStr);
    localStorage.setItem(`product_slug_${s}`, idStr);
    sessionStorage.setItem(`product_slug_${s}`, idStr);
  } catch (e) {}
};

const cacheProductListSlugs = (payload: any) => {
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data?.data)
      ? payload.data.data
      : Array.isArray(payload?.data)
        ? payload.data
        : [];
  list.forEach(cacheProductSlugMapping);
};

export const getAllProductsAPI = async (
  page: number = 1,
  limit: number = 10,
  search: string = "",
  category?: string,
  isActive?: boolean | string,
  categoryId?: string | number,
) => {
  try {
    const params = new URLSearchParams();
    if (page) params.append("page", String(page));
    if (limit) params.append("limit", String(limit));
    if (search) params.append("search", sanitizeAdminSearchTerm(search));
    const catId = categoryId || category;
    if (catId) params.append("categoryId", String(catId));
    if (isActive !== undefined && isActive !== null && isActive !== "") {
      params.append("isActive", String(isActive));
    }

    const response = await userSecuredApi.get("/products/all", { params });
    cacheProductListSlugs(response.data);
    return response.data;
  } catch (error) {
    try {
      const params = new URLSearchParams();
      if (page) params.append("page", String(page));
      if (limit) params.append("limit", String(limit));
      if (search) params.append("search", sanitizeAdminSearchTerm(search));
      const catId = categoryId || category;
      if (catId) params.append("categoryId", String(catId));
      if (isActive !== undefined && isActive !== null && isActive !== "") {
        params.append("isActive", String(isActive));
      }

      const response = await userPublicApi.get("/products/all", { params });
      cacheProductListSlugs(response.data);
      return response.data;
    } catch (err) {
      throw error;
    }
  }
};

export const resolveProductId = (id: number | string): number | string => {
  if (!id) return id;
  const isNumeric = /^\d+$/.test(String(id).trim());
  if (isNumeric) return id;

  if (typeof window !== "undefined") {
    try {
      const lower = String(id).trim().toLowerCase();
      const cached =
        localStorage.getItem(`slug_to_id_${lower}`) ||
        sessionStorage.getItem(`slug_to_id_${lower}`) ||
        localStorage.getItem(`product_slug_${lower}`) ||
        sessionStorage.getItem(`product_slug_${lower}`) ||
        localStorage.getItem(`slug_to_id_${id}`) ||
        sessionStorage.getItem(`slug_to_id_${id}`) ||
        localStorage.getItem(`product_slug_${id}`) ||
        sessionStorage.getItem(`product_slug_${id}`);

      if (cached && /^\d+$/.test(cached)) {
        return cached;
      }
    } catch (e) {}
  }

  return id;
};

const resolveNumericProductIdAsync = async (
  id: number | string,
): Promise<string | null> => {
  const resolvedSync = String(resolveProductId(id)).trim();
  if (/^\d+$/.test(resolvedSync)) return resolvedSync;

  const target = String(id).trim().toLowerCase();
  if (!target) return null;

  const extractList = (res: any): any[] =>
    Array.isArray(res)
      ? res
      : Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.data)
          ? res.data
          : [];

  const queries = [target.replace(/-\d+$/, "").replace(/-/g, " "), ""];
  for (const query of queries) {
    try {
      const res = await getAllProductsAPI(1, 100, query);
      const match = extractList(res).find(
        (p: any) =>
          String(p?.slug || "")
            .trim()
            .toLowerCase() === target,
      );
      if (match?.id) return String(match.id);
    } catch (e) {}
  }

  return null;
};

export const getProductByIdAPI = async (id: number | string) => {
  try {
    const numericId = await resolveNumericProductIdAsync(id);

    // STRICT SAFETY: NEVER call /products/:id with non-numeric string to avoid 400 Validation Error
    if (!numericId) {
      console.warn(
        `[getProductByIdAPI] Could not resolve numeric ID for slug: ${id}`,
      );
      return {
        success: false,
        message: "Product not found",
        data: null,
      };
    }

    const response = await userSecuredApi.get(`/products/${numericId}`);
    if (typeof window !== "undefined" && response?.data) {
      const data =
        response.data?.data || response.data?.product || response.data;
      if (data?.id) {
        localStorage.setItem("last_product_id", String(data.id));
        sessionStorage.setItem("last_product_id", String(data.id));
        cacheProductSlugMapping(data);
      }
    }
    return response.data;
  } catch (error) {
    try {
      const numericId = await resolveNumericProductIdAsync(id);
      if (!numericId) {
        return {
          success: false,
          message: "Product not found",
          data: null,
        };
      }
      const response = await userPublicApi.get(`/products/${numericId}`);
      if (typeof window !== "undefined" && response?.data) {
        const data =
          response.data?.data || response.data?.product || response.data;
        if (data?.id) {
          localStorage.setItem("last_product_id", String(data.id));
          sessionStorage.setItem("last_product_id", String(data.id));
          cacheProductSlugMapping(data);
        }
      }
      return response.data;
    } catch (err) {
      throw error;
    }
  }
};

export const addProductAPI = async (data: any) => {
  try {
    const isFormData =
      typeof FormData !== "undefined" && data instanceof FormData;
    const response = await userSecuredApi.post("/products/add", data, {
      headers: isFormData
        ? { "Content-Type": "multipart/form-data" }
        : undefined,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateProductStatusAPI = async (
  id: number | string,
  isActive: boolean,
) => {
  try {
    const numericId = resolveProductId(id);
    const response = await userSecuredApi.patch(
      `/products/${numericId}/status`,
      { isActive },
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateProductAPI = async (id: number | string, data: any) => {
  try {
    const numericId = resolveProductId(id);
    const isFormData =
      typeof FormData !== "undefined" && data instanceof FormData;
    const response = await userSecuredApi.patch(
      `/products/${numericId}`,
      data,
      {
        headers: isFormData
          ? { "Content-Type": "multipart/form-data" }
          : undefined,
      },
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteProductAPI = async (id: number | string) => {
  try {
    const numericId = resolveProductId(id);
    const response = await userSecuredApi.delete(`/products/${numericId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
