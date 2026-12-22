"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import {
  Box,
  Breadcrumbs,
  Button,
  Divider,
  Paper,
  Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import { FormikProvider, useFormik } from "formik";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import * as Yup from "yup";

import { useEffect, useState } from "react";
import { createAstrologyBookingByAdminAPI } from "@/api/bookingControllers";
import {
  createCustomerByAdminAPI,
  getAstrologersAPI,
  getCustomersListAPI,
} from "@/api/userControllers";
import FormikValidationSnackbar from "@/components/widgets/FormikValidationSnackbar";
import { useSnackbarStore } from "@/stores/snackbarStore";

import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import moment from "moment";

import AddBookingCustomerSection from "./AddBookingCustomerSection";
import AddBookingAstrologerSection from "./AddBookingAstrologerSection";
import AddBookingScheduleSection from "./AddBookingScheduleSection";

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
  astrologerId: Yup.string().required("Astrologer is required"),
  bookingDate: Yup.string().required("Booking date & time is required"),
});

export default function AddAstrologyBookingForm() {
  const router = useRouter();
  const { showSnackbar } = useSnackbarStore();
  const [customers, setCustomers] = useState<any[]>([]);
  const [astrologers, setAstrologers] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [isCreatingCustomer, setIsCreatingCustomer] = useState(false);
  const [customerSearchText, setCustomerSearchText] = useState("");
  const [astrologerSearchText, setAstrologerSearchText] = useState("");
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

  // Fetch Astrologers List
  useEffect(() => {
    const timer = setTimeout(() => {
      const fetchAstrologers = async () => {
        try {
          const res = await getAstrologersAPI(
            1,
            100,
            astrologerSearchText,
            "APPROVED",
            "ACTIVE",
          );
          if (res.success) {
            const list = Array.isArray(res.data?.data)
              ? res.data.data
              : Array.isArray(res.data?.users)
                ? res.data.users
                : Array.isArray(res.data)
                  ? res.data
                  : [];
            setAstrologers(list);
          }
        } catch (error) {
          console.error("Error fetching astrologers:", error);
        }
      };
      fetchAstrologers();
    }, 400);
    return () => clearTimeout(timer);
  }, [astrologerSearchText]);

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
      astrologerId: "",
      bookingDate: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        let finalCustomerId = values.customerId;

        if (values.isNewCustomer) {
          showSnackbar(
            "Please click Create Customer button to save the new customer first",
            "error",
          );
          setIsSubmitting(false);
          return;
        }

        const res = await createAstrologyBookingByAdminAPI({
          customerId: Number(finalCustomerId),
          astrologerId: Number(values.astrologerId),
          scheduledAt: moment(values.bookingDate).toISOString(true),
        });

        if (res.success) {
          showSnackbar("Astrology booking created successfully", "success");
          router.push("/admin/astrology-bookings");
        } else {
          showSnackbar(
            res.message || "Failed to create astrology booking",
            "error",
          );
        }
      } catch (error: any) {
        showSnackbar(
          error.response?.data?.message || "Error creating astrology booking",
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

  const handleCreateCustomer = async () => {
    const {
      newCustomerName,
      newCustomerMobile,
      newCustomerEmail,
      newCustomerPassword,
      newCustomerAddress,
      newCustomerCity,
    } = values;

    if (
      !newCustomerName ||
      !newCustomerMobile ||
      !newCustomerEmail ||
      !newCustomerPassword ||
      !newCustomerAddress ||
      !newCustomerCity
    ) {
      showSnackbar("Please fill all new customer fields", "error");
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
          autoComplete="off"
          sx={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: { xs: 2, sm: 2.5, md: 3 },
          }}
        >
          {/* Page Header */}
          <Box>
            <Breadcrumbs
              separator={<NavigateNextIcon fontSize="small" />}
              sx={{ mb: { xs: 1, sm: 1.5 } }}
            >
              <NextLink
                href="/admin/astrology-bookings"
                style={{
                  textDecoration: "none",
                  color: "#64748b",
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 600,
                  fontSize: "13.5px",
                }}
              >
                Astrology Bookings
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
              variant="h4"
              sx={{
                fontWeight: 800,
                color: "#1e293b",
                fontFamily: FONTS.OUTFIT,
                fontSize: { xs: "22px", sm: "26px", md: "30px" },
                lineHeight: 1.2,
              }}
            >
              Add Astrology Booking
            </Typography>
          </Box>

          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3, md: 3.5 },
              borderRadius: "16px",
              border: "1px solid #EFEAE3",
              bgcolor: "white",
              boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
            }}
          >
            <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
              {/* Row 1: Select or Create Customer */}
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

              {/* Row 2: Select Astrologer & Booking Schedule Date & Time */}
              <AddBookingAstrologerSection
                astrologers={astrologers}
                values={values}
                errors={errors}
                touched={touched}
                handleBlur={handleBlur}
                setFieldValue={setFieldValue}
                setAstrologerSearchText={setAstrologerSearchText}
                scheduleComponent={
                  <AddBookingScheduleSection
                    values={values}
                    errors={errors}
                    touched={touched}
                    setFieldValue={setFieldValue}
                  />
                }
              />
            </Grid>

            <Divider
              sx={{ my: { xs: 2.5, sm: 3.5 }, borderColor: "#EFEAE3" }}
            />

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
                href="/admin/astrology-bookings"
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
                  fontSize: { xs: "13px", sm: "13.5px" },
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
                  fontSize: { xs: "13px", sm: "14px" },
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
