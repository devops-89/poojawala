"use client";

import { sendOtpAPI } from "@/api/userControllers";
import SignUpBrandingSide from "@/components/layouts/userPages/components/SignUpBrandingSide";
import SignUpStep1Personal from "@/components/layouts/userPages/components/SignUpStep1Personal";
import SignUpStep2Address from "@/components/layouts/userPages/components/SignUpStep2Address";
import SignUpStepperHeader from "@/components/layouts/userPages/components/SignUpStepperHeader";
import { useSnackbarStore } from "@/stores/snackbarStore";
import {
  extractBackendErrorMessage,
  EMAIL_STRICT_REGEX,
  EMAIL_STRICT_MESSAGE,
  ADDRESS_STRICT_REGEX,
  ADDRESS_STRICT_MESSAGE,
  ADDRESS_LABEL_REGEX,
  ADDRESS_LABEL_MESSAGE,
  PINCODE_REGEX,
  PINCODE_MESSAGE,
  CITY_STATE_REGEX,
  CITY_MESSAGE,
  STATE_MESSAGE,
  sanitizeAddressInput,
  sanitizeLettersOnly,
  sanitizePincodeInput,
} from "@/utils/helpers";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Box, Button, Container, Typography } from "@mui/material";
import { Form, Formik, useFormikContext } from "formik";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import * as Yup from "yup";
import { FONTS } from "@/utils/fonts";

const today = new Date();
const fifteenYearsAgo = new Date(
  today.getFullYear() - 15,
  today.getMonth(),
  today.getDate(),
);

const step1ValidationSchema = Yup.object().shape({
  firstName: Yup.string().required("First name is required"),
  lastName: Yup.string().required("Last name is required"),
  email: Yup.string()
    .matches(EMAIL_STRICT_REGEX, EMAIL_STRICT_MESSAGE)
    .required("Email is required"),
  phone: Yup.string()
    .matches(
      /^[6-9][0-9]{9}$/,
      "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9",
    )
    .required("Phone number is required"),
  dob: Yup.string()
    .required("Date of birth is required")
    .test("is-valid-date", "Please enter a valid Date of Birth", (val) => {
      if (!val) return false;
      const d = new Date(val);
      return !isNaN(d.getTime());
    })
    .test(
      "is-15-years-old",
      "Date of birth must be at least 15 years ago",
      (val) => {
        if (!val) return false;
        const d = new Date(val);
        return !isNaN(d.getTime()) && d <= fifteenYearsAgo;
      },
    ),
  birthPlace: Yup.string().required("Birth place is required"),
  rashi: Yup.string().trim().required("Rashi is required"),
  gotra: Yup.string().optional(),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Confirm Password is required"),
});

const fullValidationSchema = step1ValidationSchema.concat(
  Yup.object().shape({
    addressLabel: Yup.string()
      .trim()
      .matches(ADDRESS_LABEL_REGEX, ADDRESS_LABEL_MESSAGE)
      .required("Address label is required"),
    fullAddress: Yup.string()
      .trim()
      .required("Full address is required")
      .matches(ADDRESS_STRICT_REGEX, ADDRESS_STRICT_MESSAGE),
    city: Yup.string()
      .trim()
      .matches(CITY_STATE_REGEX, CITY_MESSAGE)
      .required("City is required"),
    state: Yup.string()
      .trim()
      .matches(CITY_STATE_REGEX, STATE_MESSAGE)
      .required("State is required"),
    pincode: Yup.string()
      .trim()
      .matches(PINCODE_REGEX, PINCODE_MESSAGE)
      .required("Pincode is required"),
  }),
);

function FormikValuesPersist({ currentStep }: { currentStep: number }) {
  const { values } = useFormikContext<any>();
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("signup_form_values", JSON.stringify(values));
      } catch (e) {}
    }
  }, [values, currentStep]);
  return null;
}

