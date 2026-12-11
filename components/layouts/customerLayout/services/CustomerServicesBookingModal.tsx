"use client";

import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import { useUserStore } from "@/stores/userStore";
import { formatServicePriceRange } from "@/utils/helpers";
import { useEffect, useMemo, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import HomeIcon from "@mui/icons-material/Home";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { getCustomerAddressesAPI } from "@/api/userControllers";
import AddAddressModal from "@/components/widgets/AddAddressModal";
import { extractServiceLanguages } from "@/utils/serviceDetailsUtils";
import { buildServiceSlotKey } from "@/utils/bookingSlotGuard";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import moment from "moment";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Modal,
  Radio,
  Select,
  TextField,
  Typography,
} from "@mui/material";

interface CustomerServicesBookingModalProps {
  open: boolean;
  onClose: () => void;
  bookingForm: {
    scheduledAt: string;
    specialInstructions: string;
    bookingMode: string;
    paymentOption: string;
    language: string;
    plan?: string;
    featureIds?: number[];
    customerAddressId?: string | number;
  };
  setBookingForm: (form: any) => void;
  onSubmit: () => void;
  submitting: boolean;
  service?: any;
  bookedSlotKeys?: Set<string>;
}

const normalizeCity = (cityName: string): string => {
  if (!cityName) return "";
  let s = cityName.toLowerCase().trim();
  s = s.replace(/\b(urban|rural|district)\b/gi, "").trim();
  if (s.replace(/\bcity\b/gi, "").trim()) {
    s = s.replace(/\bcity\b/gi, "").trim();
  }
  if (s === "bangalore" || s === "bengaluru") return "bengaluru";
  if (s === "gurgaon" || s === "gurugram") return "gurugram";
  if (s === "delhi" || s === "new delhi") return "delhi";
  if (s === "bombay" || s === "mumbai") return "mumbai";
  if (s === "calcutta" || s === "kolkata") return "kolkata";
  if (s === "madras" || s === "chennai") return "chennai";
  if (s === "prayagraj" || s === "allahabad") return "prayagraj";
  if (s === "varanasi" || s === "banaras" || s === "kashi") return "varanasi";
  if (s === "mysore" || s === "mysuru") return "mysuru";
  if (s === "mangalore" || s === "mangaluru") return "mangaluru";
  if (s === "belgaum" || s === "belagavi") return "belagavi";
  if (s === "hubli" || s === "hubballi") return "hubballi";
  if (s === "pondicherry" || s === "puducherry") return "puducherry";
  if (s === "cochin" || s === "kochi") return "kochi";
  if (s === "trivandrum" || s === "thiruvananthapuram")
    return "thiruvananthapuram";
  if (s === "baroda" || s === "vadodara") return "vadodara";
  return s
    .replace(/[^a-z0-9]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const checkCityMatch = (
  addr: any,
  serviceCity: { name: string; state?: string },
): boolean => {
  if (!serviceCity?.name) return false;
  const sNorm = normalizeCity(serviceCity.name);
  if (!sNorm) return false;

  if (addr?.city) {
    const aNorm = normalizeCity(addr.city);
    if (aNorm === sNorm) return true;
    if (aNorm.length >= 4 && sNorm.length >= 4) {
      if (aNorm.includes(sNorm) || sNorm.includes(aNorm)) return true;
    }
  }

  if (addr?.fullAddress && typeof addr.fullAddress === "string") {
    const fullLower = addr.fullAddress.toLowerCase();
    const rawLower = serviceCity.name.toLowerCase().trim();
    if (
      fullLower.includes(rawLower) ||
      (sNorm.length >= 4 && fullLower.includes(sNorm))
    ) {
      return true;
    }
  }

  return false;
};

export default function CustomerServicesBookingModal({
  open,
  onClose,
  bookingForm,
  setBookingForm,
  onSubmit,
  submitting,
  service,
  bookedSlotKeys,
}: CustomerServicesBookingModalProps) {
  const profile = useUserStore((state) => state.profile);

  const defaultAddr = useMemo(() => {
    const userObj = profile?.data || profile;
    const addresses = userObj?.addresses || profile?.addresses;
    if (Array.isArray(addresses) && addresses.length > 0) {
      return (
        addresses.find(
          (a: any) =>
            a.isDefault === true ||
            String(a.isDefault).toLowerCase() === "true" ||
            a.isdefault === true ||
            a.is_default === true,
        ) || addresses[0]
      );
    }
    return null;
  }, [profile]);

  const serviceCities = useMemo(() => {
    const raw = service?.cities;
    if (!raw) return [];
    let list = raw;
    if (typeof raw === "string") {
      try {
        list = JSON.parse(raw);
      } catch {
        list = [];
      }
    }
    if (!Array.isArray(list)) return [];
    return list
      .map((c: any) => {
        if (typeof c === "string") return { name: c.trim(), state: "" };
        return {
          name: (c?.name || c?.city || c?.cityName || "").trim(),
          state: (c?.state || "").trim(),
        };
      })
      .filter((c) => Boolean(c.name));
  }, [service?.cities]);

  const isGlobal =
    service?.isGlobal === true || !serviceCities || serviceCities.length === 0;

  const availableLanguages = useMemo(() => {
    const list = extractServiceLanguages(service?.languages);
    if (list.length > 0) return list;
    return ["Hindi"];
  }, [service?.languages]);

  // Extract selected Date & Time from bookingForm.scheduledAt without UTC offset shift
  const selectedDate = useMemo(() => {
    if (!bookingForm.scheduledAt) return "";
    const m = bookingForm.scheduledAt.includes("T")
      ? moment.utc(bookingForm.scheduledAt)
      : moment(bookingForm.scheduledAt);
    return m.isValid() ? m.format("YYYY-MM-DD") : "";
  }, [bookingForm.scheduledAt]);

  const selectedTime = useMemo(() => {
    if (!bookingForm.scheduledAt) return "";
    const m = bookingForm.scheduledAt.includes("T")
      ? moment.utc(bookingForm.scheduledAt)
      : moment(bookingForm.scheduledAt);
    return m.isValid() ? m.format("HH:mm") : "";
  }, [bookingForm.scheduledAt]);

  // Generate 30-min time slots from 07:00 AM to 08:00 PM
  const timeSlots = useMemo(() => {
    const slots: {
      value: string;
      label: string;
      disabled: boolean;
      disabledReason?: "passed" | "booked";
    }[] = [];
    const now = moment();
    const todayStr = now.format("YYYY-MM-DD");
    const isToday = selectedDate === todayStr;

    for (let h = 7; h <= 20; h++) {
      for (const m of [0, 30]) {
        if (h === 20 && m === 30) continue;
        const timeVal = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
        const displayHour = h > 12 ? h - 12 : h === 0 ? 12 : h;
        const period = h >= 12 ? "PM" : "AM";
        const label = `${String(displayHour).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;

        const slotMoment = moment(
          `${selectedDate || todayStr} ${timeVal}`,
          "YYYY-MM-DD HH:mm",
        );
        const isPastOrTooSoon =
          isToday && slotMoment.isBefore(now.clone().add(2, "hours"));
        const isAlreadyBooked =
          Boolean(selectedDate) &&
          Boolean(
            bookedSlotKeys?.has(buildServiceSlotKey(selectedDate, timeVal)),
          );

        slots.push({
          value: timeVal,
          label,
          disabled: isPastOrTooSoon || isAlreadyBooked,
          disabledReason: isAlreadyBooked
            ? "booked"
            : isPastOrTooSoon
              ? "passed"
              : undefined,
        });
      }
    }
    return slots;
  }, [selectedDate, bookedSlotKeys]);

  const [pendingTime, setPendingTime] = useState("10:00");
  const [dateError, setDateError] = useState("");

  useEffect(() => {
    if (!open) {
      setDateError("");
      setPendingTime("10:00");
      return;
    }
    if (availableLanguages.length > 0) {
      if (
        !bookingForm.language ||
        !availableLanguages.includes(bookingForm.language)
      ) {
        const defaultLang = availableLanguages.includes("Hindi")
          ? "Hindi"
          : availableLanguages[0];
        setBookingForm((prev: any) => ({ ...prev, language: defaultLang }));
      }
    }
    if (!bookingForm.paymentOption) {
      setBookingForm((prev: any) => ({ ...prev, paymentOption: "TOKEN" }));
    }
    if (!bookingForm.plan) {
      setBookingForm((prev: any) => ({ ...prev, plan: "BASIC" }));
    }
  }, [
    open,
    availableLanguages,
    bookingForm.language,
    bookingForm.paymentOption,
    bookingForm.plan,
    setBookingForm,
  ]);

  const handleDateChange = (newDateStr: string) => {
    if (newDateStr) {
      setDateError("");
      const timeToUse = selectedTime || pendingTime || "10:00";
      setBookingForm((prev: any) => ({
        ...prev,
        scheduledAt: `${newDateStr}T${timeToUse}:00.000Z`,
      }));
    } else {
      setBookingForm((prev: any) => ({
        ...prev,
        scheduledAt: "",
      }));
    }
  };

  const handleTimeChange = (newTimeStr: string) => {
    if (!newTimeStr) return;
    setPendingTime(newTimeStr);
    if (selectedDate) {
      setBookingForm((prev: any) => ({
        ...prev,
        scheduledAt: `${selectedDate}T${newTimeStr}:00.000Z`,
      }));
    }
  };

  const handleConfirmClick = () => {
    if (!selectedDate) {
      setDateError("Please select a booking date");
      return;
    }
    setDateError("");
    onSubmit();
  };

  const serviceTitle =
    service?.title || service?.name || service?.serviceName || "Pooja Service";

  const imageSrc =
    service?.bannerDownloadurl ||
    service?.bannerUrl ||
    service?.iconDownloadurl ||
    service?.iconUrl ||
    service?.image ||
    "/images/home/poojaPackages/satyanarayan.webp";

  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [addAddressModalOpen, setAddAddressModalOpen] = useState(false);

  const loadSavedAddresses = async (preferredId?: number | string) => {
    try {
      const addrRes = await getCustomerAddressesAPI();
      const addrList = addrRes?.data?.data || addrRes?.data || addrRes || [];
      if (Array.isArray(addrList)) {
        setSavedAddresses(addrList);
        if (preferredId) {
          setBookingForm((prev: any) => ({
            ...prev,
            customerAddressId: Number(preferredId),
          }));
        } else if (addrList.length > 0) {
          const def = addrList.find((a: any) => a.isDefault) || addrList[0];
          setBookingForm((prev: any) => ({
            ...prev,
            customerAddressId: prev.customerAddressId || def.id,
          }));
        }
      }
    } catch (err) {
      console.error("Failed to fetch customer addresses:", err);
    }
  };

  useEffect(() => {
    if (open && !service?.isOnline) {
      loadSavedAddresses();
    }
  }, [open, service?.isOnline]);

  const basicPlan = service?.plans?.basic || null;
  const standardPlan = service?.plans?.standard || null;
  const basicPrice = Number(basicPlan?.price || service?.minPrice || 0);
  const standardPrice = Number(
    standardPlan?.price ||
      (service?.maxPrice && Number(service.maxPrice) > basicPrice
        ? service.maxPrice
        : 0),
  );
  const hasMultiplePlans = !service?.isOnline && standardPrice > 0;
  const selectedPlan =
    (bookingForm.plan || "BASIC").toUpperCase() === "STANDARD" &&
    hasMultiplePlans
      ? "STANDARD"
      : "BASIC";

  const getPlanPriceAddons = (planKey: "BASIC" | "STANDARD") => {
    const planObj = planKey === "STANDARD" ? standardPlan : basicPlan;
    const rawFeatures =
      planObj?.features ||
      (Array.isArray(service?.serviceFeatures)
        ? service.serviceFeatures.filter(
            (sf: any) => String(sf.plan || "").toUpperCase() === planKey,
          )
        : null);
    if (!Array.isArray(rawFeatures)) return [];
    return rawFeatures
      .filter(
        (f: any) =>
          f && f.isActive !== false && f.type === "PRICE" && f.id != null,
      )
      .map((f: any) => ({
        id: Number(f.id),
        title: String(f.title || f.name || f.key || "").trim(),
        price: Number(f.value || 0),
      }))
      .filter((f) => f.title && !isNaN(f.id));
  };

  const selectedFeatureIds = Array.isArray(bookingForm.featureIds)
    ? bookingForm.featureIds
    : [];

  const getAddonTotal = (planKey: "BASIC" | "STANDARD") =>
    getPlanPriceAddons(planKey)
      .filter((a) => selectedFeatureIds.includes(a.id))
      .reduce((sum, a) => sum + a.price, 0);

  const activeAddons = getPlanPriceAddons(selectedPlan);
  const activeAddonTotal = getAddonTotal(selectedPlan);
  const basePlanPrice =
    selectedPlan === "STANDARD" ? standardPrice : basicPrice;
  const activePlanPrice = basePlanPrice + activeAddonTotal;

  const activePlanObj = selectedPlan === "STANDARD" ? standardPlan : basicPlan;
  const tokenPct = Number(
    service?.tokenPercentage ||
      (basePlanPrice > 0 && activePlanObj?.tokenAmount
        ? Math.round((Number(activePlanObj.tokenAmount) / basePlanPrice) * 100)
        : 40),
  );
  const baseTokenRatio =
    basePlanPrice > 0 &&
    activePlanObj?.tokenAmount &&
    Number(activePlanObj.tokenAmount) > 0
      ? Number(activePlanObj.tokenAmount) / basePlanPrice
      : tokenPct / 100;
  const exactTokenAmount =
    activeAddonTotal === 0 &&
    activePlanObj?.tokenAmount &&
    Number(activePlanObj.tokenAmount) > 0
      ? Number(activePlanObj.tokenAmount)
      : Math.round(activePlanPrice * baseTokenRatio);

  const toggleFeatureId = (id: number) => {
    const next = selectedFeatureIds.includes(id)
      ? selectedFeatureIds.filter((item) => item !== id)
      : [...selectedFeatureIds, id];
    setBookingForm({ ...bookingForm, featureIds: next });
  };

  const priceDisplay =
    activePlanPrice > 0
      ? `₹${activePlanPrice.toLocaleString("en-IN")}`
      : formatServicePriceRange(service);

  return (
    <>
    <Modal open={open} onClose={onClose} disableEnforceFocus>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: "92%", sm: 460 },
          maxWidth: "460px",
          bgcolor: "#FFFFFF",
          borderRadius: "20px",
          border: "1.5px solid #EFE6D5",
          boxShadow: "0 16px 40px rgba(44, 24, 16, 0.16)",
          p: { xs: 2, sm: 2.75 },
          maxHeight: "92vh",
          overflowY: "auto",
          outline: "none",
          "& .MuiOutlinedInput-root": {
            fontFamily: FONTS.OUTFIT,
            borderRadius: "12px",
            bgcolor: "#FFFFFF",
            "& fieldset": { borderColor: "#EFE6D5" },
            "&:hover fieldset": { borderColor: "#FFD4BC" },
            "&.Mui-focused fieldset": {
              borderColor: `${COLORS.PRIMARY} !important`,
            },
          },
          "& .MuiInputLabel-root": {
            fontFamily: FONTS.OUTFIT,
            color: "#7C6A60",
          },
          "& .MuiInputLabel-root.Mui-focused": { color: COLORS.PRIMARY },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1.5,
            pb: 1.25,
            borderBottom: "1px dashed #EFE6D5",
          }}
        >
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                color: "#2C1810",
                fontSize: { xs: "1.05rem", sm: "1.15rem" },
                lineHeight: 1.2,
              }}
            >
              Book Service
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "11.5px",
                color: "#7C6A60",
                mt: 0.25,
              }}
            >
              Fill details to schedule your ceremony
            </Typography>
          </Box>
          <IconButton
            onClick={onClose}
            size="small"
            sx={{
              color: "#7C6A60",
              bgcolor: "#FAF7F4",
              border: "1px solid #EFE6D5",
              "&:hover": { bgcolor: "#FFF0E6", color: COLORS.PRIMARY },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* Selected Service Preview Box */}
        {service && (
          <Box
            sx={{
              p: 1.25,
              mb: 1.5,
              borderRadius: "14px",
              bgcolor: "#FAF7F4",
              border: "1px solid #EFE6D5",
              display: "flex",
              alignItems: "center",
              gap: 1.25,
            }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "10px",
                bgcolor: "#FFFFFF",
                border: "1px solid #EFE6D5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                p: 0.5,
                flexShrink: 0,
                overflow: "hidden",
              }}
            >
              <Box
                component="img"
                src={imageSrc}
                alt={serviceTitle}
                sx={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain",
                }}
              />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  fontSize: "13px",
                  color: "#2C1810",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {serviceTitle}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mt: 0.25,
                  flexWrap: "wrap",
                }}
              >
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 800,
                    fontSize: "12.5px",
                    color: COLORS.PRIMARY,
                  }}
                >
                  {priceDisplay}
                </Typography>
                <Chip
                  label={
                    service.isOnline && service.isOffline
                      ? "Online & Offline"
                      : service.isOnline
                        ? "Online"
                        : "Offline"
                  }
                  size="small"
                  sx={{
                    height: 18,
                    fontSize: "10px",
                    fontWeight: 700,
                    fontFamily: FONTS.OUTFIT,
                    bgcolor: service.isOnline ? "#F0FDF4" : "#F0F9FF",
                    color: service.isOnline ? "#16A34A" : "#0284C7",
                    border: `1px solid ${service.isOnline ? "#BBF7D0" : "#BAE6FD"}`,
                  }}
                />
              </Box>
            </Box>
          </Box>
        )}

        <Grid container spacing={1.5}>
          {/* Scheduled Date (MUI DatePicker) */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <LocalizationProvider dateAdapter={AdapterMoment}>
              <DatePicker
                label="Scheduled Date *"
                format="DD/MM/YYYY"
                value={selectedDate ? moment(selectedDate, "YYYY-MM-DD") : null}
                disablePast
                minDate={moment()}
                maxDate={moment().add(3, "months")}
                slots={{ toolbar: () => null }}
                closeOnSelect
                onChange={(newValue) => {
                  if (newValue && newValue.isValid()) {
                    handleDateChange(newValue.format("YYYY-MM-DD"));
                  } else {
                    handleDateChange("");
                  }
                }}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    size: "small",
                    error: Boolean(dateError),
                    helperText: dateError || undefined,
                    sx: {
                      "& .MuiOutlinedInput-root, & .MuiPickersOutlinedInput-root":
                        {
                          fontFamily: FONTS.OUTFIT,
                          borderRadius: "12px",
                          bgcolor: "#FFFFFF",
                          fontSize: "13px",
                          minHeight: "40px",
                        },
                      "& .MuiOutlinedInput-notchedOutline, & .MuiPickersOutlinedInput-notchedOutline":
                        {
                          borderColor: "#EFE6D5",
                        },
                      "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline, & .MuiPickersOutlinedInput-root:hover .MuiPickersOutlinedInput-notchedOutline":
                        {
                          borderColor: "#FFD4BC",
                        },
                      "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline, & .MuiPickersOutlinedInput-root.Mui-focused .MuiPickersOutlinedInput-notchedOutline":
                        {
                          borderColor: `${COLORS.PRIMARY} !important`,
                          borderWidth: "1.5px",
                        },
                      "& .MuiPickersSectionList-root": {
                        py: "8.5px !important",
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "13px",
                        color: "#2C1810",
                      },
                      "& .MuiInputLabel-root": {
                        fontFamily: FONTS.OUTFIT,
                        color: "#7C6A60",
                        fontSize: "13px",
                        fontWeight: 600,
                      },
                      "& .MuiInputLabel-root.Mui-focused": {
                        color: COLORS.PRIMARY,
                      },
                    },
                  },
                  popper: {
                    sx: {
                      zIndex: 1400,
                      "& .MuiPaper-root": {
                        borderRadius: "16px",
                        border: "1px solid #EFE6D5",
                        boxShadow: "0 10px 28px rgba(44, 24, 16, 0.12)",
                        fontFamily: FONTS.OUTFIT,
                      },
                      "& .MuiPickersDay-root": {
                        fontFamily: FONTS.OUTFIT,
                        fontSize: "13px",
                        "&.Mui-selected": {
                          bgcolor: `${COLORS.PRIMARY} !important`,
                          color: "#FFFFFF",
                        },
                        "&:hover": {
                          bgcolor: "#FFF0E6",
                        },
                      },
                      "& .MuiDayCalendar-weekDayLabel": {
                        fontFamily: FONTS.OUTFIT,
                        color: "#8A7A70",
                        fontWeight: 700,
                      },
                      "& .MuiPickersCalendarHeader-label": {
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 700,
                        color: "#2C1810",
                      },
                    },
                  },
                  dialog: {
                    sx: {
                      zIndex: 1400,
                      "& .MuiPaper-root": {
                        borderRadius: "20px",
                        border: "1.5px solid #EFE6D5",
                        maxWidth: 320,
                        p: 1,
                        fontFamily: FONTS.OUTFIT,
                      },
                      "& .MuiPickersDay-root.Mui-selected": {
                        bgcolor: `${COLORS.PRIMARY} !important`,
                        color: "#FFFFFF",
                      },
                      "& .MuiButton-root": {
                        fontFamily: FONTS.OUTFIT,
                        color: COLORS.PRIMARY,
                        fontWeight: 700,
                      },
                    },
                  },
                }}
              />
            </LocalizationProvider>
          </Grid>

          {/* Preferred Time (MUI Select Time Slots) */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth size="small">
              <InputLabel
                id="booking-modal-time-label"
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  color: "#7C6A60",
                  fontSize: "13px",
                }}
              >
                Preferred Time *
              </InputLabel>
              <Select
                labelId="booking-modal-time-label"
                label="Preferred Time *"
                value={selectedTime || pendingTime}
                onChange={(e) => handleTimeChange(e.target.value)}
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "13px",
                  color: "#2C1810",
                }}
                MenuProps={{
                  variant: "menu",
                  disableScrollLock: true,
                  anchorOrigin: {
                    vertical: "bottom",
                    horizontal: "left",
                  },
                  transformOrigin: {
                    vertical: "top",
                    horizontal: "left",
                  },
                  slotProps: {
                    paper: {
                      sx: {
                        maxHeight: 240,
                        borderRadius: "14px",
                        border: "1px solid #EFE6D5",
                        boxShadow: "0 8px 24px rgba(44, 24, 16, 0.08)",
                        mt: 0.5,
                      },
                    },
                  },
                }}
              >
                {timeSlots.map((slot) => (
                  <MenuItem
                    key={slot.value}
                    value={slot.value}
                    disabled={slot.disabled}
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: "13px",
                      color: slot.disabled ? "#CBD5E1" : "#2C1810",
                    }}
                  >
                    {slot.label}{" "}
                    {slot.disabledReason === "booked"
                      ? "(Already Booked)"
                      : slot.disabled
                        ? "(Passed)"
                        : ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Time Slot Helper Note */}
          <Grid size={{ xs: 12 }} sx={{ mt: -0.25, mb: 0.75 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: "11px",
                color: "#8A7A70",
                lineHeight: 1.4,
              }}
            >
              Note: Same-day pooja bookings require at least 2 hours advance
              notice.
            </Typography>
          </Grid>

          {/* Language Selection */}
          <Grid size={{ xs: 12 }}>
            <FormControl fullWidth size="small">
              <InputLabel
                id="booking-modal-language-label"
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  color: "#7C6A60",
                  fontSize: "13px",
                }}
              >
                Pooja Language
              </InputLabel>
              <Select
                labelId="booking-modal-language-label"
                label="Pooja Language"
                value={bookingForm.language || availableLanguages[0] || "Hindi"}
                onChange={(e) =>
                  setBookingForm({ ...bookingForm, language: e.target.value })
                }
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: "13px",
                  color: "#2C1810",
                }}
                MenuProps={{
                  variant: "menu",
                  disableScrollLock: true,
                  anchorOrigin: {
                    vertical: "bottom",
                    horizontal: "left",
                  },
                  transformOrigin: {
                    vertical: "top",
                    horizontal: "left",
                  },
                  slotProps: {
                    paper: {
                      sx: {
                        maxHeight: 240,
                        borderRadius: "14px",
                        border: "1px solid #EFE6D5",
                        boxShadow: "0 8px 24px rgba(44, 24, 16, 0.08)",
                        mt: 0.5,
                      },
                    },
                  },
                }}
              >
                {availableLanguages.map((lang) => (
                  <MenuItem
                    key={lang}
                    value={lang}
                    sx={{ fontFamily: FONTS.OUTFIT, fontSize: "13px" }}
                  >
                    {lang}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Package / Plan Selection (Basic vs Standard) */}
          {hasMultiplePlans && (
            <Grid size={{ xs: 12 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  fontSize: "12.5px",
                  color: "#2C1810",
                  mb: 0.75,
                }}
              >
                Select Package
              </Typography>
              <Grid container spacing={1.25}>
                <Grid size={{ xs: 6 }}>
                  <Box
                    onClick={() =>
                      setBookingForm({ ...bookingForm, plan: "BASIC" })
                    }
                    sx={{
                      height: "100%",
                      p: 1.2,
                      borderRadius: "12px",
                      border: "1.5px solid",
                      borderColor:
                        selectedPlan === "BASIC" ? COLORS.PRIMARY : "#EFE6D5",
                      bgcolor: selectedPlan === "BASIC" ? "#FFF8F5" : "#FFFFFF",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      display: "flex",
                      flexDirection: "column",
                      gap: 0.25,
                      "&:hover": {
                        borderColor:
                          selectedPlan === "BASIC" ? COLORS.PRIMARY : "#FFD4BC",
                        bgcolor: "#FFF8F5",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontWeight: 700,
                          fontSize: { xs: "12px", sm: "13px" },
                          color:
                            selectedPlan === "BASIC"
                              ? COLORS.PRIMARY
                              : "#2C1810",
                        }}
                      >
                        Basic Plan
                      </Typography>
                      <Radio
                        checked={selectedPlan === "BASIC"}
                        value="BASIC"
                        size="small"
                        sx={{
                          p: 0,
                          color: "#CBD5E1",
                          "&.Mui-checked": { color: COLORS.PRIMARY },
                        }}
                      />
                    </Box>
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 800,
                        fontSize: "13px",
                        color: "#2C1810",
                      }}
                    >
                      {basicPrice > 0
                        ? `₹${(basicPrice + getAddonTotal("BASIC")).toLocaleString("en-IN")}`
                        : "--"}
                    </Typography>
                  </Box>
                </Grid>

                <Grid size={{ xs: 6 }}>
                  <Box
                    onClick={() =>
                      setBookingForm({ ...bookingForm, plan: "STANDARD" })
                    }
                    sx={{
                      height: "100%",
                      p: 1.2,
                      borderRadius: "12px",
                      border: "1.5px solid",
                      borderColor:
                        selectedPlan === "STANDARD"
                          ? COLORS.PRIMARY
                          : "#EFE6D5",
                      bgcolor:
                        selectedPlan === "STANDARD" ? "#FFF8F5" : "#FFFFFF",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      display: "flex",
                      flexDirection: "column",
                      gap: 0.25,
                      "&:hover": {
                        borderColor:
                          selectedPlan === "STANDARD"
                            ? COLORS.PRIMARY
                            : "#FFD4BC",
                        bgcolor: "#FFF8F5",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontWeight: 700,
                          fontSize: { xs: "12px", sm: "13px" },
                          color:
                            selectedPlan === "STANDARD"
                              ? COLORS.PRIMARY
                              : "#2C1810",
                        }}
                      >
                        Standard Plan
                      </Typography>
                      <Radio
                        checked={selectedPlan === "STANDARD"}
                        value="STANDARD"
                        size="small"
                        sx={{
                          p: 0,
                          color: "#CBD5E1",
                          "&.Mui-checked": { color: COLORS.PRIMARY },
                        }}
                      />
                    </Box>
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 800,
                        fontSize: "13px",
                        color: "#2C1810",
                      }}
                    >
                      ₹{(standardPrice + getAddonTotal("STANDARD")).toLocaleString("en-IN")}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Grid>
          )}

          {/* Optional Add-ons (PRICE features) */}
          {activeAddons.length > 0 && (
            <Grid size={{ xs: 12 }}>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  fontSize: "12.5px",
                  color: "#2C1810",
                  mb: 0.75,
                }}
              >
                Optional Add-ons
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.85 }}>
                {activeAddons.map((addon) => {
                  const isChecked = selectedFeatureIds.includes(addon.id);
                  return (
                    <Box
                      key={addon.id}
                      onClick={() => toggleFeatureId(addon.id)}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 0.75,
                        px: 1.2,
                        py: 0.55,
                        borderRadius: "10px",
                        border: isChecked
                          ? `1.5px solid ${COLORS.PRIMARY}`
                          : "1px solid #EFE6D5",
                        bgcolor: isChecked ? "#FFF8F5" : "#FFFFFF",
                        cursor: "pointer",
                      }}
                    >
                      <Checkbox
                        size="small"
                        checked={isChecked}
                        onChange={() => toggleFeatureId(addon.id)}
                        onClick={(e) => e.stopPropagation()}
                        sx={{
                          p: 0,
                          color: "#CBD5E1",
                          "&.Mui-checked": { color: COLORS.PRIMARY },
                        }}
                      />
                      <Typography
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: "12.5px",
                          fontWeight: isChecked ? 700 : 500,
                          color: "#2C1810",
                        }}
                      >
                        {addon.title} (+₹{addon.price.toLocaleString("en-IN")})
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </Grid>
          )}

          {/* Saved Address Selector (Offline Services only) */}
          {!service?.isOnline && (
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth size="small">
                <InputLabel
                  id="customer-modal-address-label"
                  sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 600, color: "#7C6A60", fontSize: "13px" }}
                >
                  Select Venue Address
                </InputLabel>
                <Select
                  labelId="customer-modal-address-label"
                  label="Select Venue Address"
                  value={
                    bookingForm.customerAddressId &&
                    savedAddresses.some(
                      (a: any) =>
                        String(a.id) === String(bookingForm.customerAddressId),
                    )
                      ? String(bookingForm.customerAddressId)
                      : ""
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "__ADD_NEW__") {
                      setAddAddressModalOpen(true);
                      return;
                    }
                    setBookingForm({
                      ...bookingForm,
                      customerAddressId: Number(val),
                    });
                  }}
                  MenuProps={{
                    disableScrollLock: true,
                    slotProps: {
                      paper: {
                        sx: {
                          maxHeight: 240,
                          borderRadius: "14px",
                          border: "1px solid #EFE6D5",
                          zIndex: 1500,
                        },
                      },
                    },
                  }}
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "13px",
                    color: "#2C1810",
                  }}
                >
                  {savedAddresses.map((addr: any) => (
                    <MenuItem
                      key={addr.id}
                      value={String(addr.id)}
                      sx={{ fontFamily: FONTS.OUTFIT, whiteSpace: "normal", py: 0.9 }}
                    >
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.9 }}>
                        <HomeIcon sx={{ color: COLORS.PRIMARY, fontSize: 17, mt: 0.2, flexShrink: 0 }} />
                        <Box>
                          <Typography sx={{ fontFamily: FONTS.OUTFIT, fontWeight: 700, fontSize: "12.5px", color: "#2C1810" }}>
                            {addr.addressLabel || addr.venueType || "Address"}
                            {addr.city ? ` • ${addr.city}` : ""}
                            {addr.isDefault ? " (Default)" : ""}
                          </Typography>
                          <Typography sx={{ fontFamily: FONTS.OUTFIT, fontSize: "11.5px", color: "#7C6A60" }}>
                            {[addr.fullAddress, addr.city, addr.state, addr.pincode].filter(Boolean).join(", ")}
                          </Typography>
                        </Box>
                      </Box>
                    </MenuItem>
                  ))}
                  <MenuItem
                    value="__ADD_NEW__"
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      color: COLORS.PRIMARY,
                      borderTop: "1px solid #EFE6D5",
                    }}
                  >
                    <AddIcon sx={{ fontSize: 17, mr: 0.75 }} />
                    Add New Address
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>
          )}

          {/* Interactive Payment Option Cards */}
          <Grid size={{ xs: 12 }}>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "12.5px",
                color: "#2C1810",
                mb: 0.75,
              }}
            >
              Payment Option
            </Typography>
            <Grid container spacing={1.25}>
              <Grid size={{ xs: 6 }}>
                <Box
                  onClick={() =>
                    setBookingForm({ ...bookingForm, paymentOption: "TOKEN" })
                  }
                  sx={{
                    height: "100%",
                    p: 1.2,
                    borderRadius: "12px",
                    border: "1.5px solid",
                    borderColor:
                      bookingForm.paymentOption === "TOKEN"
                        ? COLORS.PRIMARY
                        : "#EFE6D5",
                    bgcolor:
                      bookingForm.paymentOption === "TOKEN"
                        ? "#FFF8F5"
                        : "#FFFFFF",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.25,
                    "&:hover": {
                      borderColor:
                        bookingForm.paymentOption === "TOKEN"
                          ? COLORS.PRIMARY
                          : "#FFD4BC",
                      bgcolor: "#FFF8F5",
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 700,
                        fontSize: { xs: "12px", sm: "13px" },
                        color:
                          bookingForm.paymentOption === "TOKEN"
                            ? COLORS.PRIMARY
                            : "#2C1810",
                      }}
                    >
                      Token Amount{exactTokenAmount > 0 ? ` (₹${exactTokenAmount.toLocaleString("en-IN")})` : ""}
                    </Typography>
                    <Radio
                      checked={bookingForm.paymentOption === "TOKEN"}
                      value="TOKEN"
                      size="small"
                      sx={{
                        p: 0,
                        color: "#CBD5E1",
                        "&.Mui-checked": { color: COLORS.PRIMARY },
                      }}
                    />
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: "10.5px",
                      color: "#7C6A60",
                      lineHeight: 1.2,
                    }}
                  >
                    Pay advance to confirm
                  </Typography>
                </Box>
              </Grid>

              <Grid size={{ xs: 6 }}>
                <Box
                  onClick={() =>
                    setBookingForm({ ...bookingForm, paymentOption: "FULL" })
                  }
                  sx={{
                    height: "100%",
                    p: 1.2,
                    borderRadius: "12px",
                    border: "1.5px solid",
                    borderColor:
                      bookingForm.paymentOption === "FULL"
                        ? COLORS.PRIMARY
                        : "#EFE6D5",
                    bgcolor:
                      bookingForm.paymentOption === "FULL"
                        ? "#FFF8F5"
                        : "#FFFFFF",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.25,
                    "&:hover": {
                      borderColor:
                        bookingForm.paymentOption === "FULL"
                          ? COLORS.PRIMARY
                          : "#FFD4BC",
                      bgcolor: "#FFF8F5",
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONTS.OUTFIT,
                        fontWeight: 700,
                        fontSize: { xs: "12px", sm: "13px" },
                        color:
                          bookingForm.paymentOption === "FULL"
                            ? COLORS.PRIMARY
                            : "#2C1810",
                      }}
                    >
                      Full Payment{activePlanPrice > 0 ? ` (₹${activePlanPrice.toLocaleString("en-IN")})` : ""}
                    </Typography>
                    <Radio
                      checked={bookingForm.paymentOption === "FULL"}
                      value="FULL"
                      size="small"
                      sx={{
                        p: 0,
                        color: "#CBD5E1",
                        "&.Mui-checked": { color: COLORS.PRIMARY },
                      }}
                    />
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: "10.5px",
                      color: "#7C6A60",
                      lineHeight: 1.2,
                    }}
                  >
                    Pay 100% upfront
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Grid>

          {/* Location Info Note (if offline service) */}
          {!service?.isOnline && defaultAddr && (
            <Grid size={{ xs: 12 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  bgcolor: "#FAF7F4",
                  p: 1,
                  borderRadius: "10px",
                  border: "1px solid #EFE6D5",
                }}
              >
                <LocationOnIcon
                  sx={{ fontSize: 16, color: COLORS.PRIMARY, flexShrink: 0 }}
                />
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "11px",
                    color: "#7C6A60",
                    lineHeight: 1.3,
                  }}
                >
                  Pooja Address:{" "}
                  <strong>
                    {defaultAddr.city ||
                      defaultAddr.addressLine1 ||
                      "Registered Address"}
                    {defaultAddr.state ? `, ${defaultAddr.state}` : ""}
                  </strong>
                </Typography>
              </Box>
            </Grid>
          )}

          {/* Special Instructions */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size="small"
              multiline
              rows={2}
              label="Special Instructions (Optional)"
              placeholder="Any special requests or rituals..."
              value={bookingForm.specialInstructions}
              onChange={(e) =>
                setBookingForm({
                  ...bookingForm,
                  specialInstructions: e.target.value,
                })
              }
              slotProps={{
                inputLabel: {
                  sx: {
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 600,
                    color: "#7C6A60",
                    fontSize: "12.5px",
                  },
                },
                input: {
                  sx: { fontFamily: FONTS.OUTFIT, fontSize: "13px" },
                },
              }}
            />
          </Grid>
        </Grid>

        {/* Action Buttons */}
        <Box
          sx={{
            mt: 2,
            display: "flex",
            flexDirection: "row",
            justifyContent: "flex-end",
            gap: 1.25,
          }}
        >
          {(() => {
            const actionBtnBaseSx = {
              textTransform: "none",
              borderRadius: "10px",
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: "13px",
              whiteSpace: "nowrap",
              height: "38px",
              px: { xs: 2, sm: 2.5 },
              flex: { xs: 1, sm: "0 0 auto" },
            } as const;
            return (
              <>
                <Button
                  type="button"
                  variant="outlined"
                  onClick={onClose}
                  disabled={submitting}
                  sx={{
                    ...actionBtnBaseSx,
                    color: "#64534A",
                    borderColor: "#E2D5C8",
                    "&:hover": {
                      borderColor: "#C8B8A8",
                      bgcolor: "#FAF7F4",
                      color: "#2C1810",
                    },
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  onClick={handleConfirmClick}
                  disabled={submitting}
                  sx={{
                    ...actionBtnBaseSx,
                    background: COLORS.PRIMARY,
                    color: "white",
                    boxShadow: "0 4px 12px rgba(255, 98, 0, 0.22)",
                    "&:hover": {
                      background: COLORS.PRIMARY_DARK,
                      boxShadow: "0 6px 16px rgba(255, 98, 0, 0.3)",
                    },
                  }}
                >
                  {submitting ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    "Confirm Booking"
                  )}
                </Button>
              </>
            );
          })()}
        </Box>
      </Box>
    </Modal>

    <AddAddressModal
      open={addAddressModalOpen}
      onClose={() => setAddAddressModalOpen(false)}
      onSuccess={(newAddr?: any) => {
        setAddAddressModalOpen(false);
        loadSavedAddresses(newAddr?.id);
        useUserStore.getState().fetchProfile(true);
      }}
    />
    </>
  );
}
