"use client";

import {
  Box,
  Button,
  Grid,
  Slider,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect, useMemo } from "react";
import AddressLocationButton from "@/components/widgets/addressModal/AddressLocationButton";
import AddressMapPreview from "@/components/widgets/addressModal/AddressMapPreview";
import { useAddressGeocoding } from "@/components/widgets/addressModal/useAddressGeocoding";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { allowOnlyAddressCharsOnKeyDown, sanitizeAddressInput, allowOnlyAddressLabelCharsOnKeyDown, sanitizeAddressLabelInput, allowOnlyLettersOnKeyDown, sanitizeLettersOnly, sanitizePincodeInput } from "@/utils/helpers";

interface Step5ServiceAreaProps {
  formik: any;
  hideTitle?: boolean;
  isAdmin?: boolean;
}

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    fontFamily: FONTS.OUTFIT,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    bgcolor: "#FFFFFF",
    minHeight: { xs: "42px", sm: "44px" },
    "& fieldset": { borderColor: "#EFE6D5" },
    "&:hover fieldset": { borderColor: "#FFD4BC" },
    "&.Mui-focused fieldset": { borderColor: COLORS.PRIMARY },
  },
  "& .MuiInputBase-input, & .MuiOutlinedInput-input": {
    fontFamily: `${FONTS.OUTFIT} !important`,
    fontSize: { xs: "12.5px", sm: "13.5px" },
    py: { xs: "8px", sm: "10px" },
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
};

