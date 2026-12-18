"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import CheckCircleIconComponent from "@mui/icons-material/CheckCircle";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  checkoutCartAPI,
  clearCartAPI,
  deleteCartItemAPI,
  updateCartItemQuantityAPI,
} from "@/api/cartControllers";
import {
  deleteCustomerAddressAPI,
  getCustomerAddressesAPI,
} from "@/api/userControllers";
import { useCartStore } from "@/stores/cartStore";
import { useSnackbarStore } from "@/stores/snackbarStore";

import AddAddressModal from "@/components/widgets/AddAddressModal";
import ConfirmDeleteDialog from "@/components/widgets/ConfirmDeleteDialog";
import CartBottomFeatureStrip from "./CartBottomFeatureStrip";
import CartHeader from "./CartHeader";
import CartItemsList from "./CartItemsList";
import CartOrderSummary from "./CartOrderSummary";
import CartPaymentSection from "./CartPaymentSection";
import SavedAddressesSection from "./SavedAddressesSection";

import { CustomerAddress } from "@/utils/types";
export type { CustomerAddress };

export default function CustomerCartContent() {
  const router = useRouter();
  const showSnackbar = useSnackbarStore((state) => state.showSnackbar);

  const items = useCartStore((state) => state.items);
  const setCartFromApi = useCartStore((state) => state.setCartFromApi);
  const fetchCartFromApi = useCartStore((state) => state.fetchCartFromApi);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const getTotalPrice = useCartStore((state) => state.getTotalPrice);
  const getTotalItems = useCartStore((state) => state.getTotalItems);

  // Address state
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | number>(
    "",
  );
  const [addressLoading, setAddressLoading] = useState(true);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [addressToDelete, setAddressToDelete] =
    useState<CustomerAddress | null>(null);
  const [isDeletingAddress, setIsDeletingAddress] = useState(false);

  // Confirmation Modal state
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    type: "remove" | "clear";
    itemId?: string | number;
    itemTitle?: string;
  }>({
    open: false,
    type: "remove",
  });

  // Payment method selection: razorpay or cod
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">(
    "razorpay",
  );
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [orderSuccessOpen, setOrderSuccessOpen] = useState(false);

  // Fetch addresses from API
  const fetchAddresses = async () => {
    setAddressLoading(true);
    try {
      const res = await getCustomerAddressesAPI();
      let rawAddresses: any[] = [];

      if (res) {
        if (res.data) {
          if (Array.isArray(res.data.data)) {
            rawAddresses = res.data.data;
          } else if (Array.isArray(res.data)) {
            rawAddresses = res.data;
          } else if (res.data.addresses && Array.isArray(res.data.addresses)) {
            rawAddresses = res.data.addresses;
          }
        } else if (Array.isArray(res)) {
          rawAddresses = res;
        }
      }

      if (rawAddresses && rawAddresses.length > 0) {
        const formatted: CustomerAddress[] = rawAddresses.map(
          (a: any, idx: number) => ({
            id: a.id || idx + 1,
            addressLabel: a.addressLabel || a.venueType || "Address",
            fullAddress:
              a.fullAddress ||
              a.addressLine1 ||
              a.street ||
              `${a.city || ""}, ${a.state || ""}`,
            city: a.city || "",
            state: a.state || "",
            pincode: a.pincode || a.zipCode || "",
            venueType: a.venueType || "HOME",
            latitude: a.latitude || "0",
            longitude: a.longitude || "0",
            isDefault: Boolean(a.isDefault),
          }),
        );

        setAddresses(formatted);
        const existingSelection = formatted.find(
          (a) => String(a.id) === String(selectedAddressId),
        );
        const defaultAddr =
          existingSelection ||
          formatted.find((a) => a.isDefault) ||
          formatted[0];
        setSelectedAddressId(defaultAddr ? defaultAddr.id : "");
      } else {
        setAddresses([]);
        setSelectedAddressId("");
      }
    } catch (err) {
      console.error("Failed to fetch customer addresses:", err);
      // Fallback in dev if unauthenticated
      const fallbackAddresses: CustomerAddress[] = [
        {
          id: 27,
          addressLabel: "Office",
          fullAddress:
            "Chijarsi, Noida, Dadri, Gautam Buddha Nagar, Uttar Pradesh, 201014, India",
          city: "Noida",
          state: "Uttar Pradesh",
          pincode: "201014",
          isDefault: true,
        },
        {
          id: 10,
          addressLabel: "Home",
          fullAddress: "Shri Kashi Vishwanath Temple, Lahori Tola, Varanasi",
          city: "Varanasi",
          state: "Uttar Pradesh",
          pincode: "221001",
          isDefault: false,
        },
      ];
      setAddresses(fallbackAddresses);
      setSelectedAddressId(fallbackAddresses[0].id);
    } finally {
      setAddressLoading(false);
    }
  };

  useEffect(() => {
    fetchCartFromApi();
    fetchAddresses();
  }, [fetchCartFromApi]);

  const rawSubtotal = getTotalPrice();
  const totalItemsCount = getTotalItems();
  const finalTotal = rawSubtotal;

  const handleQuantityChange = async (
    itemId: string | number,
    newQty: number,
  ) => {
    if (newQty <= 0) {
      const targetItem = items.find((i) => String(i.id) === String(itemId));
      setConfirmModal({
        open: true,
        type: "remove",
        itemId,
        itemTitle: targetItem?.title || "this product",
      });
      return;
    }

    updateQuantity(itemId, newQty);
    try {
      const res = await updateCartItemQuantityAPI(itemId, newQty);
      setCartFromApi(res);
      showSnackbar("Cart updated successfully", "success");
    } catch (err) {
      console.error("Failed to update cart quantity:", err);
      fetchCartFromApi();
      showSnackbar("Failed to update quantity", "error");
    }
  };

  const promptRemoveItem = (itemId: string | number, title?: string) => {
    setConfirmModal({
      open: true,
      type: "remove",
      itemId,
      itemTitle: title || "this product",
    });
  };

  const promptClearCart = () => {
    setConfirmModal({
      open: true,
      type: "clear",
    });
  };

  const handleConfirmAction = async () => {
    const { type, itemId, itemTitle } = confirmModal;
    setConfirmModal({ open: false, type: "remove" });

    if (type === "remove" && itemId) {
      removeItem(itemId);
      try {
        const res = await deleteCartItemAPI(itemId);
        setCartFromApi(res);
        showSnackbar(`Removed "${itemTitle || "product"}" from cart`, "info");
      } catch (err) {
        console.error("Failed to delete cart item:", err);
        fetchCartFromApi();
        showSnackbar("Failed to remove product from cart", "error");
      }
    } else if (type === "clear") {
      clearCart();
      try {
        const res = await clearCartAPI();
        setCartFromApi(res);
        showSnackbar("Cart cleared successfully", "info");
      } catch (err) {
        console.error("Failed to clear cart:", err);
        fetchCartFromApi();
        showSnackbar("Failed to clear cart", "error");
      }
    }
  };

  const handleConfirmDeleteAddress = async () => {
    if (!addressToDelete) return;
    setIsDeletingAddress(true);
    try {
      await deleteCustomerAddressAPI(addressToDelete.id);
      const remaining = addresses.filter(
        (a) => String(a.id) !== String(addressToDelete.id),
      );
      setAddresses(remaining);
      if (String(selectedAddressId) === String(addressToDelete.id)) {
        const nextDefault = remaining.find((a) => a.isDefault) || remaining[0];
        setSelectedAddressId(nextDefault ? nextDefault.id : "");
      }
      showSnackbar("Address deleted successfully", "success");
      setAddressToDelete(null);
    } catch (error: any) {
      console.error("Failed to delete address:", error);
      showSnackbar(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete address. Please try again.",
        "error",
      );
    } finally {
      setIsDeletingAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      showSnackbar("Your cart is empty", "error");
      return;
    }

    if (!selectedAddressId) {
      showSnackbar("Please select a delivery address", "error");
      return;
    }

    setIsSubmittingOrder(true);
    try {
      const res = await checkoutCartAPI(selectedAddressId);

      const checkoutData = res?.data?.data || res?.data || res;
      const paymentUrl = checkoutData?.paymentUrl;

      if (paymentUrl) {
        showSnackbar(
          "Checkout initiated! Redirecting to payment...",
          "success",
        );
        window.location.href = paymentUrl;
      } else {
        showSnackbar(
          res?.message || "Checkout initiated successfully",
          "success",
        );
        clearCart();
        setOrderSuccessOpen(true);
      }
    } catch (err: any) {
      console.error("Cart checkout failed:", err);
      showSnackbar(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to initiate checkout. Please try again.",
        "error",
      );
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <Box
      sx={{
        bgcolor: "#ffffff",
        color: "#2C1810",
        pt: { xs: 0.5, md: 1 },
        pb: { xs: 2, md: 4 },
      }}
    >
      <Box sx={{ width: "100%" }}>
        {/* Header Section */}
        <CartHeader />

        {/* Saved Addresses Section (only shown when cart has items) */}
        {items.length > 0 && (
          <SavedAddressesSection
            addresses={addresses}
            selectedAddressId={selectedAddressId}
            onSelectAddress={(id) => setSelectedAddressId(id)}
            onOpenAddModal={() => setAddressModalOpen(true)}
            onDeleteAddress={(addr) => setAddressToDelete(addr)}
            loading={addressLoading}
          />
        )}

        {/* Content Body Grid */}
        {items.length === 0 ? (
          /* Empty Cart State */
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, sm: 6 },
              bgcolor: "white",
              border: "1px solid #EADCCF",
              borderRadius: "24px",
              textAlign: "center",
              maxWidth: 600,
              mx: "auto",
              my: { xs: 2, sm: 4 },
            }}
          >
            <Box
              sx={{
                width: 100,
                height: 100,
                borderRadius: "50%",
                bgcolor: "#FAF4EE",
                border: "2px dashed #C84B16",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: COLORS.PRIMARY,
                mx: "auto",
                mb: 3,
              }}
            >
              <ShoppingBagOutlinedIcon sx={{ fontSize: 50 }} />
            </Box>
            <Typography
              variant="h5"
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                color: "#2C1810",
                mb: 1.5,
              }}
            >
              Your Sacred Cart is Empty
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.PRIMARY,
                color: "#64534A",
                fontSize: "15px",
                maxWidth: 400,
                mx: "auto",
                mb: 4,
              }}
            >
              Add authentic pooja samagri, brass diyas, and sacred ritual kits
              to prepare for your ceremony.
            </Typography>
            <Button
              onClick={() => router.push("/customer/products")}
              variant="contained"
              sx={{
                bgcolor: COLORS.PRIMARY,
                color: "white",
                borderRadius: "12px",
                px: 3.5,
                py: 1.2,
                fontWeight: 700,
                fontSize: "14.5px",
                textTransform: "none",
                boxShadow: "0 6px 20px rgba(255, 98, 0, 0.3)",
                "&:hover": { bgcolor: "#E05600" },
              }}
            >
              Explore Pooja Products
            </Button>
          </Paper>
        ) : (
          /* Main 2-Column Cart & Checkout View */
          <Grid container spacing={{ xs: 2.5, md: 3.5 }}>
            {/* LEFT COLUMN: Items List */}
            <Grid size={{ xs: 12, md: 7, lg: 7.5 }}>
              <CartItemsList
                items={items}
                totalItemsCount={totalItemsCount}
                onQuantityChange={handleQuantityChange}
                onRemoveItem={promptRemoveItem}
                onPromptClearCart={promptClearCart}
              />
            </Grid>

            {/* RIGHT COLUMN: Order Summary & Payment */}
            <Grid size={{ xs: 12, md: 5, lg: 4.5 }}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: { xs: 2.25, sm: 3 },
                  position: { md: "sticky" },
                  top: { md: 100 },
                }}
              >
                <CartOrderSummary
                  totalItemsCount={totalItemsCount}
                  rawSubtotal={rawSubtotal}
                  finalTotal={finalTotal}
                />

                <CartPaymentSection
                  paymentMethod={paymentMethod}
                  onChangePaymentMethod={setPaymentMethod}
                  onPlaceOrder={handlePlaceOrder}
                  isSubmittingOrder={isSubmittingOrder}
                  isCartEmpty={items.length === 0}
                  finalTotal={finalTotal}
                />
              </Box>
            </Grid>
          </Grid>
        )}
      </Box>

      {/* BOTTOM FEATURE STRIP BANNER */}
      <CartBottomFeatureStrip />

      {/* REUSABLE ADD ADDRESS MODAL */}
      <AddAddressModal
        open={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        onSuccess={() => fetchAddresses()}
      />

      {/* Confirmation Dialog for Deleting Saved Address */}
      <ConfirmDeleteDialog
        open={Boolean(addressToDelete)}
        title="Delete Saved Address"
        itemName={addressToDelete?.addressLabel || "this address"}
        customMessage={
          <>
            Are you sure you want to permanently delete{" "}
            <strong>{addressToDelete?.addressLabel || "this address"}</strong>?
            {addressToDelete?.fullAddress && (
              <Box
                component="span"
                sx={{
                  fontSize: "12.5px",
                  color: "#6B7280",
                  display: "block",
                  mt: 0.75,
                }}
              >
                {addressToDelete.fullAddress}
              </Box>
            )}
          </>
        }
        onClose={() => !isDeletingAddress && setAddressToDelete(null)}
        onConfirm={handleConfirmDeleteAddress}
        loading={isDeletingAddress}
      />

      {/* Confirmation Dialog for Remove / Clear */}
      <Dialog
        open={confirmModal.open}
        onClose={() => setConfirmModal({ ...confirmModal, open: false })}
        slotProps={{
          paper: {
            sx: {
              borderRadius: "18px",
              p: { xs: 0.75, sm: 1.25 },
              maxWidth: 380,
              width: "90%",
              border: "1.5px solid #EFE6D5",
              boxShadow: "0 16px 40px rgba(44, 24, 16, 0.16)",
              outline: "none",
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            color: "#2C1810",
            fontSize: { xs: "17px", sm: "18px" },
            px: 2.25,
            pt: 2,
            pb: 0.75,
          }}
        >
          {confirmModal.type === "clear"
            ? "Clear Entire Cart?"
            : "Remove Product?"}
        </DialogTitle>

        <DialogContent sx={{ px: 2.25, py: 0.5 }}>
          <DialogContentText
            component="div"
            sx={{
              fontFamily: FONTS.PRIMARY,
              color: "#64534A",
              fontSize: "13.5px",
              lineHeight: 1.5,
            }}
          >
            {confirmModal.type === "clear"
              ? "Are you sure you want to clear all sacred items from your cart?"
              : `Are you sure you want to remove "${confirmModal.itemTitle || "this item"}" from your cart?`}
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ px: 2.25, pt: 1.5, pb: 2, gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => setConfirmModal({ ...confirmModal, open: false })}
            sx={{
              color: "#64534A",
              borderColor: "#E2D5C8",
              fontFamily: FONTS.OUTFIT,
              fontWeight: 600,
              fontSize: "13px",
              textTransform: "none",
              borderRadius: "10px",
              height: "36px",
              px: 2,
              flex: { xs: 1, sm: "0 0 auto" },
              "&:hover": { bgcolor: "#FAF7F4", borderColor: "#C8B8A8" },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmAction}
            variant="contained"
            sx={{
              bgcolor: "#E11D48",
              color: "white",
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "13px",
              textTransform: "none",
              borderRadius: "10px",
              height: "36px",
              px: 2.25,
              flex: { xs: 1, sm: "0 0 auto" },
              boxShadow: "0 4px 12px rgba(225, 29, 72, 0.22)",
              "&:hover": { bgcolor: "#BE123C" },
            }}
          >
            {confirmModal.type === "clear" ? "Clear Cart" : "Remove"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Order Placed Success Modal */}
      <Dialog
        open={orderSuccessOpen}
        onClose={() => {
          setOrderSuccessOpen(false);
          router.push("/customer/products");
        }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: "24px",
              p: 3,
              maxWidth: 460,
              textAlign: "center",
              outline: "none",
            },
          },
        }}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: "50%",
            bgcolor: "#E8F5E9",
            color: "#2E7D32",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 2,
          }}
        >
          <CheckCircleIconComponent sx={{ fontSize: 50 }} />
        </Box>

        <Typography
          variant="h5"
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            color: "#2C1810",
            mb: 1,
          }}
        >
          Sacred Order Placed!
        </Typography>

        <Typography
          sx={{
            fontFamily: FONTS.PRIMARY,
            color: "#64534A",
            fontSize: "14px",
            mb: 3,
          }}
        >
          May divine blessings be with you! Your order has been placed
          successfully and your sacred pooja samagri is being packed with utmost
          purity.
        </Typography>

        <Button
          fullWidth
          variant="contained"
          onClick={() => {
            setOrderSuccessOpen(false);
            router.push("/customer/products");
          }}
          sx={{
            bgcolor: COLORS.PRIMARY,
            color: "white",
            py: 1.5,
            borderRadius: "12px",
            fontWeight: 700,
            fontSize: "15px",
            textTransform: "none",
            "&:hover": { bgcolor: "#E05600" },
          }}
        >
          Back to Pooja Samagri
        </Button>
      </Dialog>
    </Box>
  );
}
