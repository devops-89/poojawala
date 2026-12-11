"use client";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import { extractServiceLanguages } from "@/utils/serviceDetailsUtils";
import {
  DUPLICATE_BOOKING_ERROR,
  ExistingBookingItem,
  fetchCustomerExistingBookings,
  getBookedSlotKeysForService,
  getScheduledSlotKey,
} from "@/utils/bookingSlotGuard";
import { customerCreateBookingAPI } from "@/api/bookingControllers";
import { getAllServicesAPI } from "@/api/serviceControllers";
import { getCustomerAddressesAPI } from "@/api/userControllers";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { useUserStore } from "@/stores/userStore";
import { Box, CircularProgress, Grid, Pagination } from "@mui/material";
import { City, State } from "@/utils/indianLocations";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import CustomerServiceCard from "./CustomerServiceCard";
import CustomerServicesBookingModal from "./CustomerServicesBookingModal";
import CustomerServicesEmptyState from "./CustomerServicesEmptyState";
import CustomerServicesFilters from "./CustomerServicesFilters";
import CustomerServicesHeader from "./CustomerServicesHeader";

export const ServicesPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isOffline = searchParams.get("isOffline") === "true";
  const isOnline = searchParams.get("isOnline") === "true";
  const urlTempleId = searchParams.get("templeId") || "";
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [selectedCategoryName, setSelectedCategoryName] =
    useState<string>("All Categories");
  const [userDefaultCity, setUserDefaultCity] = useState<string>("");
  const [userDefaultState, setUserDefaultState] = useState<string>("");
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  const showSnackbar = useSnackbarStore((state) => state.showSnackbar);
  const { profile, fetchProfile } = useUserStore();

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(
    null,
  );
  const [existingBookings, setExistingBookings] = useState<
    ExistingBookingItem[]
  >([]);
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingForm, setBookingForm] = useState<{
    scheduledAt: string;
    specialInstructions: string;
    bookingMode: string;
    paymentOption: string;
    language: string;
    plan: string;
    featureIds: number[];
    customerAddressId: string | number;
  }>({
    scheduledAt: "",
    specialInstructions: "",
    bookingMode: "OFFLINE",
    paymentOption: "",
    language: "Hindi",
    plan: "BASIC",
    featureIds: [],
    customerAddressId: "",
  });

  useEffect(() => {
    let isMounted = true;

    // Online services do not need address or location lookup
    if (isOnline) {
      setSelectedCity("All");
      setSelectedState("All");
      const urlSearch = searchParams.get("search");
      const urlCategoryId = searchParams.get("categoryId");
      const urlCategory = searchParams.get("category");
      const urlPage = searchParams.get("page");
      if (urlSearch) setSearchTerm(urlSearch);
      if (urlCategoryId) setSelectedCategoryId(urlCategoryId);
      if (urlCategory) setSelectedCategoryName(urlCategory);
      if (urlPage && !isNaN(Number(urlPage))) setPage(Number(urlPage));
      setIsInitialized(true);
      return;
    }

    const urlState = searchParams.get("state");
    const urlCity = searchParams.get("city");
    const urlSearch = searchParams.get("search");
    const urlCategoryId = searchParams.get("categoryId");
    const urlCategory = searchParams.get("category");
    const urlPage = searchParams.get("page");

    if (
      urlTempleId ||
      urlState ||
      urlCity ||
      urlSearch ||
      urlCategoryId ||
      urlCategory ||
      urlPage
    ) {
      if (urlTempleId && !urlState && !urlCity) {
        setSelectedState("All");
        setSelectedCity("All");
      }
      if (urlState) setSelectedState(urlState);
      if (urlCity) setSelectedCity(urlCity);
      else if (urlState) setSelectedCity("All");
      if (urlSearch) setSearchTerm(urlSearch);
      if (urlCategoryId) setSelectedCategoryId(urlCategoryId);
      if (urlCategory) setSelectedCategoryName(urlCategory);
      if (urlPage && !isNaN(Number(urlPage))) setPage(Number(urlPage));
      setIsInitialized(true);
      return;
    }

    const initLocation = async () => {
      const extractAddressList = (resObj: any) => {
        if (!resObj) return [];
        if (Array.isArray(resObj)) return resObj;
        if (Array.isArray(resObj?.data?.data)) return resObj.data.data;
        if (Array.isArray(resObj?.data?.addresses))
          return resObj.data.addresses;
        if (Array.isArray(resObj?.data)) return resObj.data;
        if (Array.isArray(resObj?.addresses)) return resObj.addresses;
        return [];
      };

      const findDefaultAddress = (list: any[]) => {
        if (!Array.isArray(list) || list.length === 0) return null;
        const found = list.find(
          (a: any) =>
            a?.isDefault === true ||
            a?.isdefault === true ||
            a?.is_default === true ||
            String(a?.isDefault).toLowerCase() === "true" ||
            String(a?.isdefault).toLowerCase() === "true" ||
            String(a?.is_default).toLowerCase() === "true" ||
            a?.isDefault === 1 ||
            a?.isdefault === 1 ||
            a?.is_default === 1,
        );
        return found || list[0];
      };

      let addresses: any[] = [];
      try {
        const addrRes = await getCustomerAddressesAPI();
        addresses = extractAddressList(addrRes);
      } catch (e) {
        console.error("Failed to fetch customer addresses:", e);
      }

      if (addresses.length === 0) {
        const profileRes = await fetchProfile();
        if (!isMounted) return;
        const currentProfile = profileRes || useUserStore.getState().profile;
        const userObj = currentProfile?.data || currentProfile;
        addresses = extractAddressList(currentProfile).concat(
          extractAddressList(userObj),
        );
      }

      const defaultAddr = findDefaultAddress(addresses);
      if (!isOnline) {
        const storedCity =
          (typeof window !== "undefined" &&
            (sessionStorage.getItem("user_selected_city") ||
              localStorage.getItem("user_selected_city"))) ||
          "";
        const storedState =
          (typeof window !== "undefined" &&
            (sessionStorage.getItem("user_selected_state") ||
              localStorage.getItem("user_selected_state"))) ||
          "";

        if (defaultAddr?.city) {
          const city = String(defaultAddr.city).trim();
          setUserDefaultCity(city);
          setSelectedCity(city);
        } else if (storedCity) {
          setUserDefaultCity(storedCity);
          setSelectedCity(storedCity);
        }

        if (defaultAddr?.state) {
          const state = String(defaultAddr.state).trim();
          setUserDefaultState(state);
          setSelectedState(state);
        } else if (storedState) {
          setUserDefaultState(storedState);
          setSelectedState(storedState);
        }
      } else {
        setSelectedCity("All");
        setSelectedState("All");
      }
      setIsInitialized(true);
    };

    initLocation();
    return () => {
      isMounted = false;
    };
  }, [searchParams, isOnline, isOffline]);

  useEffect(() => {
    if (isOnline) {
      setSelectedCity("All");
      setSelectedState("All");
    }
  }, [isOnline]);

  const bookedSlotKeys = useMemo(
    () => getBookedSlotKeysForService(existingBookings, selectedServiceId),
    [existingBookings, selectedServiceId],
  );

  const handleOpenBooking = (serviceId: number) => {
    setSelectedServiceId(serviceId);
    const targetService = filteredServices.find((s) => s.id === serviceId);
    const defaultMode = targetService?.isOnline ? "ONLINE" : "OFFLINE";
    setBookingForm((prev) => ({
      ...prev,
      bookingMode: defaultMode,
      plan: "BASIC",
      featureIds: [],
      customerAddressId: "",
    }));
    setBookingModalOpen(true);
    fetchCustomerExistingBookings().then((list) => setExistingBookings(list));
  };

  const handleCloseBooking = () => {
    setBookingModalOpen(false);
    setSelectedServiceId(null);
    setBookingForm({
      scheduledAt: "",
      specialInstructions: "",
      bookingMode: "ONLINE",
      paymentOption: "",
      language: "Hindi",
      plan: "BASIC",
      featureIds: [],
      customerAddressId: "",
    });
  };

  const handleBookNowSubmit = async () => {
    if (!bookingForm.scheduledAt) {
      showSnackbar("Please select a scheduled date and time", "error");
      return;
    }
    const localTimeStr = bookingForm.scheduledAt.replace("Z", "");
    const scheduledTimeMs = new Date(localTimeStr).getTime();
    const nowMs = Date.now();
    if (scheduledTimeMs <= nowMs) {
      showSnackbar(
        "The selected time slot has already passed. Please select a future time slot.",
        "error",
      );
      return;
    }
    if (scheduledTimeMs < nowMs + 2 * 60 * 60 * 1000) {
      showSnackbar(
        "Pooja bookings require at least 2 hours advance booking. Please choose a future time slot.",
        "error",
      );
      return;
    }

    const targetService = filteredServices.find(
      (s) => s.id === selectedServiceId,
    );
    const serviceLangs = extractServiceLanguages(targetService?.languages);
    if (
      serviceLangs.length > 0 &&
      bookingForm.language &&
      !serviceLangs.includes(bookingForm.language)
    ) {
      showSnackbar(
        `Selected language "${bookingForm.language}" is not available for this service. Please select from: ${serviceLangs.join(", ")}`,
        "error",
      );
      return;
    }

    if (!bookingForm.paymentOption) {
      showSnackbar(
        "Please select a payment option (Token Amount or Full Payment)",
        "error",
      );
      return;
    }
    setSubmittingBooking(true);
    try {
      const targetSlotKey = getScheduledSlotKey(bookingForm.scheduledAt);
      if (targetSlotKey && bookedSlotKeys.has(targetSlotKey)) {
        showSnackbar(DUPLICATE_BOOKING_ERROR, "error");
        setSubmittingBooking(false);
        return;
      }

      const latestBookings = await fetchCustomerExistingBookings();
      if (latestBookings.length > 0) {
        setExistingBookings(latestBookings);
        if (
          targetSlotKey &&
          getBookedSlotKeysForService(latestBookings, selectedServiceId).has(
            targetSlotKey,
          )
        ) {
          showSnackbar(DUPLICATE_BOOKING_ERROR, "error");
          setSubmittingBooking(false);
          return;
        }
      }

      let customerAddressId: any = bookingForm.customerAddressId || null;
      if (!customerAddressId) {
        let defaultAddr: any = null;
        const currentProfile = useUserStore.getState().profile;
        const userObj = currentProfile?.data || currentProfile;
        const addresses = userObj?.addresses || profile?.addresses;
        if (addresses && addresses.length > 0) {
          defaultAddr =
            addresses.find((a: any) => a.isDefault === true) || addresses[0];
          customerAddressId = defaultAddr.id;
        }
      }

      const targetService = filteredServices.find(
        (s) => s.id === selectedServiceId,
      );
      const finalBookingMode = targetService?.isOnline ? "ONLINE" : "OFFLINE";

      if (!customerAddressId && finalBookingMode === "OFFLINE") {
        showSnackbar(
          "No address found. Please add an address in your profile first.",
          "error",
        );
        setSubmittingBooking(false);
        return;
      }

      const payload: any = {
        serviceId: Number(selectedServiceId),
        scheduledAt: bookingForm.scheduledAt,
        customerAddressId: customerAddressId ? Number(customerAddressId) : null,
        specialInstructions: bookingForm.specialInstructions || "",
        plan: (bookingForm.plan || "BASIC").toUpperCase(),
        paymentOption: bookingForm.paymentOption,
        bookingMode: finalBookingMode,
        ...(Array.isArray(bookingForm.featureIds) &&
        bookingForm.featureIds.length > 0
          ? { featureIds: bookingForm.featureIds.map(Number) }
          : {}),
        customFields: {
          language: bookingForm.language || "Hindi",
        },
      };

      const res = await customerCreateBookingAPI(payload);
      if (res.success || res.statusCode === 201 || res.statusCode === 200) {
        handleCloseBooking();

        const resData = res.data?.data || res.data || res;
        const paymentUrl =
          resData?.payment?.paymentUrl ||
          resData?.paymentUrl ||
          resData?.razorpayPaymentLinkId ||
          resData?.paymentLink ||
          resData?.razorpayPaymentLink ||
          resData?.short_url ||
          res?.data?.payment?.paymentUrl ||
          res?.payment?.paymentUrl;

        if (
          paymentUrl &&
          typeof paymentUrl === "string" &&
          (paymentUrl.startsWith("http://") ||
            paymentUrl.startsWith("https://"))
        ) {
          if (typeof window !== "undefined") {
            sessionStorage.setItem("booking_payment_pending", "true");
          }
          showSnackbar("Redirecting to payment...", "info");
          window.location.href = paymentUrl;
        } else {
          showSnackbar("Booking request created successfully!", "success");
          router.push("/customer/bookings");
        }
      }
    } catch (error: any) {
      console.error("Booking failed:", error);
      showSnackbar(
        error.response?.data?.message || "Failed to create booking request",
        "error",
      );
    } finally {
      setSubmittingBooking(false);
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      if (searchTerm !== debouncedSearch) {
        setPage(1);
      }
    }, 500);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const handleStateChange = useCallback((val: string) => {
    setSelectedState(val);
    setSelectedCity("All");
    setPage(1);
    if (typeof window !== "undefined") {
      if (val && val !== "All") {
        sessionStorage.setItem("user_selected_state", val);
        localStorage.setItem("user_selected_state", val);
      } else {
        sessionStorage.removeItem("user_selected_state");
        localStorage.removeItem("user_selected_state");
      }
      sessionStorage.removeItem("user_selected_city");
      localStorage.removeItem("user_selected_city");
    }
  }, []);

  const handleCityChange = useCallback((val: string) => {
    setSelectedCity(val);
    setPage(1);
    if (typeof window !== "undefined") {
      if (val && val !== "All") {
        sessionStorage.setItem("user_selected_city", val);
        localStorage.setItem("user_selected_city", val);
      } else {
        sessionStorage.removeItem("user_selected_city");
        localStorage.removeItem("user_selected_city");
      }
    }
  }, []);

  const handleCategoryChange = useCallback((catId: string, catName: string) => {
    setSelectedCategoryId(catId);
    setSelectedCategoryName(catName);
    setPage(1);
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    const fetchServices = async () => {
      setLoading(true);
      try {
        const cityParam =
          !isOnline &&
          selectedCity &&
          selectedCity !== "All" &&
          selectedCity !== "All Cities"
            ? selectedCity
            : undefined;
        const stateParam =
          !isOnline &&
          selectedState &&
          selectedState !== "All" &&
          selectedState !== "All States"
            ? selectedState
            : undefined;
        const catIdParam =
          selectedCategoryId &&
          selectedCategoryId !== "All" &&
          selectedCategoryId !== "All Categories"
            ? selectedCategoryId
            : undefined;

        const res = await getAllServicesAPI(
          page,
          6,
          debouncedSearch,
          true,
          urlTempleId ? undefined : cityParam,
          urlTempleId ? undefined : stateParam,
          catIdParam,
          urlTempleId || undefined,
          Boolean(urlTempleId),
          isOnline ? true : undefined,
          isOffline ? true : undefined,
        );
        let rawList: any[] = [];
        if (res.success) {
          const d = res.data;
          if (d?.data && Array.isArray(d.data)) {
            rawList = d.data;
          } else if (Array.isArray(d)) {
            rawList = d;
          } else if (Array.isArray(res.services)) {
            rawList = res.services;
          }
        }

        // Filter only active services (isActive: true) and strictly match templeId when provided
        const activeServices = rawList.filter((item: any) => {
          if (!item || item.isActive === false) return false;
          if (urlTempleId) {
            const itemTempleId = item.templeId ?? item.temple?.id;
            return (
              itemTempleId !== undefined &&
              itemTempleId !== null &&
              String(itemTempleId) === String(urlTempleId)
            );
          }
          return true;
        });

        const d = res?.data;
        const pagination = d?.pagination || res?.pagination || d;
        const total = urlTempleId
          ? activeServices.length
          : pagination?.total ||
            pagination?.totalCount ||
            d?.total ||
            activeServices.length;
        const tPages = urlTempleId
          ? Math.max(1, Math.ceil(activeServices.length / 6))
          : pagination?.totalPages ||
            pagination?.pageCount ||
            Math.ceil(total / 6) ||
            1;
        setTotalPages(tPages);
        setServices(activeServices);
      } catch (error) {
        console.error("Failed to fetch services:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, [
    page,
    debouncedSearch,
    selectedCity,
    selectedState,
    selectedCategoryId,
    urlTempleId,
    isInitialized,
    isOffline,
    isOnline,
  ]);

  // All Indian States from country-state-city
  const indianStates = useMemo(() => State.getStatesOfCountry("IN") || [], []);
  const stateOptions = useMemo(
    () => indianStates.map((s) => s.name).sort((a, b) => a.localeCompare(b)),
    [indianStates],
  );

  // Selected State object
  const selectedStateObj = useMemo(() => {
    if (!selectedState || selectedState === "All") return null;
    return indianStates.find(
      (s) => s.name.toLowerCase().trim() === selectedState.toLowerCase().trim(),
    );
  }, [selectedState, indianStates]);

  // City options for the selected state
  const cityOptions = useMemo(() => {
    const rawCities = selectedStateObj
      ? City.getCitiesOfState("IN", selectedStateObj.isoCode) || []
      : [];
    const names = rawCities.map((c) => c.name);
    return Array.from(new Set(names)).sort((a, b) => a.localeCompare(b));
  }, [selectedStateObj]);

  // Display services returned directly by the paginated API (6 per page)
  const filteredServices = services;

  return (
    <Box>
      <CustomerServicesHeader isOffline={isOffline} isOnline={isOnline} />

      <CustomerServicesFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        hideLocationFilters={isOnline}
        stateOptions={isOnline ? undefined : stateOptions}
        selectedState={isOnline ? undefined : selectedState}
        onStateChange={isOnline ? undefined : handleStateChange}
        selectedCategory={selectedCategoryName || selectedCategoryId}
        onCategoryChange={handleCategoryChange}
        cityOptions={isOnline ? undefined : cityOptions}
        selectedCity={isOnline ? undefined : selectedCity}
        onCityChange={isOnline ? undefined : handleCityChange}
      />

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress sx={{ color: COLORS.PRIMARY }} />
        </Box>
      ) : filteredServices.length === 0 ? (
        <CustomerServicesEmptyState
          selectedCity={isOnline ? "All" : selectedCity}
          selectedState={isOnline ? "All" : selectedState}
          onReset={() => {
            if (!isOnline) {
              setSelectedState("All");
              setSelectedCity("All");
            }
            setSelectedCategoryId("");
            setSelectedCategoryName("All Categories");
            setSearchTerm("");
            setPage(1);
            if (urlTempleId) {
              router.replace("/customer/services");
            }
          }}
        />
      ) : (
        <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
          {filteredServices.map((service, idx) => (
            <CustomerServiceCard
              key={service?.id || idx}
              service={service}
              onBookNow={handleOpenBooking}
            />
          ))}
        </Grid>
      )}

      {!loading && filteredServices.length > 0 && totalPages > 1 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            mt: { xs: 4, md: 6 },
            mb: { xs: 2, md: 4 },
          }}
        >
          <Pagination
            count={totalPages || 1}
            page={page}
            onChange={(_, value) => {
              setPage(value);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            shape="rounded"
            size="medium"
            sx={{
              "& .MuiPagination-ul": {
                flexWrap: "wrap",
                justifyContent: "center",
                rowGap: 0.75,
              },
              "& .MuiPaginationItem-root": {
                fontFamily: FONTS.OUTFIT,
                fontWeight: 600,
                fontSize: { xs: "13px", sm: "14px" },
                color: "#2C1810",
                borderRadius: "10px",
                border: "1px solid #EFE6D5",
                bgcolor: "#FFFFFF",
                mx: { xs: 0.2, sm: 0.4 },
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: "#FAF4EE",
                  borderColor: "#FFD4BC",
                  color: COLORS.PRIMARY,
                },
                "&.Mui-selected": {
                  bgcolor: COLORS.PRIMARY,
                  color: "#FFFFFF",
                  borderColor: COLORS.PRIMARY,
                  fontWeight: 800,
                  boxShadow: "0 4px 12px rgba(255, 98, 0, 0.28)",
                  "&:hover": {
                    bgcolor: COLORS.PRIMARY_DARK,
                  },
                },
              },
            }}
          />
        </Box>
      )}

      <CustomerServicesBookingModal
        open={bookingModalOpen}
        onClose={handleCloseBooking}
        bookingForm={bookingForm}
        setBookingForm={setBookingForm}
        onSubmit={handleBookNowSubmit}
        submitting={submittingBooking}
        service={filteredServices.find((s) => s.id === selectedServiceId)}
        bookedSlotKeys={bookedSlotKeys}
      />
    </Box>
  );
};

export default ServicesPage;
