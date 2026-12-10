"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
  Slider,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddressLocationButton from "@/components/widgets/addressModal/AddressLocationButton";
import AddressMapPreview from "@/components/widgets/addressModal/AddressMapPreview";
import { useAddressGeocoding } from "@/components/widgets/addressModal/useAddressGeocoding";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import {
  allowOnlyAddressCharsOnKeyDown,
  sanitizeAddressInput,
  allowOnlyAddressLabelCharsOnKeyDown,
  sanitizeAddressLabelInput,
  allowOnlyLettersOnKeyDown,
  sanitizeLettersOnly,
  sanitizePincodeInput,
  validateAddressPayload,
  AddressValidationErrors,
} from "@/utils/helpers";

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

interface AddressModalProps {
  open: boolean;
  onClose: () => void;
  selectedAddressId: number | string | null;
  addressForm: {
    id?: number | string | null;
    addressLabel: string;
    streetName: string;
    fullAddress: string;
    city: string;
    state: string;
    pincode: string;
    isDefault: boolean;
    latitude: string;
    longitude: string;
    serviceRadiusKm: number;
  };
  setAddressForm: React.Dispatch<React.SetStateAction<any>>;
  onSaveAddress: (updatedData?: any) => void;
  savingAddress: boolean;
  onFetchCurrentLocation: () => void;
  isFetchingLocation: boolean;
}

