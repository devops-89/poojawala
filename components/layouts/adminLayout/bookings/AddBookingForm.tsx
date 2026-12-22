"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import {
  Box,
  Breadcrumbs,
  Button,
  Divider,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import { FormikProvider, useFormik } from "formik";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import * as Yup from "yup";

import { useEffect, useState } from "react";
import { createBookingByAdminAPI } from "@/api/bookingControllers";
import { getServicesAPI } from "@/api/serviceControllers";
import {
  createCustomerByAdminAPI,
  getAvailablePurohitsForBookingAPI,
  getCustomersListAPI,
} from "@/api/userControllers";
import FormikValidationSnackbar from "@/components/widgets/FormikValidationSnackbar";
import { useSnackbarStore } from "@/stores/snackbarStore";

import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";

import AddBookingCustomerSection from "./AddBookingCustomerSection";
import AddBookingPurohitSection from "./AddBookingPurohitSection";
import AddBookingServiceSection from "./AddBookingServiceSection";

import {
  EMAIL_STRICT_REGEX,
  EMAIL_STRICT_MESSAGE,
  ADDRESS_STRICT_REGEX,
  ADDRESS_STRICT_MESSAGE,
} from "@/utils/helpers";

const validationSchema = Yup.object().shape({
  customerId: Yup.string().when("isNewCustomer", {
    is: false,
    then: (schema) => schema.required("Customer is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  newCustomerName: Yup.string().when("isNewCustomer", {
    is: true,
    then: (schema) =>
      schema
        .trim()
        .required("Name is required")
        .min(2, "Name must be at least 2 characters")
        .matches(
          /^[a-zA-Z\s.]+$/,
          "Name should only contain letters and spaces",
        ),
    otherwise: (schema) => schema.notRequired(),
  }),
  newCustomerMobile: Yup.string().when("isNewCustomer", {
    is: true,
    then: (schema) =>
      schema
        .required("Mobile is required")
        .matches(/^\d{10}$/, "Must be exactly 10 digits"),
    otherwise: (schema) => schema.notRequired(),
  }),
  newCustomerEmail: Yup.string().when("isNewCustomer", {
    is: true,
    then: (schema) =>
      schema
        .trim()
        .required("Email is required")
        .matches(EMAIL_STRICT_REGEX, EMAIL_STRICT_MESSAGE),
    otherwise: (schema) => schema.notRequired(),
  }),
  newCustomerPassword: Yup.string().when("isNewCustomer", {
    is: true,
    then: (schema) =>
      schema.required("Password is required").min(6, "Min 6 chars"),
    otherwise: (schema) => schema.notRequired(),
  }),
  newCustomerAddress: Yup.string().when("isNewCustomer", {
    is: true,
    then: (schema) =>
      schema
        .trim()
        .required("Address is required")
        .matches(ADDRESS_STRICT_REGEX, ADDRESS_STRICT_MESSAGE),
    otherwise: (schema) => schema.notRequired(),
  }),
  newCustomerCity: Yup.string().when("isNewCustomer", {
    is: true,
    then: (schema) => schema.required("City is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  purohitId: Yup.string().required("Purohit is required"),
  serviceId: Yup.string().required("Service is required"),
  plan: Yup.string().required("Plan is required"),
  bookingDate: Yup.string().required("Booking date is required"),
  bookingMode: Yup.string().required("Booking mode is required"),
});

export default function AddBookingForm() {
  const router = useRouter();
  const { showSnackbar } = useSnackbarStore();
  const [customers, setCustomers] = useState<any[]>([]);
  const [purohits, setPurohits] = useState<any[]>([]);
  const [allServices, setAllServices] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [isCreatingCustomer, setIsCreatingCustomer] = useState(false);
  const [customerSearchText, setCustomerSearchText] = useState("");
  const [purohitSearchText, setPurohitSearchText] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Fetch Customers List
  useEffect(() => {
    const timer = setTimeout(() => {
      const fetchData = async () => {
        try {
          const custRes = await getCustomersListAPI(
            1,
            100,
            customerSearchText,
            "ACTIVE",
          );
          if (custRes.success) {
            const list = Array.isArray(custRes.data?.data)
              ? custRes.data.data
              : Array.isArray(custRes.data)
                ? custRes.data
                : Array.isArray(custRes.users)
                  ? custRes.users
                  : [];
            setCustomers(list);
          }
        } catch (error) {
          console.error("Error fetching customers:", error);
        }
      };
      fetchData();
    }, 500);
    return () => clearTimeout(timer);
  }, [customerSearchText]);

  const formik = useFormik({
    initialValues: {
      isNewCustomer: false,
      customerId: "",
      newCustomerName: "",
      newCustomerMobile: "",
      newCustomerEmail: "",
      newCustomerAddress: "",
      newCustomerCity: "",
      newCustomerPassword: "",
      bookingMode: "",
      purohitId: "",
      serviceId: "",
      plan: "basic",
      bookingDate: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        let finalCustomerId = values.customerId;
        let addressId = 1;

        if (values.isNewCustomer) {
          showSnackbar(
            "Please click Create Customer button to save the new customer first",
            "error",
          );
          setIsSubmitting(false);
          return;
        } else {
          const selectedCustomer = customers.find(
            (c) => c.id === Number(values.customerId),
          );
          const defaultAddr =
            selectedCustomer?.addresses?.find(
              (a: any) =>
                a.isDefault === true ||
                a.isdefault === true ||
                a.is_default === true ||
                String(a.isDefault).toLowerCase() === "true" ||
                String(a.isdefault).toLowerCase() === "true",
            ) || selectedCustomer?.addresses?.[0];
          addressId =
            defaultAddr?.id ||
            selectedCustomer?.customerProfile?.addresses?.[0]?.id ||
            1;
        }

        const res = await createBookingByAdminAPI({
          customerId: Number(finalCustomerId),
          purohitId: Number(values.purohitId),
          serviceId: Number(values.serviceId),
          customerAddressId: addressId,
          scheduledAt: new Date(values.bookingDate).toISOString(),
          bookingMode: values.bookingMode,
          plan: (values.plan || "basic").toUpperCase(),
        });

        if (res.success) {
          showSnackbar("Booking created successfully", "success");
          router.push("/admin/bookings");
        } else {
          showSnackbar(res.message || "Failed to create booking", "error");
        }
      } catch (error: any) {
        showSnackbar(
          error.response?.data?.message || "Error creating booking",
          "error",
        );
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
    setFieldTouched,
  } = formik;

  // Fetch Services filtered by Selected Customer's Default Address City & Booking Mode (Debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      const fetchServices = async () => {
        try {
          let customerCity = "";
          if (values.customerId) {
            const selectedCustomer = customers.find(
              (c) => c.id === Number(values.customerId),
            );
            const defaultAddress =
              selectedCustomer?.addresses?.find(
                (a: any) =>
                  a.isDefault === true ||
                  a.isdefault === true ||
                  a.is_default === true ||
                  String(a.isDefault).toLowerCase() === "true" ||
                  String(a.isdefault).toLowerCase() === "true",
              ) || selectedCustomer?.addresses?.[0];
            customerCity = defaultAddress?.city || selectedCustomer?.city || "";
          } else if (values.isNewCustomer && values.newCustomerCity) {
            customerCity = values.newCustomerCity;
          }

          const isOnline = values.bookingMode === "ONLINE";
          const isOffline = values.bookingMode === "OFFLINE";

          const res = await getServicesAPI(
            1,
            100,
            "",
            undefined,
            undefined,
            undefined,
            true, // isActive
            undefined, // isUpcomingFestival
            isOnline ? undefined : customerCity || undefined, // Online services are not restricted by customer city
            undefined,
            undefined,
            undefined,
            isOnline ? true : undefined, // isOnline filter for API
            isOffline ? true : undefined, // isOffline filter for API
          );
          if (res.success) {
            let list = Array.isArray(res.data?.data)
              ? res.data.data
              : Array.isArray(res.data)
                ? res.data
                : Array.isArray(res.services)
                  ? res.services
                  : [];

            // Strict client-side guarantee based on selected booking mode
            if (isOnline) {
              list = list.filter((s: any) => Boolean(s.isOnline));
            } else if (isOffline) {
              list = list.filter(
                (s: any) => Boolean(s.isOffline) || !s.isOnline,
              );
            }

            setAllServices(list);
          }
        } catch (error) {
          console.error("Error fetching services:", error);
        }
      };
      fetchServices();
    }, 500);
    return () => clearTimeout(timer);
  }, [
    values.customerId,
    values.newCustomerCity,
    values.isNewCustomer,
    customers,
    values.bookingMode,
  ]);

  // Update Plan default selection when Service or Booking Mode changes
  useEffect(() => {
    if (values.serviceId) {
      const selectedService = allServices.find(
        (s) => s.id === Number(values.serviceId),
      );
      const isOnline =
        values.bookingMode === "ONLINE" || Boolean(selectedService?.isOnline);

      if (isOnline) {
        setFieldValue("plan", "basic");
      } else {
        const plansObj = selectedService?.plans || {};
        const planKeys = Object.keys(plansObj).filter(
          (key) => plansObj[key] && typeof plansObj[key] === "object",
        );
        if (planKeys.length > 0 && !planKeys.includes(values.plan)) {
          setFieldValue("plan", planKeys[0]);
        }
      }
    }
  }, [
    values.serviceId,
    allServices,
    values.plan,
    values.bookingMode,
    setFieldValue,
  ]);

  // Fetch Purohits filtered by City, BookingMode & ServiceId
  useEffect(() => {
    const timer = setTimeout(() => {
      const fetchPurohits = async () => {
        if (values.customerId && values.bookingMode && values.serviceId) {
          const selectedCustomer = customers.find(
            (c) => c.id === Number(values.customerId),
          );
          const defaultAddress =
            selectedCustomer?.addresses?.find(
              (a: any) =>
                a.isDefault === true ||
                a.isdefault === true ||
                a.is_default === true ||
                String(a.isDefault).toLowerCase() === "true" ||
                String(a.isdefault).toLowerCase() === "true",
            ) || selectedCustomer?.addresses?.[0];
          const city =
            defaultAddress?.city ||
            selectedCustomer?.city ||
            values.newCustomerCity ||
            "";
          try {
            const purRes = await getAvailablePurohitsForBookingAPI(
              city,
              values.bookingMode,
              purohitSearchText,
              values.serviceId,
            );
            if (purRes.success) {
              let list = Array.isArray(purRes.data?.data)
                ? purRes.data.data
                : Array.isArray(purRes.data)
                  ? purRes.data
                  : Array.isArray(purRes.purohits)
                    ? purRes.purohits
                    : [];
              if (
                list.length === 0 &&
                city &&
                values.bookingMode === "OFFLINE"
              ) {
                const fallbackRes = await getAvailablePurohitsForBookingAPI(
                  "",
                  values.bookingMode,
                  purohitSearchText,
                  values.serviceId,
                );
                if (fallbackRes.success) {
                  list = Array.isArray(fallbackRes.data?.data)
                    ? fallbackRes.data.data
                    : Array.isArray(fallbackRes.data)
                      ? fallbackRes.data
                      : Array.isArray(fallbackRes.purohits)
                        ? fallbackRes.purohits
                        : [];
                }
              }
              setPurohits(list);
            }
          } catch (error) {
            console.error("Error fetching purohits:", error);
          }
        } else {
          setPurohits([]);
        }
      };
      fetchPurohits();
    }, 500);
    return () => clearTimeout(timer);
  }, [
    values.customerId,
    values.bookingMode,
    customers,
    purohitSearchText,
    values.serviceId,
    values.newCustomerCity,
  ]);

  const handleCreateCustomer = async () => {
    const {
      newCustomerName,
      newCustomerMobile,
      newCustomerEmail,
      newCustomerAddress,
      newCustomerCity,
      newCustomerPassword,
    } = values;
    if (
      !newCustomerName ||
      !newCustomerMobile ||
      !newCustomerEmail ||
      !newCustomerAddress ||
      !newCustomerCity ||
      !newCustomerPassword
    ) {
      showSnackbar("Please fill all new customer fields", "error");
      formik.validateForm();
      Object.keys(formik.values).forEach((field) => {
        if (field.startsWith("newCustomer"))
          formik.setFieldTouched(field, true);
      });
      return;
    }

    setIsCreatingCustomer(true);
    try {
      const res = await createCustomerByAdminAPI({
        firstName: newCustomerName.split(" ")[0],
        lastName: newCustomerName.split(" ").slice(1).join(" ") || "",
        phone: newCustomerMobile,
        email: newCustomerEmail,
        password: newCustomerPassword,
        address: newCustomerAddress,
        city: newCustomerCity,
      });

      if (res.success) {
        showSnackbar("Customer created successfully!", "success");
        const newCustomer = res.data?.data || res.data;
        setCustomers((prev) => [...prev, newCustomer]);
        setFieldValue("customerId", newCustomer.id);
        setFieldValue("isNewCustomer", false);
        setShowAddCustomer(false);

        // Clear new customer form inputs so they are fresh for next use
        setFieldValue("newCustomerName", "");
        setFieldValue("newCustomerMobile", "");
        setFieldValue("newCustomerEmail", "");
        setFieldValue("newCustomerAddress", "");
        setFieldValue("newCustomerCity", "");
        setFieldValue("newCustomerPassword", "");
      } else {
        showSnackbar(res.message || "Failed to create customer", "error");
      }
    } catch (error: any) {
      showSnackbar(
        error.response?.data?.message || "Error creating customer",
        "error",
      );
    } finally {
      setIsCreatingCustomer(false);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterMoment}>
      <FormikProvider value={formik}>
        <FormikValidationSnackbar />
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            width: "100%",
            maxWidth: "1280px",
            display: "flex",
            flexDirection: "column",
            gap: { xs: 2, sm: 3 },
            pb: { xs: 5, sm: 2 },
          }}
        >
          {/* Page Header */}
          <Box>
            <Breadcrumbs
              separator={<NavigateNextIcon fontSize="small" />}
              sx={{ mb: { xs: 1, sm: 1.5 } }}
            >
              <NextLink
                href="/admin/bookings"
                style={{
                  textDecoration: "none",
                  color: "#64748b",
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  fontSize: "13.5px",
                }}
              >
                Bookings
              </NextLink>
              <Typography
                sx={{
                  color: COLORS.PRIMARY,
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  fontSize: "13.5px",
                }}
              >
                Add Booking
              </Typography>
            </Breadcrumbs>
            <Typography
              variant="h1"
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                color: "#1e293b",
                fontSize: { xs: "1.45rem", sm: "1.8rem", md: "2.1rem" },
                lineHeight: 1.25,
              }}
            >
              Create New Booking
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                color: "#64748b",
                mt: 0.5,
                fontSize: { xs: "13px", sm: "14px" },
              }}
            >
              Manually create a booking on behalf of a customer.
            </Typography>
          </Box>

          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 2.5, md: 3.5 },
              borderRadius: { xs: "14px", sm: "16px" },
              border: "1px solid #EFEAE3",
              boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
              bgcolor: "white",
            }}
          >
            <Grid container spacing={{ xs: 1.8, sm: 2, md: 2.5 }}>
              {/* Row 1: Select Customer */}
              <AddBookingCustomerSection
                showAddCustomer={showAddCustomer}
                setShowAddCustomer={setShowAddCustomer}
                customers={customers}
                values={values}
                errors={errors}
                touched={touched}
                handleChange={handleChange}
                handleBlur={handleBlur}
                setFieldValue={setFieldValue}
                setFieldTouched={setFieldTouched}
                setCustomerSearchText={setCustomerSearchText}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                handleCreateCustomer={handleCreateCustomer}
                isCreatingCustomer={isCreatingCustomer}
              />

              {/* Row 2: Grid of Two: Booking Mode (Left) & Select Service (Right) */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 700,
                    fontSize: { xs: "12.5px", sm: "13px" },
                    mb: 0.5,
                    color: "#1e293b",
                  }}
                >
                  Booking Mode *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  select
                  name="bookingMode"
                  variant="outlined"
                  value={values.bookingMode}
                  onChange={(e) => {
                    const newMode = e.target.value;
                    handleChange(e);
                    setFieldValue("serviceId", "");
                    setFieldValue("plan", "basic");
                    setFieldValue("purohitId", "");
                  }}
                  onBlur={handleBlur}
                  error={touched.bookingMode && Boolean(errors.bookingMode)}
                  helperText={
                    touched.bookingMode && (errors.bookingMode as string)
                  }
                  slotProps={{
                    select: {
                      displayEmpty: true,
                    },
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "10px",
                      height: { xs: "40px", sm: "42px" },
                      fontSize: { xs: "13px", sm: "13.5px" },
                      fontFamily: FONTS.OUTFIT,
                    },
                  }}
                >
                  <MenuItem
                    value=""
                    disabled
                    sx={{ fontFamily: FONTS.OUTFIT, color: "#94a3b8" }}
                  >
                    Select Booking Mode
                  </MenuItem>
                  <MenuItem value="ONLINE" sx={{ fontFamily: FONTS.OUTFIT }}>
                    Online
                  </MenuItem>
                  <MenuItem value="OFFLINE" sx={{ fontFamily: FONTS.OUTFIT }}>
                    Offline
                  </MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 700,
                    fontSize: { xs: "12.5px", sm: "13px" },
                    mb: 0.5,
                    color: "#1e293b",
                  }}
                >
                  Select Service *
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  select
                  name="serviceId"
                  variant="outlined"
                  disabled={!values.bookingMode}
                  value={values.serviceId}
                  onChange={(e) => {
                    handleChange(e);
                    setFieldValue("purohitId", "");
                  }}
                  onBlur={handleBlur}
                  error={touched.serviceId && Boolean(errors.serviceId)}
                  helperText={
                    touched.serviceId ? (errors.serviceId as string) : undefined
                  }
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "10px",
                      height: { xs: "40px", sm: "42px" },
                      fontSize: { xs: "13px", sm: "13.5px" },
                      fontFamily: FONTS.OUTFIT,
                    },
                  }}
                  slotProps={{
                    select: {
                      displayEmpty: true,
                      MenuProps: {
                        anchorOrigin: {
                          vertical: "bottom",
                          horizontal: "left",
                        },
                        transformOrigin: {
                          vertical: "top",
                          horizontal: "left",
                        },
                        sx: { maxHeight: 350 },
                      },
                    },
                  }}
                >
                  <MenuItem
                    value=""
                    disabled
                    sx={{ fontFamily: FONTS.OUTFIT, color: "#94a3b8" }}
                  >
                    {!values.bookingMode
                      ? "Select Booking Mode first"
                      : values.bookingMode === "ONLINE"
                        ? "Select Online Service"
                        : "Select Offline Service"}
                  </MenuItem>
                  {allServices.length === 0 && Boolean(values.bookingMode) && (
                    <MenuItem
                      disabled
                      value=""
                      sx={{ fontFamily: FONTS.OUTFIT }}
                    >
                      {values.bookingMode === "ONLINE"
                        ? "No online services available"
                        : "No offline services available for selected city"}
                    </MenuItem>
                  )}
                  {allServices.map((s: any) => (
                    <MenuItem
                      key={s.id}
                      value={s.id}
                      sx={{ fontFamily: FONTS.OUTFIT }}
                    >
                      {s.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* Row 3: Service Details Card & Package Plan Cards */}
              <AddBookingServiceSection
                allServices={allServices}
                values={values}
                setFieldValue={setFieldValue}
              />

              {/* Row 4: Grid of Two: Select Purohit (Left) & Booking Date & Time (Right) */}
              <AddBookingPurohitSection
                purohits={purohits}
                values={values}
                errors={errors}
                touched={touched}
                handleBlur={handleBlur}
                setFieldValue={setFieldValue}
                setPurohitSearchText={setPurohitSearchText}
              />
            </Grid>

            <Divider sx={{ my: { xs: 3, sm: 4 }, borderColor: "#EFEAE3" }} />

            {/* Action Buttons */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
                gap: 1.5,
                width: "100%",
              }}
            >
              <Button
                component={NextLink}
                href="/admin/bookings"
                sx={{
                  color: "#64748b",
                  textTransform: "none",
                  fontWeight: 600,
                  fontFamily: FONTS.OUTFIT,
                  borderRadius: "10px",
                  width: { xs: "38%", sm: "auto" },
                  height: { xs: "44px", sm: "40px" },
                  px: 2.5,
                  border: "1px solid #E2E8F0",
                  "&:hover": { bgcolor: "#F8FAFC" },
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                variant="contained"
                sx={{
                  background: COLORS.PRIMARY,
                  color: "white",
                  textTransform: "none",
                  borderRadius: "10px",
                  fontWeight: 700,
                  fontSize: "14px",
                  fontFamily: FONTS.OUTFIT,
                  boxShadow: "none",
                  flex: { xs: 1, sm: "none" },
                  height: { xs: "44px", sm: "40px" },
                  px: 3.5,
                  "&:hover": {
                    background: COLORS.PRIMARY_DARK,
                    boxShadow: "none",
                  },
                }}
              >
                {isSubmitting ? "Creating..." : "Create Booking"}
              </Button>
            </Box>
          </Paper>
        </Box>
      </FormikProvider>
    </LocalizationProvider>
  );
}