export default function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showSnackbar } = useSnackbarStore();

  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);

  const [formInitialValues, setFormInitialValues] = useState<any>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dob: "",
    birthPlace: "",
    rashi: "",
    gotra: "",
    password: "",
    confirmPassword: "",

    venueType: "HOME",
    addressLabel: "Home",
    fullAddress: "",
    city: "",
    state: "",
    pincode: "",
    latitude: "",
    longitude: "",
    isDefault: true,
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved =
          sessionStorage.getItem("signup_form_values") ||
          sessionStorage.getItem("signupData");
        if (saved) {
          const parsed = JSON.parse(saved);
          setFormInitialValues((prev: any) => ({ ...prev, ...parsed }));
        }
      } catch (e) {}

      const stepParam = searchParams?.get("step");
      const savedStep = sessionStorage.getItem("signup_current_step");
      if (stepParam === "2" || savedStep === "2") {
        setCurrentStep(2);
      }
    }
  }, [searchParams]);

  let redirectParam = searchParams?.get("redirect");
  const serviceIdParam = searchParams?.get("serviceId");
  const astrologerIdParam = searchParams?.get("astrologerId");
  if (!redirectParam) {
    if (astrologerIdParam) {
      redirectParam = `/customer/astrologers/${astrologerIdParam}`;
    } else if (serviceIdParam) {
      redirectParam = `/customer/services/${serviceIdParam}`;
    } else if (typeof window !== "undefined") {
      redirectParam = sessionStorage.getItem("post_login_redirect");
    }
  }

  useEffect(() => {
    if (redirectParam && typeof window !== "undefined") {
      sessionStorage.setItem("post_login_redirect", redirectParam);
    }
  }, [redirectParam]);

  useEffect(() => {
    const fromParam = searchParams?.get("from");
    if (fromParam === "book-now" || fromParam === "booking") {
      showSnackbar("For booking, you have to register yourself first.", "info");
    }
  }, [searchParams, showSnackbar]);

  // Permitting access to /sign-up even if already logged in

  const handleFetchCurrentLocation = (setFieldValue: any) => {
    if (!navigator.geolocation) {
      showSnackbar("Geolocation is not supported by your browser", "error");
      return;
    }
    setIsFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude.toString();
        const lon = position.coords.longitude.toString();

        setFieldValue("latitude", lat);
        setFieldValue("longitude", lon);

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
          );
          if (res.ok) {
            const data = await res.json();
            const addressObj = data.address || {};

            setFieldValue(
              "fullAddress",
              sanitizeAddressInput(data.display_name || ""),
            );
            setFieldValue(
              "city",
              sanitizeLettersOnly(
                addressObj.city ||
                  addressObj.town ||
                  addressObj.village ||
                  addressObj.state_district ||
                  "",
              ).slice(0, 60),
            );
            setFieldValue(
              "state",
              sanitizeLettersOnly(addressObj.state || "").slice(0, 60),
            );
            setFieldValue(
              "pincode",
              sanitizePincodeInput(addressObj.postcode || ""),
            );
          }
        } catch (err) {
          console.error("Failed to reverse geocode:", err);
        }

        showSnackbar("Location data fetched successfully!", "success");
        setIsFetchingLocation(false);
      },
      (error) => {
        console.error(error);
        showSnackbar(
          "Failed to fetch location. Please allow location access.",
          "error",
        );
        setIsFetchingLocation(false);
      },
    );
  };

  const initialValues = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dob: "",
    birthPlace: "",
    rashi: "",
    gotra: "",
    password: "",
    confirmPassword: "",

    venueType: "HOME",
    addressLabel: "Home",
    fullAddress: "",
    city: "",
    state: "",
    pincode: "",
    latitude: "",
    longitude: "",
    isDefault: true,
  };

  const signInHref = redirectParam
    ? `/sign-in?redirect=${encodeURIComponent(redirectParam)}`
    : "/sign-in";

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundImage: "url('/images/signup-bg1.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        flexDirection: "column",
        justifyContent: { xs: "flex-start", md: "center" },
        alignItems: "center",
        position: "relative",
        overflowX: "hidden",
        overflowY: "auto",
        py: { xs: 2, sm: 2.5, md: 3 },
        px: { xs: 1.5, sm: 2.5, md: 3 },
        "@media (max-height: 740px)": {
          py: { xs: 2, md: 1.5 },
        },
        "@media (max-height: 660px)": {
          py: { xs: 1.5, md: 1 },
        },
      }}
    >
      {/* Top Header: Desktop Back Navigation (Hidden on Mobile) */}
      <Box
        sx={{
          position: "absolute",
          top: 20,
          right: 0,
          px: { xs: 2, sm: 4, md: 6 },
          display: { xs: "none", md: "flex" },
          alignItems: "center",
          justifyContent: "flex-end",
          width: "100%",
          zIndex: 10,
        }}
      >
        <Button
          component={Link}
          href={signInHref}
          startIcon={
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 24,
                height: 24,
                borderRadius: "50%",
                bgcolor: "rgba(255, 98, 0, 0.12)",
                color: "#FF6200",
              }}
            >
              <ArrowBackIcon sx={{ fontSize: 14 }} />
            </Box>
          }
          sx={{
            color: "#1F1A17",
            bgcolor: "#FFFFFF",
            border: "1.5px solid rgba(255, 98, 0, 0.28)",
            borderRadius: "32px",
            pl: 1.2,
            pr: 2.2,
            py: 0.6,
            fontFamily: FONTS.OUTFIT_ONLY,
            fontWeight: 600,
            fontSize: "13px",
            textTransform: "none",
            boxShadow:
              "0 4px 14px -2px rgba(255, 98, 0, 0.18), 0 2px 6px rgba(0, 0, 0, 0.04)",
            transition: "all 0.25s ease",
            "&:hover": {
              bgcolor: "#FFFFFF",
              borderColor: "#FF6200",
              transform: "translateY(-1px)",
              boxShadow: "0 6px 18px -2px rgba(255, 98, 0, 0.28)",
            },
          }}
        >
          Back to Sign In
        </Button>
      </Box>

      {/* Mobile Top Brand Logo (Hidden on Desktop because desktop card has it on the left) */}
      <Box
        component={Link}
        href="/"
        sx={{
          display: { xs: "inline-flex", md: "none" },
          alignItems: "center",
          justifyContent: "center",
          mb: { xs: 2, sm: 2.5 },
          zIndex: 10,
          transition: "transform 0.2s ease",
          "&:hover": { transform: "scale(1.04)" },
        }}
      >
        <Box
          component="img"
          src="/images/1Poojalogo.webp"
          alt="1Pooja Logo"
          sx={{
            height: { xs: "52px", sm: "58px" },
            width: "auto",
            objectFit: "contain",
            filter: "drop-shadow(0 3px 12px rgba(0, 0, 0, 0.08))",
          }}
        />
      </Box>

      <Container
        maxWidth="lg"
        disableGutters
        sx={{
          position: "relative",
          zIndex: 1,
          px: { xs: 0, sm: 1 },
          display: "flex",
          justifyContent: "center",
          width: "100%",
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: { xs: "100%", sm: "600px", md: "890px", lg: "900px" },
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            borderRadius: { xs: "20px", md: "24px" },
            overflow: "hidden",
            boxSizing: "border-box",
            background:
              "linear-gradient(135deg, rgba(255, 255, 255, 0.38) 0%, rgba(255, 250, 245, 0.22) 100%)",
            backdropFilter: "blur(14px) saturate(140%)",
            WebkitBackdropFilter: "blur(14px) saturate(140%)",
            border: "1.5px solid rgba(255, 255, 255, 0.85)",
            boxShadow:
              "0 35px 85px -15px rgba(210, 100, 30, 0.22), 0 15px 35px rgba(0, 0, 0, 0.06), inset 0 2px 2px rgba(255, 255, 255, 0.95), inset 0 -1px 2px rgba(255, 255, 255, 0.4)",
          }}
        >
          {/* Left Side Branding */}
          <SignUpBrandingSide />

          {/* Right Side Form */}
          <Box
            sx={{
              flex: 1.5,
              width: "100%",
              boxSizing: "border-box",
              p: { xs: "20px 16px", sm: 3, md: "22px 26px" },
              background:
                "linear-gradient(165deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 252, 248, 0.25) 100%)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <Formik
              initialValues={formInitialValues}
              enableReinitialize={true}
              validationSchema={fullValidationSchema}
              validateOnChange={true}
              validateOnBlur={true}
              onSubmit={async (values, { setSubmitting }) => {
                try {
                  const res = await sendOtpAPI({
                    phone: values.phone,
                    email: values.email,
                    role: "CUSTOMER",
                  });
                  if (res.success || res.statusCode === 200) {
                    sessionStorage.setItem(
                      "signupData",
                      JSON.stringify(values),
                    );
                    showSnackbar(
                      res?.message || "OTP sent successfully!",
                      "success",
                    );
                    const targetOtpUrl = redirectParam
                      ? `/verify-otp?redirect=${encodeURIComponent(redirectParam)}`
                      : "/verify-otp";
                    router.replace(targetOtpUrl);
                  } else {
                    showSnackbar(res?.message || "Failed to send OTP", "error");
                  }
                } catch (error: any) {
                  showSnackbar(
                    extractBackendErrorMessage(error, "Failed to send OTP"),
                    "error",
                  );
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {({ isSubmitting, values, setFieldValue, setTouched }) => {
                const handleStep1Next = async () => {
                  try {
                    await step1ValidationSchema.validate(values, {
                      abortEarly: false,
                    });
                    setCurrentStep(2);
                    if (typeof window !== "undefined") {
                      sessionStorage.setItem("signup_current_step", "2");
                      sessionStorage.setItem(
                        "signup_form_values",
                        JSON.stringify(values),
                      );
                      const url = new URL(window.location.href);
                      url.searchParams.set("step", "2");
                      window.history.replaceState({}, "", url.toString());
                    }
                  } catch (err: any) {
                    if (err.inner) {
                      const touchedObj: any = {};
                      err.inner.forEach((e: any) => {
                        if (e.path) touchedObj[e.path] = true;
                      });
                      setTouched(touchedObj);
                    }
                  }
                };

                const handleStepBack = () => {
                  setCurrentStep(1);
                  if (typeof window !== "undefined") {
                    sessionStorage.setItem("signup_current_step", "1");
                    const url = new URL(window.location.href);
                    url.searchParams.delete("step");
                    window.history.replaceState({}, "", url.toString());
                  }
                };

                return (
                  <Box
                    component={Form}
                    sx={{
                      width: "100%",
                      overflow: "hidden",
                      boxSizing: "border-box",
                    }}
                    onKeyDown={(e: React.KeyboardEvent) => {
                      if (e.key === "Enter") {
                        const target = e.target as HTMLElement;
                        if (target.tagName?.toLowerCase() === "textarea")
                          return;
                        if (currentStep === 1) {
                          e.preventDefault();
                          handleStep1Next();
                        }
                      }
                    }}
                  >
                    {/* Header with Step Progress */}
                    <FormikValuesPersist currentStep={currentStep} />
                    <SignUpStepperHeader
                      currentStep={currentStep}
                      onStep1Click={handleStepBack}
                    />

                    {/* STEP 1 */}
                    {currentStep === 1 && (
                      <SignUpStep1Personal onNext={handleStep1Next} />
                    )}

                    {/* STEP 2 */}
                    {currentStep === 2 && (
                      <SignUpStep2Address
                        isFetchingLocation={isFetchingLocation}
                        isSubmitting={isSubmitting}
                        onFetchLocation={() =>
                          handleFetchCurrentLocation(setFieldValue)
                        }
                        onBack={handleStepBack}
                      />
                    )}
                  </Box>
                );
              }}
            </Formik>

            {/* Divider */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                my: 1,
              }}
            >
              <Box
                sx={{
                  flex: 1,
                  height: "1px",
                  bgcolor: "rgba(220, 200, 185, 0.55)",
                }}
              />
              <Typography
                sx={{
                  px: 1.5,
                  fontSize: "11px",
                  color: "#9CA3AF",
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 500,
                }}
              >
                or
              </Typography>
              <Box
                sx={{
                  flex: 1,
                  height: "1px",
                  bgcolor: "rgba(220, 200, 185, 0.55)",
                }}
              />
            </Box>

            {/* Already have an account */}
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                color: "#6B7280",
                textAlign: "center",
                fontSize: "13px",
                fontWeight: 500,
              }}
            >
              Already have an account?{" "}
              <Link
                href={signInHref}
                style={{
                  color: "#FF6200",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                Sign In
              </Link>
            </Typography>
          </Box>
        </Box>
      </Container>

      {/* Mobile Back to Website (Centered below card, exactly like Login) */}
      <Box
        sx={{
          display: { xs: "flex", md: "none" },
          justifyContent: "center",
          width: "100%",
          mt: 2.5,
          mb: 1.5,
          position: "relative",
          zIndex: 2,
        }}
      >
        <Button
          component={Link}
          href="/"
          startIcon={
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 26,
                height: 26,
                borderRadius: "50%",
                bgcolor: "rgba(255, 98, 0, 0.12)",
                color: "#FF6200",
                transition: "all 0.25s ease",
              }}
            >
              <ArrowBackIcon sx={{ fontSize: 15 }} />
            </Box>
          }
          sx={{
            color: "#1F1A17",
            bgcolor: "#FFFFFF",
            border: "1.5px solid rgba(255, 98, 0, 0.28)",
            borderRadius: "32px",
            pl: 1.2,
            pr: 2.4,
            py: 0.8,
            fontFamily: FONTS.OUTFIT_ONLY,
            fontWeight: 600,
            fontSize: "13.5px",
            letterSpacing: "0.1px",
            textTransform: "none",
            boxShadow:
              "0 6px 20px -3px rgba(255, 98, 0, 0.18), 0 2px 8px rgba(0, 0, 0, 0.05)",
            transition: "all 0.25s ease",
            "& .MuiButton-startIcon": {
              mr: 1,
            },
            "&:hover": {
              bgcolor: "#FFFFFF",
              borderColor: "#FF6200",
              color: "#FF6200",
              transform: "translateY(-1.5px)",
              boxShadow: "0 8px 24px -3px rgba(255, 98, 0, 0.28)",
            },
            "&:active": {
              transform: "translateY(0)",
            },
          }}
        >
          Back to Website
        </Button>
      </Box>
    </Box>
  );
}