export default function Step5ServiceArea({
  formik,
  hideTitle = false,
  isAdmin = false,
}: Step5ServiceAreaProps) {
  const { values, setFieldValue, errors, touched } = formik;
  const serviceArea = values.serviceArea || {};
  const serviceAreaErrors = errors.serviceArea || {};
  const serviceAreaTouched = touched.serviceArea || {};


  const initialGeoDataRef = React.useRef<any>(null);
  if (!initialGeoDataRef.current) {
    const sa = values.serviceArea || {};
    initialGeoDataRef.current = {
      addressLabel: sa.addressLabel || "Primary Service Area",
      fullAddress: sa.fullAddress || "",
      city: sa.city || values.city || "",
      state: sa.state || values.state || "",
      pincode: sa.pincode || "",
      latitude: sa.latitude || "0",
      longitude: sa.longitude || "0",
      isDefault: true,
    };
  }

  const {
    addressData,
    setAddressData,
    statusMessage,
    isFetchingLocation,
    isSearchingGeo,
    mapContainerRef,
    fetchCurrentLocation,
    geoFromFields,
    handlePincodeChange,
    handleAddressInputChange,
    handleAddressInputBlur,
    pincodeError,
  } = useAddressGeocoding(true, initialGeoDataRef.current);

  useEffect(() => {
    if (pincodeError) {
      formik.setFieldError("serviceArea.pincode", pincodeError);
    } else if (
      serviceAreaErrors.pincode &&
      typeof serviceAreaErrors.pincode === "string" &&
      serviceAreaErrors.pincode.toLowerCase().includes("indian pincode")
    ) {
      formik.setFieldError("serviceArea.pincode", undefined);
    }
  }, [pincodeError, formik, serviceAreaErrors.pincode]);

  // Keep Formik values synced with Geocoding Hook state
  useEffect(() => {
    const newLat = Number(addressData.latitude) || 0;
    const newLng = Number(addressData.longitude) || 0;

    setFieldValue("serviceArea", (prev: any) => {
      const cur = prev || {};
      if (
        cur.addressLabel === (addressData.addressLabel || "Primary Service Area") &&
        cur.fullAddress === addressData.fullAddress &&
        cur.city === addressData.city &&
        cur.state === addressData.state &&
        cur.pincode === addressData.pincode &&
        Number(cur.latitude || 0) === newLat &&
        Number(cur.longitude || 0) === newLng
      ) {
        return cur;
      }
      return {
        ...cur,
        addressLabel: addressData.addressLabel || "Primary Service Area",
        fullAddress: addressData.fullAddress,
        city: addressData.city,
        state: addressData.state,
        pincode: addressData.pincode,
        latitude: newLat,
        longitude: newLng,
        serviceRadiusKm: Number(cur.serviceRadiusKm || 15),
      };
    });
  }, [addressData, setFieldValue]);


  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: hideTitle ? "flex-start" : "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1.5,
          mb: { xs: 0.5, sm: 1 },
        }}
      >
        {!hideTitle && (
        <Typography
          variant="h6"
          sx={{
            fontFamily: FONTS.PRIMARY,
            fontWeight: 700,
            fontSize: { xs: '16px', sm: '18px', md: '20px' },
            lineHeight: 1.3,
            color: COLORS.SLATE_DARK,
          }}
        >
          Define Primary Service Location & Radius (प्राथमिक सेवा स्थान और क्षेत्र)
        </Typography>
        )}

        <AddressLocationButton
          isFetchingLocation={isFetchingLocation}
          onFetchLocation={fetchCurrentLocation}
        />
      </Box>

      <Grid container spacing={{ xs: 1.5, sm: 2 }}>
        {/* ROW 1: PINCODE & ADDRESS LABEL */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth
            size="small"
            label={isAdmin ? "Pincode (पिनकोड)" : "Pincode (पिनकोड) *"}
            value={addressData.pincode}
            onChange={(e) => handlePincodeChange(sanitizePincodeInput(e.target.value))}
            slotProps={{ htmlInput: { maxLength: 6, inputMode: "numeric" } }}
            variant="outlined"
            error={
              Boolean(pincodeError) ||
              (!isAdmin &&
                Boolean(serviceAreaTouched.pincode && serviceAreaErrors.pincode))
            }
            helperText={
              pincodeError ||
              (!isAdmin &&
                Boolean(serviceAreaTouched.pincode) &&
                (serviceAreaErrors.pincode as string)) ||
              undefined
            }
            sx={fieldSx}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth
            size="small"
            label={isAdmin ? "Address Label (पते का नाम)" : "Address Label (पते का नाम) *"}
            value={addressData.addressLabel}
            onKeyDown={allowOnlyAddressLabelCharsOnKeyDown}
            onChange={(e) =>
              setAddressData((prev) => ({
                ...prev,
                addressLabel: sanitizeAddressLabelInput(e.target.value),
              }))
            }
            variant="outlined"
            sx={fieldSx}
          />
        </Grid>

        {/* ROW 2: FULL ADDRESS */}
        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            size="small"
            multiline
            rows={2}
            label={isAdmin ? "Full Service Address (पूरा सेवा पता)" : "Full Service Address (पूरा सेवा पता) *"}
            value={addressData.fullAddress}
            onKeyDown={allowOnlyAddressCharsOnKeyDown}
            onChange={(e) => handleAddressInputChange(sanitizeAddressInput(e.target.value))}
            onBlur={handleAddressInputBlur}
            variant="outlined"
            error={
              !isAdmin &&
              Boolean(serviceAreaTouched.fullAddress) &&
              Boolean(serviceAreaErrors.fullAddress)
            }
            helperText={
              !isAdmin &&
              Boolean(serviceAreaTouched.fullAddress) &&
              (serviceAreaErrors.fullAddress as string)
            }
            sx={fieldSx}
          />
          <Typography
            variant="caption"
            sx={{ color: "#6b7280", mt: 0.5, display: "block" }}
          >
            Enter your main office, residence or temple address for service bookings.
          </Typography>
        </Grid>

        {/* ROW 3: STREET NAME / LANDMARK */}
        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            size="small"
            label="Street Name / Area / Landmark (गली / क्षेत्र / पहचान चिह्न)"
            value={serviceArea.streetName || ""}
            onKeyDown={allowOnlyAddressCharsOnKeyDown}
            onChange={(e) =>
              setFieldValue("serviceArea", {
                ...serviceArea,
                streetName: sanitizeAddressInput(e.target.value),
              })
            }
            variant="outlined"
            sx={fieldSx}
          />
        </Grid>

        {/* ROW 4: CITY & STATE */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth
            size="small"
            label={isAdmin ? "City (शहर)" : "City (शहर) *"}
            value={addressData.city}
            onKeyDown={allowOnlyLettersOnKeyDown}
            onChange={(e) =>
              setAddressData((prev) => ({ ...prev, city: sanitizeLettersOnly(e.target.value) }))
            }
            variant="outlined"
            error={
              !isAdmin &&
              Boolean(serviceAreaTouched.city) &&
              Boolean(serviceAreaErrors.city)
            }
            helperText={
              !isAdmin &&
              Boolean(serviceAreaTouched.city) &&
              (serviceAreaErrors.city as string)
            }
            sx={fieldSx}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth
            size="small"
            label={isAdmin ? "State (राज्य)" : "State (राज्य) *"}
            value={addressData.state}
            onKeyDown={allowOnlyLettersOnKeyDown}
            onChange={(e) =>
              setAddressData((prev) => ({ ...prev, state: sanitizeLettersOnly(e.target.value) }))
            }
            variant="outlined"
            error={
              !isAdmin &&
              Boolean(serviceAreaTouched.state) &&
              Boolean(serviceAreaErrors.state)
            }
            helperText={
              !isAdmin &&
              Boolean(serviceAreaTouched.state) &&
              (serviceAreaErrors.state as string)
            }
            sx={fieldSx}
          />
        </Grid>

        {/* ROW 5: SERVICE RADIUS SLIDER */}
        <Grid size={{ xs: 12 }}>
          <Box
            sx={{
              p: 2.5,
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              bgcolor: "#f8fafc",
            }}
          >
            <Typography
              sx={{
                fontFamily: FONTS.PRIMARY,
                fontWeight: 700,
                fontSize: "0.95rem",
                color: COLORS.SLATE_DARK,
                mb: 0.5,
              }}
            >
              Service Operating Radius (सेवा क्षेत्र): {serviceArea.serviceRadiusKm || 15} km
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: "#64748b", mb: 2, display: "block" }}
            >
              Select how far (in Kilometers) you are willing to travel from this location to perform poojas.
            </Typography>

            <Slider
              value={Number(serviceArea.serviceRadiusKm || 15)}
              onChange={(_, val) =>
                setFieldValue("serviceArea", {
                  ...serviceArea,
                  serviceRadiusKm: val as number,
                })
              }
              min={1}
              max={100}
              valueLabelDisplay="auto"
              sx={{
                color: COLORS.PRIMARY,
                "& .MuiSlider-thumb": { width: 22, height: 22 },
              }}
            />
          </Box>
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
  );
}
