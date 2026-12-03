"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS, USER_ROLE } from "@/utils/enums";
import { extractBackendErrorMessage } from "@/utils/helpers";

import { getMeAPI } from "@/api/authControllers";
import {
  registerPurohitAPI,
  sendOtpAPI,
  verifyOtpAPI,
} from "@/api/userControllers";
import { extractRoleCsrfToken, saveRoleCsrfToken } from "@/api/config";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { useUserStore } from "@/stores/userStore";
import { convertImageToWebP } from "@/utils/imageHelper";
import {
  Box,
  Button,
  Container,
  Paper,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from "@mui/material";
import { useFormik, yupToFormErrors } from "formik";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

import DocumentPreviewDialog from "./register/components/DocumentPreviewDialog";
import RegisterHeader from "./register/components/RegisterHeader";
import Step0BasicDetails from "./register/components/Step0BasicDetails";
import Step1OtpVerification from "./register/components/Step1OtpVerification";
import Step2PurohitProfile from "./register/components/Step2PurohitProfile";
import Step3BankDetails from "./register/components/Step3BankDetails";
import Step4DocumentUpload from "./register/components/Step4DocumentUpload";
import Step5ServiceArea from "./register/components/Step5ServiceArea";
import {
  maxDobDate,
  getStepsForRole,
  stepValidationSchemas,
} from "./register/constants";
import { cleanItem } from "@/components/layouts/adminLayout/astrologers/EditAstrologerForm";

const DRAFT_STORAGE_KEY = "purohit_register_draft";

export default function PortalRegisterContent() {
  const searchParams = useSearchParams();
  const initialStep = parseInt(searchParams.get("step") || "0", 10);
  const isAdminFlow = initialStep === 2;
  const [activeStep, setActiveStep] = useState(isAdminFlow ? 0 : initialStep);
  const [previewFile, setPreviewFile] = useState<File | null>(null);

  const router = useRouter();
  const { showSnackbar } = useSnackbarStore();

  useEffect(() => {
    const userStr = sessionStorage.getItem("user");
    if (userStr) {
      try {
        const userObj = JSON.parse(userStr);
        if (userObj.role === "PUROHIT" || userObj.role === "ASTROLOGER") {
          if (!userObj.isAdminCreated && !userObj.is_admin_created) {
            if (userObj.role === "ASTROLOGER") {
              router.replace("/partner/astrologybookings");
            } else {
              router.replace("/partner/dashboard");
            }
          }
        } else if (userObj.role === "CUSTOMER") {
          router.replace("/customer/dashboard");
        } else if (
          userObj.role === "ADMIN" ||
          userObj.role === "SUPERADMIN" ||
          userObj.role === "SUPER_ADMIN"
        ) {
          router.replace("/admin/dashboard");
        }
      } catch (e) {}
    }
  }, [router]);

  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [resendTimer, setResendTimer] = useState(30);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const formik = useFormik({
    initialValues: {
      role: "",
      firstName: "",
      lastName: "",
      fullName: "",
      countryCode: "+91",
      mobileNumber: "",
      email: "",
      password: "",
      dob: "",
      otp: ["", "", "", "", "", ""],
      bio: "",
      qualification: "",
      experienceYears: "",
      aadhaarNumber: "",
      state: "",
      city: "",
      languages: [],
      specializations: [],
      isOnlineAvailable: true,
      isOfflineAvailable: true,
      astrologyPrice: "",
      ratePerMinute: "",
      paymentMethod: "BANK",
      upiId: "",
      bankName: "",
      accountName: "",
      accountNumber: "",
      ifscCode: "",
      identityDocType: "aadhaar",
      documents: {
        identityDoc: null,
        certificate: null,
        templeAffiliationProof: null,
        profilePhoto: null,
      },
      serviceArea: {
        addressLabel: "Primary Service Area",
        streetName: "",
        fullAddress: "",
        city: "",
        state: "",
        pincode: "",
        latitude: 0,
        longitude: 0,
        serviceRadiusKm: 15,
      },
    },
    validate: (values) => {
      const stepList = getStepsForRole(values.role, isAdminFlow);
      const safeStep = Math.min(activeStep, Math.max(0, stepList.length - 1));
      const stepObj = stepList[safeStep] || stepList[0];
      const schema = stepValidationSchemas[stepObj.id];
      if (!schema) return {};
      try {
        schema.validateSync(values, { abortEarly: false, context: { role: values.role } });
        return {};
      } catch (err: any) {
        return yupToFormErrors(err);
      }
    },
    onSubmit: async (values) => {
      const stepList = getStepsForRole(values.role, isAdminFlow);
      const safeStep = Math.min(activeStep, Math.max(0, stepList.length - 1));
      const stepObj = stepList[safeStep] || stepList[0];
      const nextStepObj = stepList[safeStep + 1];
      const isLastStep = safeStep === stepList.length - 1;

      const submitRegistrationForm = async () => {
        setIsSubmittingForm(true);
        try {
          const fd = new FormData();
          if (!isAdminFlow) {
            const firstName = (
              values.firstName ||
              values.fullName?.trim().split(/\s+/)[0] ||
              ""
            ).trim();
            const lastName = (
              values.lastName ||
              values.fullName?.trim().split(/\s+/).slice(1).join(" ") ||
              "."
            ).trim();

            fd.append("firstName", firstName);
            fd.append("lastName", lastName);
            fd.append("phone", values.mobileNumber);
            fd.append("countryCode", values.countryCode);
            fd.append("email", values.email);
            fd.append("password", values.password);
            fd.append("dob", values.dob);
          }

          fd.append("bio", values.bio);
          fd.append("qualification", cleanItem(values.qualification));
          fd.append("experienceYears", values.experienceYears.toString());
          fd.append("aadhaarNumber", values.aadhaarNumber);
          fd.append("state", values.state);
          fd.append("city", values.city);

          if (isAdminFlow) {
            const userStr = sessionStorage.getItem("user");
            if (userStr) {
              try {
                const userObj = JSON.parse(userStr);
                if (userObj.id) {
                  fd.append("id", userObj.id.toString());
                }
              } catch (e) {
                console.error("Error parsing user from session storage", e);
              }
            }
          }

          const cleanLangs = Array.from(
            new Set((values.languages || []).map(cleanItem).filter(Boolean))
          );
          cleanLangs.forEach((l) => fd.append("languages", l as never));

          const cleanSpecs = Array.from(
            new Set(
              (values.specializations || []).map(cleanItem).filter(Boolean)
            )
          );
          cleanSpecs.forEach((s) => fd.append("specializations", s as never));

          fd.append(
            "isOnlineAvailable",
            values.isOnlineAvailable ? "true" : "false",
          );
          fd.append(
            "isOfflineAvailable",
            values.isOfflineAvailable ? "true" : "false",
          );

          if (values.role === USER_ROLE.ASTROLOGER) {
            const priceVal = values.astrologyPrice || values.ratePerMinute;
            if (priceVal) {
              fd.append("astrologyPrice", priceVal.toString());
              fd.append("ratePerMinute", priceVal.toString());
            }
          }

          if (values.paymentMethod) {
            fd.append("paymentMethod", values.paymentMethod);
            if (values.paymentMethod === "UPI") {
              fd.append("upiId", values.upiId);
            } else {
              fd.append("accountHolderName", values.accountName);
              fd.append("accountNumber", values.accountNumber);
              fd.append("ifscCode", values.ifscCode);
              fd.append("bankName", values.bankName);
            }
          }

          if (values.documents.identityDoc) {
            const docField =
              values.identityDocType === "pan" ? "panDoc" : "aadhaarDoc";
            fd.append(
              docField,
              await convertImageToWebP(values.documents.identityDoc),
            );
          }
          if (values.documents.certificate)
            fd.append(
              "certificate",
              await convertImageToWebP(values.documents.certificate),
            );
          if (values.documents.templeAffiliationProof)
            fd.append(
              "templeAffiliationProof",
              await convertImageToWebP(values.documents.templeAffiliationProof),
            );
          if (values.documents.profilePhoto)
            fd.append(
              "profileImage",
              await convertImageToWebP(values.documents.profilePhoto),
            );

          if (values.role !== USER_ROLE.ASTROLOGER) {
            const sa = values.serviceArea || {};
            const serviceAreaObj = {
              addressLabel: sa.addressLabel || "Primary Service Area",
              streetName: sa.streetName || "",
              fullAddress: sa.fullAddress || "",
              city: sa.city || values.city || "",
              state: sa.state || values.state || "",
              pincode: sa.pincode || "",
              latitude: Number(sa.latitude) || 0,
              longitude: Number(sa.longitude) || 0,
              serviceRadiusKm: Number(sa.serviceRadiusKm || 15),
            };

            fd.append("serviceArea", JSON.stringify(serviceAreaObj));
            fd.append("serviceRadiusKm", serviceAreaObj.serviceRadiusKm.toString());
          }

          const res = await registerPurohitAPI(fd);
          if (res.success || res.message) {
            const token =
              res.tokens?.access?.token ||
              res.data?.tokens?.access?.token ||
              res.token ||
              res.accessToken;
            let userObj =
              res.user ||
              res.data?.user ||
              (res.data && (res.data.id || res.data.email || res.data.firstName)
                ? res.data
                : undefined);
            const activeRole = (
              userObj?.role ||
              res.user?.role ||
              values.role ||
              USER_ROLE.PUROHIT
            ).toUpperCase();

            try {
              sessionStorage.setItem("role", activeRole);
              sessionStorage.setItem("activeRole", activeRole);
            } catch {}

            const csrf = extractRoleCsrfToken(res, activeRole) || res.csrfToken;
            if (csrf) {
              saveRoleCsrfToken(csrf, activeRole);
            }
            if (res.csrfToken) {
              sessionStorage.setItem("csrfToken", res.csrfToken);
            }

            let fetchedFullProfile = false;
            try {
              const meResponse = await getMeAPI(token);
              const meUser =
                meResponse?.user ||
                meResponse?.data?.user ||
                meResponse?.data?.data ||
                meResponse?.data ||
                meResponse;
              if (
                meUser &&
                typeof meUser === "object" &&
                (meUser.id || meUser.email || meUser.firstName || meUser.name)
              ) {
                userObj = { ...(userObj || {}), ...meUser };
                fetchedFullProfile = true;
              }
            } catch (e) {
              console.error("Error fetching user after register", e);
            }

            if (userObj) {
              sessionStorage.setItem("user", JSON.stringify(userObj));
              localStorage.setItem("user", JSON.stringify(userObj));
              useUserStore.getState().setProfile(userObj, fetchedFullProfile);
            } else {
              useUserStore.getState().clearProfile();
            }

            try {
              sessionStorage.removeItem(DRAFT_STORAGE_KEY);
              localStorage.removeItem(DRAFT_STORAGE_KEY);
            } catch (e) {
              console.error("Failed to remove draft", e);
            }
            showSnackbar("Registration successful!", "success");
            if (activeRole === "ASTROLOGER") {
              router.replace("/partner/astrologybookings");
            } else {
              router.replace("/partner/dashboard");
            }
          }
        } catch (error: any) {
          const errMsg = extractBackendErrorMessage(error, "Registration failed");
          showSnackbar(errMsg, "error");
        } finally {
          setIsSubmittingForm(false);
        }
      };

      // Step before OTP: send OTP and proceed to OTP verification step
      if (!isAdminFlow && nextStepObj?.id === "otp") {
        setIsSendingOtp(true);
        try {
          const res = await sendOtpAPI({
            phone: values.mobileNumber,
            email: values.email,
            role: values.role,
            countryCode: values.countryCode,
          });
          if (res.success || res.message) {
            showSnackbar("OTP sent successfully!", "success");
            formik.setFieldValue("otp", ["", "", "", "", "", ""]);
            setResendTimer(30);
            setActiveStep(safeStep + 1);
            formik.setTouched({});
          }
        } catch (error: any) {
          showSnackbar(
            extractBackendErrorMessage(error, "Failed to send OTP"),
            "error"
          );
        } finally {
          setIsSendingOtp(false);
        }
        return;
      }

      // Final OTP step: verify OTP and immediately submit registration
      if (stepObj.id === "otp") {
        const otpStr = values.otp.join("");
        if (otpStr.length < 6) {
          showSnackbar("Please enter 6-digit OTP", "error");
          return;
        }
        setIsVerifyingOtp(true);
        let otpVerified = false;
        try {
          const res = await verifyOtpAPI({
            phone: values.mobileNumber,
            email: values.email,
            otp: otpStr,
            role: values.role,
            countryCode: values.countryCode,
          });
          if (res.success || res.message) {
            otpVerified = true;
          }
        } catch (error: any) {
          showSnackbar(extractBackendErrorMessage(error, "Invalid OTP"), "error");
        } finally {
          setIsVerifyingOtp(false);
        }

        if (otpVerified) {
          await submitRegistrationForm();
        }
        return;
      }

      if (isLastStep) {
        await submitRegistrationForm();
      } else {
        setActiveStep((prev) => prev + 1);
        formik.setTouched({});
      }
    },
  });

  // Clear any leftover incomplete registration draft on mount so reopening/reloading starts fresh
  useEffect(() => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch (e) {
      console.error("Failed to clear stale registration draft", e);
    }
  }, []);

  const currentStepList = getStepsForRole(formik.values.role, isAdminFlow);
  const safeActiveStep = Math.min(
    activeStep,
    Math.max(0, currentStepList.length - 1)
  );
  const currentStep = currentStepList[safeActiveStep] || currentStepList[0];
  const nextStep = currentStepList[safeActiveStep + 1];
  const isLastStep = safeActiveStep === currentStepList.length - 1;

  // Resend OTP Timer
  useEffect(() => {
    let interval: any = null;
    if (currentStep.id === "otp" && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [currentStep.id, resendTimer]);

  const handlePortalResendOtp = async () => {
    if (resendTimer > 0) return;
    try {
      await sendOtpAPI({
        phone: formik.values.mobileNumber,
        email: formik.values.email,
        role: formik.values.role,
        countryCode: formik.values.countryCode,
      });
      showSnackbar("OTP resent successfully!", "success");
      setResendTimer(30);
    } catch (err: any) {
      showSnackbar(
        extractBackendErrorMessage(err, "Failed to resend OTP"),
        "error",
      );
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => Math.max(0, prev - 1));
  };

  const handleStepSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors = await formik.validateForm();
    if (Object.keys(errors).length > 0) {
      const touchedObj: any = {};
      const markTouched = (obj: any, prefix = "") => {
        Object.keys(obj).forEach((key) => {
          const fieldPath = prefix ? `${prefix}.${key}` : key;
          if (
            typeof obj[key] === "object" &&
            obj[key] !== null &&
            !Array.isArray(obj[key])
          ) {
            markTouched(obj[key], fieldPath);
          } else {
            touchedObj[fieldPath] = true;
          }
        });
      };
      markTouched(errors);
      formik.setTouched(touchedObj);
    } else {
      formik.handleSubmit(e);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundImage: "url('/images/login-bg.png')",
        backgroundSize: "cover",
        backgroundPosition: { xs: "70% center", md: "center" },
        backgroundRepeat: "no-repeat",
        position: "relative",
      }}
    >
      <RegisterHeader />

      <Container
        maxWidth="md"
        sx={{
          pt: { xs: 1.5, sm: 2.5, md: 4 },
          pb: { xs: 6, sm: 6, md: 8 },
          px: { xs: 1.5, sm: 3 },
          flexGrow: 1,
          display: "flex",
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "center",
        }}
      >
        <Paper
          sx={{
            width: "100%",
            p: { xs: "20px 16px 26px", sm: 3.5, md: 5 },
            borderRadius: { xs: "20px", md: "24px" },
            background:
              "linear-gradient(135deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 250, 245, 0.22) 100%)",
            backdropFilter: "blur(14px) saturate(140%)",
            WebkitBackdropFilter: "blur(14px) saturate(140%)",
            border: "1.5px solid rgba(255, 255, 255, 0.85)",
            boxShadow:
              "0 25px 65px -12px rgba(210, 100, 30, 0.16), 0 10px 30px rgba(0, 0, 0, 0.05)",
          }}
        >
          {/* Desktop Stepper (MD and up) - Non-clickable progress display */}
          <Box sx={{ display: { xs: "none", md: "block" }, mb: 6 }}>
            <Stepper
              activeStep={safeActiveStep}
              alternativeLabel
              sx={{
                "& .MuiStepIcon-root.Mui-active": { color: COLORS.PRIMARY },
                "& .MuiStepIcon-root.Mui-completed": { color: COLORS.PRIMARY },
                "& .MuiStep-root": { cursor: "default", pointerEvents: "none" },
              }}
            >
              {currentStepList.map((stepItem) => {
                  return (
                    <Step
                      key={stepItem.id}
                      sx={{ cursor: "default" }}
                    >
                      <StepLabel
                        sx={{
                          cursor: "default",
                          "& .MuiStepLabel-label": {
                            fontFamily: FONTS.OUTFIT,
                            fontWeight: 600,
                            cursor: "default",
                          },
                        }}
                      >
                        {stepItem.label}
                      </StepLabel>
                    </Step>
                  );
                })}
            </Stepper>
          </Box>

          {/* Mobile Stepper Header (XS and SM) - Non-clickable progress display */}
          <Box
            sx={{
              display: { xs: "flex", md: "none" },
              flexDirection: "column",
              gap: 1.2,
              mb: { xs: 2.5, sm: 3 },
              bgcolor: "rgba(255, 246, 237, 0.75)",
              border: "1px solid rgba(255, 98, 0, 0.2)",
              borderRadius: "14px",
              p: { xs: 1.5, sm: 2 },
            }}
          >
            {/* Step Counter & Label */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  fontSize: "12px",
                  color: COLORS.PRIMARY,
                  letterSpacing: "0.5px",
                  textTransform: "uppercase",
                  bgcolor: "rgba(255, 98, 0, 0.12)",
                  px: 1.2,
                  py: 0.4,
                  borderRadius: "20px",
                }}
              >
                Step {safeActiveStep + 1} of {currentStepList.length}
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 700,
                  fontSize: "13px",
                  color: "#2C1810",
                  textAlign: "right",
                  maxWidth: "60%",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {currentStep.label}
              </Typography>
            </Box>

            {/* Progress Bar */}
            <Box
              sx={{
                width: "100%",
                height: "6px",
                bgcolor: "rgba(0, 0, 0, 0.08)",
                borderRadius: "10px",
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  width: `${((safeActiveStep + 1) / currentStepList.length) * 100}%`,
                  height: "100%",
                  background: `linear-gradient(90deg, ${COLORS.PRIMARY} 0%, #FF8C38 100%)`,
                  borderRadius: "10px",
                  transition: "width 0.35s ease-in-out",
                }}
              />
            </Box>

            {/* Step Pills / Indicators (Display only, non-clickable) */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 0.5,
                mt: 0.5,
              }}
            >
              {currentStepList.map((stepItem, index) => {
                const isCurrent = safeActiveStep === index;
                const isCompleted = safeActiveStep > index;

                return (
                  <Box
                    key={stepItem.id}
                    sx={{
                      flex: 1,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "26px",
                      borderRadius: "6px",
                      bgcolor: isCurrent
                        ? COLORS.PRIMARY
                        : isCompleted
                          ? "rgba(46, 125, 50, 0.15)"
                          : "rgba(0, 0, 0, 0.05)",
                      color: isCurrent
                        ? "#FFFFFF"
                        : isCompleted
                          ? "#2e7d32"
                          : "#9E9E9E",
                      fontWeight: 700,
                      fontSize: "11px",
                      fontFamily: FONTS.OUTFIT,
                      cursor: "default",
                      userSelect: "none",
                      transition: "all 0.2s ease",
                      border: isCurrent
                        ? `1px solid ${COLORS.PRIMARY}`
                        : isCompleted
                          ? "1px solid rgba(46, 125, 50, 0.3)"
                          : "1px solid transparent",
                    }}
                  >
                    {isCompleted ? "✓" : index + 1}
                  </Box>
                );
              })}
            </Box>
          </Box>

          <form onSubmit={handleStepSubmit}>
            {currentStep.id === "basic" && (
              <Step0BasicDetails
                formik={formik}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                maxDobDate={maxDobDate}
              />
            )}

            {currentStep.id === "otp" && (
              <Step1OtpVerification
                formik={formik}
                resendTimer={resendTimer}
                handlePortalResendOtp={handlePortalResendOtp}
                otpRefs={otpRefs}
              />
            )}

            {currentStep.id === "profile" && (
              <Step2PurohitProfile formik={formik} />
            )}

            {currentStep.id === "bank" && (
              <Step3BankDetails formik={formik} />
            )}

            {currentStep.id === "documents" && (
              <Step4DocumentUpload
                formik={formik}
                setPreviewFile={setPreviewFile}
              />
            )}

            {currentStep.id === "serviceArea" && (
              <Step5ServiceArea formik={formik} />
            )}

            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: safeActiveStep > 0 ? "row" : "column", sm: "row" },
                justifyContent:
                  currentStep.id === "basic"
                    ? { xs: "stretch", sm: "flex-end" }
                    : "space-between",
                alignItems: "center",
                width: "100%",
                mt: { xs: 3.5, md: 5 },
                gap: { xs: 1.5, sm: 2 },
              }}
            >
              {safeActiveStep > 0 && (
                <Button
                  disabled={isSendingOtp || isVerifyingOtp || isSubmittingForm}
                  onClick={handleBack}
                  type="button"
                  sx={{
                    flex: { xs: 1, sm: "initial" },
                    width: { xs: "100%", sm: "auto" },
                    minWidth: { sm: 130 },
                    minHeight: "44px",
                    background: "#FAF7F4",
                    color: COLORS.PRIMARY,
                    border: "1px solid #FFD4BC",
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: "30px",
                    px: { xs: 2.5, md: 4 },
                    py: { xs: 1, md: 1 },
                    fontSize: { xs: "14px", md: "15px" },
                    fontFamily: FONTS.OUTFIT,
                    boxShadow: "none",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      background: "#FFF0E6",
                      borderColor: COLORS.PRIMARY,
                    },
                    "&.Mui-disabled": {
                      background: "#F1E9DF",
                      color: "#A89F91",
                      borderColor: "transparent",
                    },
                  }}
                >
                  Back
                </Button>
              )}
              <Button
                type="submit"
                disabled={isSendingOtp || isVerifyingOtp || isSubmittingForm}
                sx={{
                  flex: { xs: safeActiveStep > 0 ? 1 : "initial", sm: "initial" },
                  width: { xs: "100%", sm: "auto" },
                  minWidth: { sm: 150 },
                  minHeight: "44px",
                  background: "linear-gradient(135deg, #FF6200 0%, #E55800 100%)",
                  color: "white",
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: "30px",
                  px: { xs: 3, md: 4.5 },
                  py: { xs: 1.1, md: 1.1 },
                  fontSize: { xs: "14px", md: "15px" },
                  fontFamily: FONTS.OUTFIT,
                  boxShadow: "0 6px 18px rgba(255, 98, 0, 0.28)",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    background: COLORS.PRIMARY_DARK,
                    boxShadow: "0 8px 22px rgba(255, 98, 0, 0.36)",
                  },
                  "&.Mui-disabled": {
                    background: "#FFE0D0",
                    color: "#FFA07A",
                    boxShadow: "none",
                  },
                }}
              >
                {isLastStep
                  ? isVerifyingOtp || isSubmittingForm
                    ? "Submitting..."
                    : currentStep.id === "otp"
                      ? "Verify & Submit"
                      : "Submit Registration"
                  : nextStep?.id === "otp"
                    ? isSendingOtp
                      ? "Sending OTP..."
                      : "Send OTP"
                    : "Next Step"}
              </Button>
            </Box>
          </form>
        </Paper>
      </Container>

      <DocumentPreviewDialog
        previewFile={previewFile}
        setPreviewFile={setPreviewFile}
      />
    </Box>
  );
}
