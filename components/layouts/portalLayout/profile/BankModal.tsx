"use client";

import React from "react";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { allowOnlyLettersOnKeyDown, sanitizeLettersOnly } from "@/utils/helpers";

const modalFieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    bgcolor: "#FFFFFF",
    minHeight: { xs: "40px", sm: "42px" },
    "& fieldset": { borderColor: "#EFE6D5" },
    "&:hover fieldset": { borderColor: "#FFD4BC" },
    "&.Mui-focused fieldset": { borderColor: COLORS.PRIMARY },
    "&.MuiInputBase-sizeSmall": {
      py: "4px",
      px: "8px",
    },
  },
  "& .MuiInputBase-input, & .MuiOutlinedInput-input": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    py: { xs: "8px", sm: "9px" },
  },
  "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus, & input:-webkit-autofill:active": {
    WebkitBoxShadow: "0 0 0 1000px #FFFFFF inset !important",
    WebkitTextFillColor: "#1e293b !important",
    caretColor: "#1e293b",
    transition: "background-color 50000s ease-in-out 0s",
  },
  "& .MuiInputLabel-root": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    "&.Mui-focused": { color: COLORS.PRIMARY },
    "&.MuiInputLabel-shrink": {
      fontSize: { xs: "11px", sm: "12px" },
    },
  },
  "& .MuiFormHelperText-root": {
    fontFamily: FONTS.OUTFIT,
    fontSize: "11px",
    mx: 0.5,
    mt: 0.3,
  },
};

interface BankModalProps {
  open: boolean;
  onClose: () => void;
  selectedBankId: number | string | null;
  bankForm: {
    id?: number | string | null;
    paymentMethod: string;
    accountHolderName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    accountType: string;
    upiId: string;
    isPrimary: boolean;
  };
  setBankForm: React.Dispatch<React.SetStateAction<any>>;
  onSaveBank: () => void;
  savingBank: boolean;
}

