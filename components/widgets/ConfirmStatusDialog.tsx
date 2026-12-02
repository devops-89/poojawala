"use client";

import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import React from "react";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

interface ConfirmStatusDialogProps {
  open: boolean;
  title?: string;
  itemName?: string;
  newStatus?: string;
  customMessage?: React.ReactNode;
  onClose: () => void;
  onConfirm: () => void;
  loading?: boolean;
}

export default function ConfirmStatusDialog({
  open,
  title = "Confirm Status Change",
  itemName,
  newStatus,
  customMessage,
  onClose,
  onConfirm,
  loading = false,
}: ConfirmStatusDialogProps) {
  const lastPropsRef = React.useRef({
    title,
    itemName,
    newStatus,
    customMessage,
  });

  if (open) {
    lastPropsRef.current = {
      title,
      itemName,
      newStatus,
      customMessage,
    };
  }

  const activeTitle = open ? title : lastPropsRef.current.title;
  const activeItemName = open ? itemName : lastPropsRef.current.itemName;
  const activeNewStatus = open ? newStatus : lastPropsRef.current.newStatus;
  const activeCustomMessage = open
    ? customMessage
    : lastPropsRef.current.customMessage;

  const formattedStatus = activeNewStatus
    ? activeNewStatus.replace(/_/g, " ").toUpperCase()
    : undefined;

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      disableScrollLock
      sx={{
        "& .MuiDialog-paper": {
          borderRadius: "16px",
          border: "1px solid #EFEAE3",
          overflow: "hidden",
          boxShadow: "0 20px 50px rgba(44, 24, 16, 0.16)",
          width: { xs: "calc(100% - 24px)", sm: "100%" },
          m: { xs: 1.5, sm: "auto" },
          outline: "none !important",
          "&:focus, &:focus-visible": {
            outline: "none !important",
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          bgcolor: "#FAF4EE",
          borderBottom: "1px solid #F0ECE4",
          py: { xs: 1.5, sm: 1.75 },
          px: { xs: 2, sm: 2.5 },
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
        }}
      >
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}
        >
          <Box
            sx={{
              width: { xs: 32, sm: 34 },
              height: { xs: 32, sm: 34 },
              borderRadius: "10px",
              bgcolor: "#ffedd5",
              color: COLORS.BRAND_ORANGE,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <SwapHorizIcon sx={{ fontSize: { xs: 18, sm: 20 } }} />
          </Box>
          <Box
            component="span"
            sx={{
              fontFamily: FONTS.OUTFIT_ONLY,
              fontWeight: 700,
              fontSize: { xs: "16px", sm: "18px" },
              lineHeight: 1.25,
              color: COLORS.SLATE_DARK,
              wordBreak: "break-word",
            }}
          >
            {activeTitle}
          </Box>
        </Box>

        <IconButton
          onClick={onClose}
          disabled={loading}
          size="small"
          aria-label="Close dialog"
          sx={{
            width: 30,
            height: 30,
            borderRadius: "8px",
            bgcolor: "#ffffff",
            border: "1px solid #E2E8F0",
            color: COLORS.SLATE_MUTED,
            flexShrink: 0,
            "&:hover": {
              bgcolor: "#f8fafc",
              color: COLORS.SLATE_DARK,
            },
          }}
        >
          <CloseIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          p: { xs: 2, sm: 2.5 },
          pt: { xs: "18px !important", sm: "22px !important" },
          bgcolor: "#ffffff",
        }}
      >
        <DialogContentText
          component="div"
          sx={{
            fontFamily: FONTS.OUTFIT_ONLY,
            fontSize: { xs: "13.5px", sm: "14.5px" },
            lineHeight: 1.6,
            color: "#475569",
          }}
        >
          {activeCustomMessage ? (
            activeCustomMessage
          ) : (
            <>
              Are you sure you want to change status of{" "}
              {activeItemName ? (
                <strong style={{ color: COLORS.SLATE_DARK }}>
                  &quot;{activeItemName}&quot;
                </strong>
              ) : (
                "this item"
              )}{" "}
              to{" "}
              {formattedStatus ? (
                <strong style={{ color: COLORS.SLATE_DARK }}>
                  {formattedStatus}
                </strong>
              ) : (
                "the selected status"
              )}
              ?
            </>
          )}
        </DialogContentText>
      </DialogContent>

      <DialogActions
        sx={{
          bgcolor: "#FAF4EE",
          borderTop: "1px solid #F0ECE4",
          px: { xs: 2, sm: 2.5 },
          py: { xs: 1.4, sm: 1.6 },
          gap: 1,
        }}
      >
        <Button
          onClick={onClose}
          disabled={loading}
          variant="outlined"
          sx={{
            height: { xs: 34, sm: 36 },
            px: { xs: 2, sm: 2.25 },
            color: COLORS.SLATE_MUTED,
            borderColor: "#cbd5e1",
            bgcolor: "#ffffff",
            fontFamily: FONTS.OUTFIT_ONLY,
            fontSize: { xs: "13px", sm: "13.5px" },
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "8px",
            "&:hover": {
              borderColor: "#94a3b8",
              bgcolor: "#f8fafc",
            },
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          disabled={loading}
          variant="contained"
          startIcon={
            loading ? <CircularProgress size={15} color="inherit" /> : null
          }
          sx={{
            height: { xs: 34, sm: 36 },
            px: { xs: 2.25, sm: 2.5 },
            bgcolor: COLORS.BRAND_ORANGE,
            color: COLORS.WHITE,
            fontFamily: FONTS.OUTFIT_ONLY,
            fontSize: { xs: "13px", sm: "13.5px" },
            textTransform: "none",
            borderRadius: "8px",
            fontWeight: 600,
            boxShadow: "none",
            "&:hover": {
              bgcolor: COLORS.PRIMARY_DARK,
              boxShadow: "none",
            },
          }}
        >
          {loading ? "Updating..." : "Confirm"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