export const AddressModal: React.FC<AddressModalProps> = ({
  open,
  onClose,
  selectedAddressId,
  addressForm,
  setAddressForm,
  onSaveAddress,
  savingAddress,
  onFetchCurrentLocation,
  isFetchingLocation,
}) => {
  const [errors, setErrors] = useState<AddressValidationErrors>({});

  const {
    addressData,
    setAddressData,
    statusMessage,
    isSearchingGeo,
    mapContainerRef,
    fetchCurrentLocation,
    geoFromFields,
    handlePincodeChange,
    handleAddressInputChange,
    handleAddressInputBlur,
    pincodeError,
  } = useAddressGeocoding(open, addressForm);

  useEffect(() => {
    if (pincodeError) {
      setErrors((prev) => ({ ...prev, pincode: pincodeError }));
    } else {
      setErrors((prev) => {
        if (prev.pincode && prev.pincode.toLowerCase().includes("indian pincode")) {
          const next = { ...prev };
          delete next.pincode;
          return next;
        }
        return prev;
      });
    }
  }, [pincodeError]);

  // Clear errors when modal opens or closes
  useEffect(() => {
    if (!open) {
      setErrors({});
    }
  }, [open]);



  const isEdit = Boolean(selectedAddressId || addressForm?.id);
  const initialAddressRef = useRef<any>(null);

  useEffect(() => {
    if (open) {
      initialAddressRef.current = {
        addressLabel: sanitizeAddressLabelInput(addressForm?.addressLabel || ""),
        streetName: sanitizeAddressInput(addressForm?.streetName || ""),
        fullAddress: sanitizeAddressInput(addressForm?.fullAddress || ""),
        city: sanitizeLettersOnly(addressForm?.city || ""),
        state: sanitizeLettersOnly(addressForm?.state || ""),
        pincode: sanitizePincodeInput(addressForm?.pincode || ""),
        serviceRadiusKm: Number(addressForm?.serviceRadiusKm) || 10,
        isDefault: Boolean(addressForm?.isDefault),
        latitude: addressForm?.latitude ? String(addressForm.latitude) : "",
        longitude: addressForm?.longitude ? String(addressForm.longitude) : "",
      };
    }
  }, [open, selectedAddressId, addressForm?.id]);

  const isAddressDirty = useMemo(() => {
    const currentStreet = (addressData.streetName ?? addressForm?.streetName ?? "").trim();
    const currentLabel = (addressData.addressLabel || "").trim();
    const currentFull = (addressData.fullAddress || "").trim();
    const currentCity = (addressData.city || "").trim();
    const currentState = (addressData.state || "").trim();
    const currentPin = (addressData.pincode || "").trim();
    const currentRadius = Number(addressData.serviceRadiusKm) || 10;
    const currentDefault = Boolean(addressData.isDefault);
    const currentLat = addressData.latitude ? String(addressData.latitude).trim() : "";
    const currentLng = addressData.longitude ? String(addressData.longitude).trim() : "";

    if (!isEdit) {
      return Boolean(
        currentPin &&
        currentLabel &&
        currentCity &&
        currentState &&
        (currentFull || currentStreet)
      );
    }

    const init = initialAddressRef.current || {};
    return (
      currentLabel !== (init.addressLabel || "").trim() ||
      currentStreet !== (init.streetName || "").trim() ||
      currentFull !== (init.fullAddress || "").trim() ||
      currentCity !== (init.city || "").trim() ||
      currentState !== (init.state || "").trim() ||
      currentPin !== (init.pincode || "").trim() ||
      currentRadius !== (Number(init.serviceRadiusKm) || 10) ||
      currentDefault !== Boolean(init.isDefault) ||
      (currentLat && currentLat !== (init.latitude || "").trim()) ||
      (currentLng && currentLng !== (init.longitude || "").trim())
    );
  }, [isEdit, addressData, addressForm]);

  const isSaveDisabled = savingAddress || !isAddressDirty || Boolean(pincodeError);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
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
          fontSize: { xs: "16px", sm: "19px" },
          py: { xs: 1.5, sm: 1.8 },
          px: { xs: 2, sm: 2.5 },
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          bgcolor: "#FAF4EE",
          borderBottom: "1px solid #EFE6D5",
          color: "#2C1810",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
          <Box component="span">
            {Boolean(selectedAddressId || addressForm?.id)
              ? "Edit Service Area"
              : "Add New Service Area"}
          </Box>
          <AddressLocationButton
            isFetchingLocation={isFetchingLocation}
            onFetchLocation={fetchCurrentLocation}
          />
        </Box>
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

      <DialogContent dividers sx={{ p: { xs: 2, sm: 2.5 }, pt: { xs: 2.5, sm: 3 } }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            {/* ROW 1: PINCODE & ADDRESS LABEL */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Pincode *"
                value={addressData.pincode}
                onKeyDown={(e) => {
                  if (
                    e.ctrlKey ||
                    e.metaKey ||
                    [
                      "Backspace",
                      "Delete",
                      "ArrowLeft",
                      "ArrowRight",
                      "Tab",
                      "Enter",
                      "Home",
                      "End",
                    ].includes(e.key)
                  ) {
                    return;
                  }
                  if (!/^\d$/.test(e.key)) {
                    e.preventDefault();
                  }
                }}
                onChange={(e) => {
                  const val = sanitizePincodeInput(e.target.value);
                  handlePincodeChange(val);
                  if (errors.pincode) {
                    setErrors((prev) => ({ ...prev, pincode: undefined }));
                  }
                }}
                slotProps={{ htmlInput: { maxLength: 6, inputMode: "numeric" } }}
                variant="outlined"
                error={Boolean(errors.pincode)}
                helperText={errors.pincode}
                sx={modalFieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Address Label (e.g., Home, Office, Temple) *"
                value={addressData.addressLabel}
                onKeyDown={allowOnlyAddressLabelCharsOnKeyDown}
                onChange={(e) => {
                  const val = sanitizeAddressLabelInput(e.target.value);
                  setAddressData((prev) => ({
                    ...prev,
                    addressLabel: val,
                  }));
                  if (errors.addressLabel) {
                    setErrors((prev) => ({ ...prev, addressLabel: undefined }));
                  }
                }}
                slotProps={{ htmlInput: { maxLength: 50 } }}
                variant="outlined"
                error={Boolean(errors.addressLabel)}
                helperText={errors.addressLabel}
                sx={modalFieldSx}
              />
            </Grid>

            {/* ROW 2: FULL ADDRESS */}
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                size="small"
                label="Full Address *"
                value={addressData.fullAddress}
                onKeyDown={allowOnlyAddressCharsOnKeyDown}
                onChange={(e) => {
                  const val = sanitizeAddressInput(e.target.value);
                  handleAddressInputChange(val);
                  if (errors.fullAddress) {
                    setErrors((prev) => ({ ...prev, fullAddress: undefined }));
                  }
                }}
                onBlur={handleAddressInputBlur}
                variant="outlined"
                error={Boolean(errors.fullAddress)}
                helperText={errors.fullAddress}
                sx={{
                  ...modalFieldSx,
                  "& .MuiOutlinedInput-root": {
                    ...modalFieldSx["& .MuiOutlinedInput-root"],
                    minHeight: "unset",
                  },
                }}
              />
            </Grid>

            {/* ROW 3: STREET NAME / AREA */}
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                label="Street Name / Area / Landmark *"
                value={addressData.streetName ?? addressForm.streetName ?? ""}
                onKeyDown={allowOnlyAddressCharsOnKeyDown}
                onChange={(e) => {
                  const val = sanitizeAddressInput(e.target.value).slice(0, 100);
                  setAddressData((prev) => ({ ...prev, streetName: val }));
                  setAddressForm((prev: any) => ({ ...prev, streetName: val }));
                  if (errors.streetName) {
                    setErrors((prev) => ({ ...prev, streetName: undefined }));
                  }
                }}
                slotProps={{ htmlInput: { maxLength: 100 } }}
                variant="outlined"
                error={Boolean(errors.streetName)}
                helperText={errors.streetName}
                sx={modalFieldSx}
              />
            </Grid>

            {/* ROW 4: CITY & STATE */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="City *"
                value={addressData.city}
                onKeyDown={allowOnlyLettersOnKeyDown}
                onChange={(e) => {
                  const val = sanitizeLettersOnly(e.target.value).slice(0, 60);
                  setAddressData((prev) => ({ ...prev, city: val }));
                  if (errors.city) {
                    setErrors((prev) => ({ ...prev, city: undefined }));
                  }
                }}
                slotProps={{ htmlInput: { maxLength: 60 } }}
                variant="outlined"
                error={Boolean(errors.city)}
                helperText={errors.city}
                sx={modalFieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="State *"
                value={addressData.state}
                onKeyDown={allowOnlyLettersOnKeyDown}
                onChange={(e) => {
                  const val = sanitizeLettersOnly(e.target.value).slice(0, 60);
                  setAddressData((prev) => ({ ...prev, state: val }));
                  if (errors.state) {
                    setErrors((prev) => ({ ...prev, state: undefined }));
                  }
                }}
                slotProps={{ htmlInput: { maxLength: 60 } }}
                variant="outlined"
                error={Boolean(errors.state)}
                helperText={errors.state}
                sx={modalFieldSx}
              />
            </Grid>

            {/* SERVICE RADIUS SLIDER */}
            <Grid size={{ xs: 12 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  fontSize: { xs: "13px", sm: "13.5px" },
                  color: "#1e293b",
                  mb: 1,
                  mt: 0.5,
                }}
              >
                Service Radius: {Number(addressForm.serviceRadiusKm) || 10} km
              </Typography>
              <Slider
                value={Number(addressForm.serviceRadiusKm) || 10}
                onChange={(_, val) =>
                  setAddressForm((prev: any) => ({
                    ...prev,
                    serviceRadiusKm: val as number,
                  }))
                }
                min={1}
                max={100}
                valueLabelDisplay="auto"
                sx={{ color: COLORS.PRIMARY }}
              />
            </Grid>

            {/* DEFAULT CHECKBOX */}
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={addressData.isDefault}
                    onChange={(e) =>
                      setAddressData((prev) => ({
                        ...prev,
                        isDefault: e.target.checked,
                      }))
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
                    Set as default service location
                  </Typography>
                }
              />
            </Grid>
          </Grid>

          {/* Interactive Mapbox Map Preview */}
          <AddressMapPreview
            mapContainerRef={mapContainerRef}
            statusMessage={statusMessage}
            isSearchingGeo={isSearchingGeo}
            onFindLocation={() => geoFromFields(undefined, true)}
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
          onClick={() => {
            if (pincodeError) {
              setErrors((prev) => ({ ...prev, pincode: pincodeError }));
              return;
            }
            const currentStreetName = (
              addressData.streetName ??
              addressForm.streetName ??
              ""
            ).trim();

            const constructedAddress = (
              addressData.fullAddress ||
              [
                currentStreetName,
                addressData.city,
                addressData.state,
                addressData.pincode,
              ]
                .filter(Boolean)
                .join(", ")
            ).trim();

            // Validate all address fields with strict regexes
            const validation = validateAddressPayload(
              {
                pincode: addressData.pincode,
                addressLabel: addressData.addressLabel,
                fullAddress: constructedAddress,
                streetName: currentStreetName,
                city: addressData.city,
                state: addressData.state,
              },
              { requireStreetName: true },
            );

            if (!validation.isValid) {
              setErrors(validation.errors);
              return;
            }
            setErrors({});

            const updatedForm = {
              ...addressForm,
              addressLabel: sanitizeAddressLabelInput((addressData.addressLabel || "").trim()),
              streetName: sanitizeAddressInput(currentStreetName),
              fullAddress: sanitizeAddressInput(constructedAddress),
              city: sanitizeLettersOnly((addressData.city || "").trim()),
              state: sanitizeLettersOnly((addressData.state || "").trim()),
              pincode: sanitizePincodeInput((addressData.pincode || "").trim()),
              latitude: addressData.latitude,
              longitude: addressData.longitude,
              isDefault: addressData.isDefault,
            };
            setAddressForm(updatedForm);
            onSaveAddress(updatedForm);
          }}
          disabled={isSaveDisabled}
          sx={{
            bgcolor: isSaveDisabled ? "#cbd5e1 !important" : `${COLORS.PRIMARY} !important`,
            color: isSaveDisabled ? "#64748b !important" : "white !important",
            cursor: isSaveDisabled ? "not-allowed !important" : "pointer",
            fontWeight: 700,
            fontFamily: FONTS.OUTFIT,
            fontSize: { xs: "13px", sm: "13.5px" },
            px: 3,
            height: { xs: "40px", sm: "38px" },
            borderRadius: "10px",
            textTransform: "none",
            flex: { xs: 1, sm: "none" },
            boxShadow: isSaveDisabled ? "none" : "0 4px 12px rgba(255, 98, 0, 0.25)",
            "&:hover": {
              bgcolor: isSaveDisabled ? "#cbd5e1 !important" : `${COLORS.PRIMARY_DARK} !important`,
            },
          }}
        >
          {savingAddress ? "Saving..." : isEdit ? "Update Location" : "Save Location"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
