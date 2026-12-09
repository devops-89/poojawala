"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { getProductInitials } from "@/utils/helpers";
import React from "react";
import { Box, Typography, Button, Paper, IconButton } from "@mui/material";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { CartItem } from "@/stores/cartStore";

interface CartItemsListProps {
  items: CartItem[];
  totalItemsCount: number;
  onQuantityChange: (itemId: string | number, newQty: number) => void;
  onRemoveItem: (itemId: string | number, title?: string) => void;
  onPromptClearCart: () => void;
}

function CartItemMedia({ src, title }: { src?: string; title?: string }) {
  const [imgError, setImgError] = React.useState(false);
  const initials = getProductInitials(title || "");
  const isLogo = !src || src.includes("1Poojalogo") || src.includes("logo");

  if (isLogo || imgError) {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          background: "linear-gradient(135deg, #FFF0E6 0%, #FFE2D1 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          userSelect: "none",
        }}
      >
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            fontSize: "16px",
            color: COLORS.PRIMARY,
          }}
        >
          {initials}
        </Typography>
      </Box>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      onError={() => setImgError(true)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  );
}

export default function CartItemsList({
  items,
  totalItemsCount,
  onQuantityChange,
  onRemoveItem,
  onPromptClearCart,
}: CartItemsListProps) {
  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2.5,
        }}
      >
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            fontSize: "13px",
            letterSpacing: "1.2px",
            color: "#2C1810",
            textTransform: "uppercase",
          }}
        >
          YOUR ITEMS ({totalItemsCount})
        </Typography>

        <Button
          size="small"
          onClick={onPromptClearCart}
          startIcon={<DeleteOutlinedIcon fontSize="small" />}
          sx={{
            color: "#8C7A70",
            fontSize: "13px",
            fontFamily: FONTS.OUTFIT,
            textTransform: "none",
            "&:hover": { color: "#d32f2f", bgcolor: "transparent" },
          }}
        >
          Clear Cart
        </Button>
      </Box>

      {/* Items Array */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: { xs: 1.75, sm: 2.25 },
        }}
      >
        {items.map((item) => {
          const itemTotal = item.price * item.quantity;
          const unitLabel = (() => {
            const price = item.price;
            const pUnit = (item.pricingUnit || item.unitString || "").trim();
            let qtyVal = item.unitQuantity || item.packQuantity;
            if (!qtyVal) {
              const upperUnit = pUnit.toUpperCase();
              if (
                upperUnit === "GRAM" ||
                upperUnit === "GM" ||
                upperUnit === "G"
              ) {
                qtyVal = 500;
              } else {
                qtyVal = 1;
              }
            }
            const cleanUnit = pUnit ? pUnit.toUpperCase() : "PIECE";
            return `₹${price} per ${qtyVal} ${cleanUnit}`;
          })();

          const quantityControls = (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: { xs: 1, sm: 1.5 },
              }}
            >
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  bgcolor: "#FAF4EE",
                  border: "1px solid #EADCCF",
                  borderRadius: "10px",
                  px: { xs: 0.6, sm: 0.8 },
                  py: { xs: 0.25, sm: 0.4 },
                }}
              >
                <IconButton
                  size="small"
                  onClick={() => onQuantityChange(item.id, item.quantity - 1)}
                  sx={{
                    p: 0.35,
                    color: "#64534A",
                    "&:hover": { bgcolor: "#EADCCF" },
                  }}
                >
                  <RemoveIcon sx={{ fontSize: 15 }} />
                </IconButton>

                <Typography
                  sx={{
                    px: { xs: 1.1, sm: 1.4 },
                    fontWeight: 800,
                    fontSize: { xs: "13.5px", sm: "14px" },
                    color: "#2C1810",
                    fontFamily: FONTS.OUTFIT,
                    minWidth: 22,
                    textAlign: "center",
                  }}
                >
                  {item.quantity}
                </Typography>

                <IconButton
                  size="small"
                  onClick={() => onQuantityChange(item.id, item.quantity + 1)}
                  sx={{
                    p: 0.35,
                    color: COLORS.PRIMARY,
                    "&:hover": { bgcolor: "#FFF0E6" },
                  }}
                >
                  <AddIcon sx={{ fontSize: 15 }} />
                </IconButton>
              </Box>

              <IconButton
                size="small"
                onClick={() =>
                  onRemoveItem(item.id, item.title || item.name || "item")
                }
                sx={{
                  color: "#8C7A70",
                  p: { xs: 0.65, sm: 0.8 },
                  borderRadius: "8px",
                  transition: "all 0.2s ease",
                  "&:hover": { color: "#d32f2f", bgcolor: "#FFEEEB" },
                }}
                title="Remove Item"
              >
                <DeleteOutlinedIcon sx={{ fontSize: 19 }} />
              </IconButton>
            </Box>
          );

          const priceBlock = (
            <Box sx={{ textAlign: "right", flexShrink: 0 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  color: "#2C1810",
                  fontSize: { xs: "18px", sm: "22px" },
                  lineHeight: 1.2,
                }}
              >
                ₹{itemTotal.toLocaleString("en-IN")}
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  color: "#8C7A70",
                  fontSize: { xs: "11px", sm: "12px" },
                  mt: 0.35,
                }}
              >
                {unitLabel}
              </Typography>
            </Box>
          );

          return (
            <Paper
              key={item.id}
              elevation={0}
              sx={{
                p: { xs: 1.75, sm: 2.5 },
                bgcolor: "white",
                border: "1px solid #EADCCF",
                borderRadius: { xs: "16px", sm: "20px" },
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                gap: { xs: 1.5, sm: 2.5 },
                alignItems: { xs: "stretch", sm: "center" },
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  boxShadow: "0 8px 24px rgba(44, 24, 16, 0.06)",
                  borderColor: "#D9C3B0",
                },
              }}
            >
              {/* Top Row on Mobile / Left+Center on Desktop */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: { xs: 1.5, sm: 2.5 },
                  flex: 1,
                  minWidth: 0,
                }}
              >
                {/* Image Thumbnail */}
                <Box
                  sx={{
                    width: { xs: 70, sm: 92 },
                    height: { xs: 70, sm: 92 },
                    borderRadius: "14px",
                    bgcolor: "#FAF4EE",
                    overflow: "hidden",
                    flexShrink: 0,
                    position: "relative",
                    border: "1px solid #F0E2D6",
                  }}
                >
                  <CartItemMedia src={item.image} title={item.title} />
                </Box>

                {/* Product Content Details */}
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      color: "#2C1810",
                      fontSize: { xs: "15.5px", sm: "17.5px" },
                      lineHeight: 1.25,
                      mb: 0.4,
                    }}
                  >
                    {item.title}
                  </Typography>

                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      color: "#64534A",
                      fontSize: { xs: "12.5px", sm: "13px" },
                      mb: { xs: 0, sm: 1.5 },
                      display: "-webkit-box",
                      WebkitLineClamp: { xs: 2, sm: 1 },
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {item.description ||
                      "Handcrafted sacred item for authentic pooja ceremonies."}
                  </Typography>

                  <Box sx={{ display: { xs: "none", sm: "block" } }}>
                    {quantityControls}
                  </Box>
                </Box>
              </Box>

              <Box
                sx={{
                  display: { xs: "none", sm: "block" },
                  alignSelf: "flex-start",
                }}
              >
                {priceBlock}
              </Box>

              {/* Mobile Bottom Row: Stepper + Remove (Left) & Total Price (Right) */}
              <Box
                sx={{
                  display: { xs: "flex", sm: "none" },
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.25,
                  pt: 1.25,
                  borderTop: "1px dashed #EFE6D5",
                }}
              >
                {quantityControls}
                {priceBlock}
              </Box>
            </Paper>
          );
        })}
      </Box>
    </Box>
  );
}
