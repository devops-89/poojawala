"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import NextLink from "next/link";
import { FormikProvider, useFormik } from "formik";
import {
  Box,
  Breadcrumbs,
  Button,
  Divider,
  Paper,
  Typography,
} from "@mui/material";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { FONTS } from "@/utils/fonts";
import { COLORS, USER_ROLE } from "@/utils/enums";
import { extractBackendErrorMessage } from "@/utils/helpers";
import { addPurohitByAdminAPI } from "@/api/userControllers";
import FormikValidationSnackbar from "@/components/widgets/FormikValidationSnackbar";
import { useSnackbarStore } from "@/stores/snackbarStore";
import DocumentPreviewDialog from "@/components/layouts/portalLayout/register/components/DocumentPreviewDialog";

import { purohitOnboardValidationSchema } from "../common/onboarding/onboardingSchemas";
import { executePartnerOnboarding } from "../common/onboarding/onboardingSubmitHelper";
import AdminOnboardBasicSection from "../common/onboarding/AdminOnboardBasicSection";
import AdminOnboardProfileSection from "../common/onboarding/AdminOnboardProfileSection";
import AdminOnboardBankSection from "../common/onboarding/AdminOnboardBankSection";
import AdminOnboardDocsSection from "../common/onboarding/AdminOnboardDocsSection";
import AdminOnboardServiceAreaSection from "../common/onboarding/AdminOnboardServiceAreaSection";

export default function AddPurohitForm() {
  const router = useRouter();
  const { showSnackbar } = useSnackbarStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);

  const formik = useFormik({
    initialValues: {
      role: USER_ROLE.PUROHIT,
      firstName: "",
      lastName: "",
      fullName: "",
      email: "",
      mobileNumber: "",
      countryCode: "+91",
      dob: "",
      password: "",
      confirmPassword: "",
      bio: "",
      qualification: "",
      experienceYears: "",
      aadhaarNumber: "",
      state: "",
      city: "",
      languages: [] as string[],
      specializations: [] as string[],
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
    validationSchema: purohitOnboardValidationSchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        await executePartnerOnboarding({
          values,
          role: USER_ROLE.PUROHIT,
          createApi: addPurohitByAdminAPI,
        });

        const hasDocs = Boolean(
          values.documents &&
            (values.documents.identityDoc ||
              values.documents.certificate ||
              values.documents.templeAffiliationProof ||
              values.documents.profilePhoto)
        );
        const sa = values.serviceArea || {};
        const hasServiceArea = Boolean(
          sa.fullAddress?.trim() ||
            sa.pincode?.trim() ||
            sa.streetName?.trim()
        );

        let successMsg = "Purohit onboarded successfully with all details!";
        if (!hasDocs && !hasServiceArea) {
          successMsg = "Purohit onboarded successfully! (Documents & Service Area pending)";
        } else if (!hasDocs) {
          successMsg = "Purohit onboarded successfully! (Documents pending)";
        } else if (!hasServiceArea) {
          successMsg = "Purohit onboarded successfully! (Service Area pending)";
        }

        showSnackbar(successMsg, "success");
        router.push("/admin/purohits");
      } catch (error: any) {
        showSnackbar(
          extractBackendErrorMessage(error, "Error onboarding purohit"),
          "error"
        );
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  return (
    <FormikProvider value={formik}>
      <FormikValidationSnackbar />
      <Box
        component="form"
        onSubmit={formik.handleSubmit}
        sx={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: { xs: 2.5, sm: 3 },
          pb: { xs: 5, sm: 8 },
        }}
      >
        <Box>
          <Breadcrumbs
            separator={<NavigateNextIcon fontSize="small" />}
            sx={{ mb: { xs: 1, sm: 1.5 } }}
          >
            <NextLink
              href="/admin/purohits"
              style={{
                textDecoration: "none",
                color: "#64748b",
                fontFamily: FONTS.OUTFIT,
                fontWeight: 600,
                fontSize: "13.5px",
              }}
            >
              Purohits
            </NextLink>
            <Typography
              sx={{
                color: COLORS.PRIMARY,
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: "13.5px",
              }}
            >
              Onboard Purohit
            </Typography>
          </Breadcrumbs>
          <Typography
            variant="h4"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#1e293b",
              fontSize: { xs: "22px", sm: "26px", md: "30px" },
              lineHeight: 1.2,
            }}
          >
            Onboard New Purohit
          </Typography>
        </Box>

        {/* Unified Long Form Paper */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 2.5, md: 3.5 },
            borderRadius: "16px",
            border: "1px solid #EFEAE3",
            bgcolor: "white",
            boxShadow: "0 2px 10px rgba(44, 24, 16, 0.03)",
            display: "flex",
            flexDirection: "column",
            gap: { xs: 3, sm: 3.5, md: 4 },
            width: "100%",
            "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus, & input:-webkit-autofill:active": {
              WebkitBoxShadow: "0 0 0 1000px #FFFFFF inset !important",
              WebkitTextFillColor: "#1e293b !important",
              caretColor: "#1e293b",
              transition: "background-color 50000s ease-in-out 0s",
            },
          }}
        >
          {/* SECTION 1: Basic Details */}
          <AdminOnboardBasicSection
            formik={formik}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            showConfirmPassword={showConfirmPassword}
            setShowConfirmPassword={setShowConfirmPassword}
          />

          <Divider sx={{ borderColor: "#EFEAE3" }} />

          {/* SECTION 2: Professional Profile */}
          <AdminOnboardProfileSection formik={formik} />

          <Divider sx={{ borderColor: "#EFEAE3" }} />

          {/* SECTION 3: Bank Details */}
          <AdminOnboardBankSection formik={formik} />

          <Divider sx={{ borderColor: "#EFEAE3" }} />

          {/* SECTION 4: Document Upload */}
          <AdminOnboardDocsSection
            formik={formik}
            setPreviewFile={setPreviewFile}
          />

          <Divider sx={{ borderColor: "#EFEAE3" }} />

          {/* SECTION 5: Service Area */}
          <AdminOnboardServiceAreaSection formik={formik} />

          <Divider sx={{ borderColor: "#EFEAE3" }} />

          {/* Bottom Action Buttons */}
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
              variant="outlined"
              onClick={() => router.push("/admin/purohits")}
              disabled={isSubmitting}
              sx={{
                color: "#64748b",
                textTransform: "none",
                fontWeight: 600,
                fontFamily: FONTS.OUTFIT,
                borderRadius: "10px",
                width: { xs: "38%", sm: "auto" },
                height: { xs: "44px", sm: "42px" },
                px: 2.5,
                borderColor: "#E2E8F0",
                fontSize: { xs: "13px", sm: "13.5px" },
                "&:hover": { borderColor: "#94a3b8", bgcolor: "#f8fafc" },
              }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              type="submit"
              disabled={isSubmitting}
              startIcon={!isSubmitting ? <CheckCircleIcon /> : undefined}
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
                height: { xs: "44px", sm: "42px" },
                px: 3.5,
                "&:hover": {
                  background: COLORS.PRIMARY_DARK,
                  boxShadow: "none",
                },
              }}
            >
              {isSubmitting ? "Onboarding Purohit..." : "Onboard Purohit"}
            </Button>
          </Box>
        </Paper>

        <DocumentPreviewDialog
          previewFile={previewFile}
          setPreviewFile={setPreviewFile}
        />
      </Box>
    </FormikProvider>
  );
}
