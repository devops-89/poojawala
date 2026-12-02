"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import {
  Avatar,
  Box,
  Card,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import React from "react";

export interface OrderItemsTableProps {
  itemsList: any[];
}

export default function OrderItemsTable({ itemsList }: OrderItemsTableProps) {
  const formatItemData = (item: any) => {
    const title =
      item.productNameSnapshot ||
      item.product?.name ||
      item.name ||
      "Pooja Product";

    const image =
      item.productImageSnapshot ||
      item.product?.imageUrl ||
      item.image ||
      "/images/productsHero.webp";

    const price = Number(
      item.unitPriceSnapshot || item.product?.price || item.price || 0
    );
    const qty = Number(item.quantity || 1);
    const total = Number(item.totalAmount || price * qty);
    const description = item.product?.description;

    return { title, image, price, qty, total, description };
  };

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5, md: 3 },
        borderRadius: { xs: "14px", sm: "16px" },
        border: "1px solid #EFEAE3",
        boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          mb: { xs: 2, sm: 2.5 },
          pb: { xs: 1.5, sm: 2 },
          borderBottom: "1px dashed #e2e8f0",
        }}
      >
        <Box
          sx={{
            p: { xs: 0.85, sm: 1 },
            borderRadius: "10px",
            backgroundColor: "#f0fdf4",
            display: "flex",
          }}
        >
          <ShoppingBagIcon sx={{ fontSize: { xs: 20, sm: 22 }, color: "#059669" }} />
        </Box>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            fontSize: { xs: "1rem", sm: "1.125rem" },
            color: "#0f172a",
            fontFamily: FONTS.OUTFIT,
          }}
        >
          Ordered Items ({itemsList.length})
        </Typography>
      </Box>

      {/* Mobile Items Cards */}
      <Box
        sx={{
          display: { xs: "flex", md: "none" },
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        {itemsList.map((item: any, idx: number) => {
          const { title, image, price, qty, total, description } =
            formatItemData(item);
          return (
            <Box
              key={item.id || idx}
              sx={{
                p: 1.5,
                borderRadius: "12px",
                border: "1px solid #F0ECE4",
                bgcolor: "#FAF8F5",
                display: "flex",
                flexDirection: "column",
                gap: 1.25,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Avatar
                  src={image}
                  variant="rounded"
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: "10px",
                    bgcolor: "#fff7ed",
                    border: "1px solid #E2E8F0",
                    flexShrink: 0,
                  }}
                />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: "14px",
                      color: "#0f172a",
                      fontFamily: FONTS.OUTFIT,
                      lineHeight: 1.3,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {title}
                  </Typography>
                  {description && (
                    <Typography
                      sx={{
                        color: "#64748b",
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "12px",
                        mt: 0.3,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {description}
                    </Typography>
                  )}
                </Box>
              </Box>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto 1fr",
                  alignItems: "center",
                  gap: 1,
                  pt: 1,
                  borderTop: "1px solid #EAE4DB",
                }}
              >
                <Box>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: "11px",
                      color: "#94a3b8",
                      fontWeight: 600,
                      textTransform: "uppercase",
                    }}
                  >
                    Unit Price
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "#334155",
                    }}
                  >
                    ₹{price.toFixed(2)}
                  </Typography>
                </Box>

                <Chip
                  label={`Qty: ${qty}`}
                  size="small"
                  sx={{
                    fontWeight: 700,
                    fontSize: "11.5px",
                    height: 24,
                    bgcolor: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    color: "#0f172a",
                    fontFamily: FONTS.OUTFIT,
                  }}
                />

                <Box sx={{ textAlign: "right" }}>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: "11px",
                      color: "#94a3b8",
                      fontWeight: 600,
                      textTransform: "uppercase",
                    }}
                  >
                    Total
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: "13.5px",
                      fontWeight: 700,
                      color: COLORS.PRIMARY,
                    }}
                  >
                    ₹{total.toFixed(2)}
                  </Typography>
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Desktop Items Table */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          display: { xs: "none", md: "block" },
          border: "1px solid #f1f5f9",
          borderRadius: 3,
        }}
      >
        <Table>
          <TableHead sx={{ bgcolor: "#f8fafc" }}>
            <TableRow>
              <TableCell
                sx={{
                  fontWeight: 700,
                  color: "#475569",
                  fontFamily: FONTS.OUTFIT,
                  width: "52%",
                }}
              >
                Product
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  fontWeight: 700,
                  color: "#475569",
                  fontFamily: FONTS.OUTFIT,
                  width: "16%",
                }}
              >
                Unit Price
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  fontWeight: 700,
                  color: "#475569",
                  fontFamily: FONTS.OUTFIT,
                  width: "14%",
                }}
              >
                Quantity
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  fontWeight: 700,
                  color: "#475569",
                  fontFamily: FONTS.OUTFIT,
                  width: "18%",
                }}
              >
                Total
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {itemsList.map((item: any, idx: number) => {
              const { title, image, price, qty, total, description } =
                formatItemData(item);

              return (
                <TableRow key={item.id || idx}>
                  <TableCell>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                      }}
                    >
                      <Avatar
                        src={image}
                        variant="rounded"
                        sx={{
                          width: 52,
                          height: 52,
                          borderRadius: 2,
                          bgcolor: "#fff7ed",
                          flexShrink: 0,
                        }}
                      />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{
                            fontWeight: 700,
                            color: "#0f172a",
                            fontFamily: FONTS.OUTFIT,
                          }}
                        >
                          {title}
                        </Typography>
                        {description && (
                          <Typography
                            variant="body2"
                            sx={{
                              color: "#64748b",
                              fontFamily: FONTS.OUTFIT,
                              fontSize: "0.8rem",
                              maxWidth: 440,
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                            }}
                          >
                            {description}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Typography
                      sx={{
                        fontWeight: 600,
                        color: "#334155",
                        fontFamily: FONTS.OUTFIT,
                      }}
                    >
                      ₹{price.toFixed(2)}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={qty}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        bgcolor: "#f1f5f9",
                        color: "#0f172a",
                        fontFamily: FONTS.OUTFIT,
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography
                      sx={{
                        fontWeight: 700,
                        color: COLORS.PRIMARY,
                        fontFamily: FONTS.OUTFIT,
                      }}
                    >
                      ₹{total.toFixed(2)}
                    </Typography>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
}