export const BankModal: React.FC<BankModalProps> = ({
  open,
  onClose,
  selectedBankId,
  bankForm,
  setBankForm,
  onSaveBank,
  savingBank,
}) => {

  const isEdit = Boolean(selectedBankId || bankForm?.id);
  const initialBankRef = React.useRef<any>(null);

  React.useEffect(() => {
    if (open) {
      initialBankRef.current = {
        paymentMethod: bankForm?.paymentMethod || "BANK",
        accountHolderName: bankForm?.accountHolderName || "",
        accountNumber: bankForm?.accountNumber || "",
        ifscCode: bankForm?.ifscCode || "",
        bankName: bankForm?.bankName || "",
        accountType: bankForm?.accountType || "SAVINGS",
        upiId: bankForm?.upiId || "",
        isPrimary: Boolean(bankForm?.isPrimary),
      };
    }
  }, [open, selectedBankId]);

  const isBankDirty = React.useMemo(() => {
    const currentMethod = bankForm.paymentMethod || "BANK";
    const currentHolder = (bankForm.accountHolderName || "").trim();
    const currentAcc = (bankForm.accountNumber || "").trim();
    const currentIfsc = (bankForm.ifscCode || "").trim();
    const currentBankName = (bankForm.bankName || "").trim();
    const currentType = bankForm.accountType || "SAVINGS";
    const currentUpi = (bankForm.upiId || "").trim();
    const currentPrimary = Boolean(bankForm.isPrimary);

    if (!isEdit) {
      if (currentMethod === "UPI") {
        return Boolean(currentUpi);
      }
      return Boolean(currentHolder && currentAcc && currentIfsc && currentBankName);
    }

    const init = initialBankRef.current || {};
    return (
      currentMethod !== (init.paymentMethod || "BANK") ||
      currentHolder !== (init.accountHolderName || "").trim() ||
      currentAcc !== (init.accountNumber || "").trim() ||
      currentIfsc !== (init.ifscCode || "").trim() ||
      currentBankName !== (init.bankName || "").trim() ||
      currentType !== (init.accountType || "SAVINGS") ||
      currentUpi !== (init.upiId || "").trim() ||
      currentPrimary !== Boolean(init.isPrimary)
    );
  }, [isEdit, bankForm]);

  const isSaveDisabled = savingBank || !isBankDirty;


  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: { xs: "14px", sm: "18px" },
            border: "1.5px solid #FF9800",
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.2)",
            m: { xs: 1.5, sm: "auto" },
            width: { xs: "calc(100% - 24px)", sm: "auto" },
            maxHeight: "calc(100% - 32px)",
            bgcolor: "#FFFFFF",
            overflow: "hidden",
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          fontFamily: FONTS.OUTFIT,
          fontWeight: 800,
          color: "#2C1810",
          fontSize: { xs: "17px", sm: "19px" },
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          py: { xs: 1.5, sm: 1.8 },
          px: { xs: 2, sm: 2.5 },
          bgcolor: "#FAF4EE",
          borderBottom: "1px solid #EFE6D5",
        }}
      >
        {selectedBankId ? "Edit Bank Account" : "Add Bank Account"}
        <IconButton
          size="small"
          onClick={onClose}
          sx={{
            color: "#7C6A60",
            bgcolor: "#F5ECE3",
            p: 0.6,
            "&:hover": { bgcolor: "#EFE6D5", color: "#2C1810" },
          }}
        >
          <CloseIcon sx={{ fontSize: 17 }} />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: { xs: 2, sm: 2.5 }, pt: { xs: 2.5, sm: 3 } }}>
        <Box sx={{ mt: { xs: 0.5, sm: 1 }, mb: 2.5 }}>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: { xs: "13px", sm: "13.5px" },
              color: "#1e293b",
              mb: 1,
            }}
          >
            Select Payout Method
          </Typography>
          <RadioGroup
            row
            value={bankForm.paymentMethod}
            onChange={(e) =>
              setBankForm({ ...bankForm, paymentMethod: e.target.value })
            }
            sx={{ gap: { xs: 1, sm: 2 } }}
          >
            <FormControlLabel
              value="BANK"
              control={
                <Radio
                  size="small"
                  sx={{
                    color: "#cbd5e1",
                    "&.Mui-checked": { color: COLORS.PRIMARY },
                  }}
                />
              }
              label={
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 600,
                    fontSize: { xs: "13px", sm: "13.5px" },
                    color: "#1e293b",
                  }}
                >
                  Bank Account
                </Typography>
              }
            />
            <FormControlLabel
              value="UPI"
              control={
                <Radio
                  size="small"
                  sx={{
                    color: "#cbd5e1",
                    "&.Mui-checked": { color: COLORS.PRIMARY },
                  }}
                />
              }
              label={
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 600,
                    fontSize: { xs: "13px", sm: "13.5px" },
                    color: "#1e293b",
                  }}
                >
                  UPI ID
                </Typography>
              }
            />
          </RadioGroup>
        </Box>

        {bankForm.paymentMethod === "UPI" ? (
          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                label="UPI ID (e.g. mobile@upi, username@okaxis) *"
                value={bankForm.upiId}
                onChange={(e) =>
                  setBankForm({ ...bankForm, upiId: e.target.value.trim() })
                }
                sx={modalFieldSx}
              />
            </Grid>
          </Grid>
        ) : (
          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                label="Account Holder Name *"
                value={bankForm.accountHolderName}
                onKeyDown={allowOnlyLettersOnKeyDown}
                onChange={(e) =>
                  setBankForm({
                    ...bankForm,
                    accountHolderName: sanitizeLettersOnly(e.target.value),
                  })
                }
                sx={modalFieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Bank Name *"
                value={bankForm.bankName}
                onKeyDown={allowOnlyLettersOnKeyDown}
                onChange={(e) =>
                  setBankForm({ ...bankForm, bankName: sanitizeLettersOnly(e.target.value) })
                }
                sx={modalFieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Account Number *"
                value={bankForm.accountNumber}
                onKeyDown={(e) => {
                  if (
                    !/\d/.test(e.key) &&
                    !["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab", "Enter", "Home", "End"].includes(e.key) &&
                    !e.ctrlKey &&
                    !e.metaKey
                  ) {
                    e.preventDefault();
                  }
                }}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "").slice(0, 18);
                  setBankForm({ ...bankForm, accountNumber: val });
                }}
                slotProps={{ htmlInput: { maxLength: 18, inputMode: "numeric" } }}
                sx={modalFieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="IFSC Code *"
                value={bankForm.ifscCode}
                onKeyDown={(e) => {
                  if (
                    !/[a-zA-Z0-9]/.test(e.key) &&
                    !["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab", "Enter", "Home", "End"].includes(e.key) &&
                    !e.ctrlKey &&
                    !e.metaKey
                  ) {
                    e.preventDefault();
                  }
                }}
                onChange={(e) => {
                  const val = e.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "")
                    .slice(0, 11);
                  setBankForm({ ...bankForm, ifscCode: val });
                }}
                slotProps={{ htmlInput: { maxLength: 11 } }}
                sx={modalFieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Select
                fullWidth
                size="small"
                value={bankForm.accountType}
                onChange={(e) =>
                  setBankForm({ ...bankForm, accountType: e.target.value })
                }
                sx={{
                  ...modalFieldSx,
                  borderRadius: "12px",
                  bgcolor: "#FFFFFF",
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "12.5px", sm: "13.5px" },
                  "& fieldset": { borderColor: "#EFE6D5" },
                  "&:hover fieldset": { borderColor: "#FFD4BC" },
                  "&.Mui-focused fieldset": { borderColor: COLORS.PRIMARY },
                }}
              >
                <MenuItem value="SAVINGS">Savings Account</MenuItem>
                <MenuItem value="CURRENT">Current Account</MenuItem>
              </Select>
            </Grid>
          </Grid>
        )}

        <Box sx={{ mt: 2 }}>
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={bankForm.isPrimary}
                onChange={(e) =>
                  setBankForm({ ...bankForm, isPrimary: e.target.checked })
                }
                sx={{
                  color: "#cbd5e1",
                  "&.Mui-checked": { color: COLORS.PRIMARY },
                }}
              />
            }
            label={
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: { xs: "13px", sm: "13.5px" },
                  color: "#1e293b",
                }}
              >
                Set as primary payout account
              </Typography>
            }
          />
        </Box>
      </DialogContent>
      <DialogActions
        sx={{
          px: { xs: 2, sm: 2.5 },
          py: 1.5,
          bgcolor: "#FAF4EE",
          borderTop: "1px solid #EFE6D5",
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: 1.5,
          width: "100%",
        }}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            color: "#64748b",
            borderColor: "#cbd5e1",
            textTransform: "none",
            fontWeight: 600,
            fontFamily: FONTS.OUTFIT,
            borderRadius: "10px",
            height: { xs: "40px", sm: "38px" },
            width: { xs: "38%", sm: "auto" },
            fontSize: { xs: "13px", sm: "13.5px" },
            "&:hover": { borderColor: "#94a3b8", bgcolor: "#f8fafc" },
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={onSaveBank}
          variant="contained"
          disabled={isSaveDisabled}
          sx={{
            background: isSaveDisabled ? "#cbd5e1 !important" : `${COLORS.PRIMARY} !important`,
            cursor: isSaveDisabled ? "not-allowed !important" : "pointer",
            color: isSaveDisabled ? "#64748b !important" : "white !important",
            borderRadius: "10px",
            fontWeight: 700,
            fontFamily: FONTS.OUTFIT,
            fontSize: { xs: "13px", sm: "13.5px" },
            textTransform: "none",
            flex: { xs: 1, sm: "none" },
            px: 3,
            height: { xs: "40px", sm: "38px" },
            boxShadow: isSaveDisabled ? "none" : "0 4px 12px rgba(255, 98, 0, 0.25)",
            "&:hover": {
              background: isSaveDisabled ? "#cbd5e1 !important" : `${COLORS.PRIMARY_DARK} !important`,
            },
          }}
        >
          {savingBank ? "Saving..." : isEdit ? "Update Details" : "Save Details"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
