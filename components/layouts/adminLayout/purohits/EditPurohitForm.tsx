"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormik } from "formik";
import * as Yup from "yup";
import { City, State } from "@/utils/indianLocations";
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Typography,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import AppBreadcrumbs from "@/components/widgets/AppBreadcrumbs";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { getPurohitByIdAPI, updateUserByAdminAPI } from "@/api/userControllers";
import { convertImageToWebP } from "@/utils/imageHelper";

import { BasicDetailsSection } from "./BasicDetailsSection";
import { PurohitProfileSection } from "./PurohitProfileSection";
import { VerificationDocsSection } from "./VerificationDocsSection";
import { ServiceAreasSection } from "./ServiceAreasSection";
import { BankAccountsSection } from "./BankAccountsSection";
import { cleanItem, parseList } from "../astrologers/EditAstrologerForm";

interface EditPurohitFormProps {
  id: string | number;
}

const today = new Date();
const twentyYearsAgo = new Date(
  today.getFullYear() - 20,
  today.getMonth(),
  today.getDate()
);

const validationSchema = Yup.object().shape({
  fullName: Yup.string()
    .trim()
    .required("Full Name is required")
    .min(2, "Full Name must be at least 2 characters")
    .matches(/^[a-zA-Z\s.]+$/, "Full Name should only contain letters and spaces"),
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
  phone: Yup.string()
    .required("Mobile Number is required")
    .matches(/^[6-9][0-9]{9}$/, "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9")
    .trim(),
  dob: Yup.string()
    .required("Date of Birth is required")
    .test(
      "is-20-years-old",
      "Purohit must be at least 20 years old",
      (val) => {
        if (!val) return false;
        const selectedDate = new Date(val);
        return !isNaN(selectedDate.getTime()) && selectedDate <= twentyYearsAgo;
      }
    ),
  bio: Yup.string()
    .trim()
    .required("Bio is required")
    .min(10, "Bio must be at least 10 characters")
    .test("meaningful-bio", "Bio must contain letters", (val) => {
      if (!val) return false;
      return /[a-zA-Z]/.test(val);
    }),
  qualification: Yup.string().required("Qualification is required"),
  experienceYears: Yup.number()
    .typeError("Experience Years must be a number")
    .min(0, "Experience must be at least 0 years")
    .max(99, "Experience cannot exceed 99 years")
    .required("Experience Years is required"),
  aadhaarNumber: Yup.string()
    .required("Aadhaar Number is required")
    .matches(/^\d{12}$/, "Aadhaar number must be exactly 12 digits"),
  state: Yup.string().required("State is required"),
  city: Yup.string().required("City is required"),
});

export default function EditPurohitForm({ id }: EditPurohitFormProps) {
  const router = useRouter();
  const { showSnackbar } = useSnackbarStore();

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rawPurohit, setRawPurohit] = useState<any>(null);

  const [bankAccountId, setBankAccountId] = useState<number | null>(null);
  const [upiAccountId, setUpiAccountId] = useState<number | null>(null);

  // Bank Accounts State
  const initialBankAccountsRef = useRef<string>("");
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);

  // Service Areas State
  const initialServiceAreasRef = useRef<string>("");
  const [serviceAreas, setServiceAreas] = useState<any[]>([]);

  // Local state for file uploads
  const [selectedFiles, setSelectedFiles] = useState<{
    identityDoc: File | null;
    certificate: File | null;
    templeAffiliationProof: File | null;
    profilePhoto: File | null;
  }>({
    identityDoc: null,
    certificate: null,
    templeAffiliationProof: null,
    profilePhoto: null,
  });

  const formik = useFormik({
    initialValues: {
      fullName: "",
      email: "",
      phone: "",
      countryCode: "+91",
      dob: "",
      bio: "",
      qualification: "",
      experienceYears: "",
      languages: [] as string[],
      specializations: [] as string[],
      aadhaarNumber: "",
      isOnlineAvailable: true,
      isOfflineAvailable: true,
      profilePhotoUrl: "",
      identityDocUrl: "",
      certificateUrl: "",
      templeAffiliationProofUrl: "",
      city: "",
      state: "",
      paymentMethod: "BANK",
      upiId: "",
      bankName: "",
      accountHolderName: "",
      accountNumber: "",
      ifscCode: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      const isFormikDirty = formik.dirty;
      const hasSelectedFiles = Boolean(
        selectedFiles.profilePhoto ||
          selectedFiles.identityDoc ||
          selectedFiles.certificate ||
          selectedFiles.templeAffiliationProof
      );
      const isServiceAreaModified =
        JSON.stringify(serviceAreas) !== initialServiceAreasRef.current;
      const isBankAccountsModified =
        JSON.stringify(bankAccounts) !== initialBankAccountsRef.current;

      if (
        !isFormikDirty &&
        !hasSelectedFiles &&
        !isServiceAreaModified &&
        !isBankAccountsModified
      ) {
        showSnackbar("No changes detected to save", "info");
        router.push("/admin/purohits");
        return;
      }

      setIsSubmitting(true);
      try {
        const nameParts = (values.fullName || "").trim().split(/\s+/);
        const firstName = nameParts[0] || "";
        const lastName = nameParts.slice(1).join(" ") || "";

        const isBank = values.paymentMethod === "BANK";
        const selectedPaymentObject = isBank
          ? {
              ...(bankAccountId ? { id: bankAccountId } : {}),
              paymentMethod: "BANK",
              accountHolderName: values.accountHolderName,
              accountNumber: values.accountNumber,
              ifscCode: values.ifscCode,
              bankName: values.bankName,
              isPrimary: true,
            }
          : {
              ...(upiAccountId ? { id: upiAccountId } : {}),
              paymentMethod: "UPI",
              upiId: values.upiId,
              isPrimary: true,
            };

        const formattedServiceAreas = serviceAreas.map((sa) => {
          const areaId = sa.id ?? sa._id;
          return {
            ...(areaId &&
            (typeof areaId === "string" ||
              (typeof areaId === "number" && areaId < 1000000000000))
              ? { id: areaId }
              : {}),
            addressLabel: sa.addressLabel || "Primary Service Area",
            streetName: sa.streetName || sa.addressLabel || "Main Area",
            fullAddress:
              sa.fullAddress ||
              [sa.streetName, sa.city, sa.state, sa.pincode]
                .filter(Boolean)
                .join(", "),
            city: sa.city || values.city,
            state: sa.state || values.state,
            pincode: sa.pincode,
            latitude: sa.latitude ? String(sa.latitude) : undefined,
            longitude: sa.longitude ? String(sa.longitude) : undefined,
            serviceRadiusKm: sa.serviceRadiusKm
              ? String(sa.serviceRadiusKm)
              : "15.00",
            isDefault: sa.isDefault || false,
          };
        });

        const formattedBankAccounts =
          bankAccounts.length > 0 ? bankAccounts : [selectedPaymentObject];

        const updatePayload: any = {
          firstName,
          lastName,
          email: values.email,
          phone: values.phone,
          countryCode: values.countryCode || "+91",
          dob: values.dob,
          profileImage:
            values.profilePhotoUrl && !values.profilePhotoUrl.startsWith("blob:")
              ? values.profilePhotoUrl
              : null,
          profile: {
            bio: values.bio,
            qualification: cleanItem(values.qualification) ? [cleanItem(values.qualification)] : [],
            experienceYears: Number(values.experienceYears || 0),
            languages: Array.from(
              new Set((values.languages || []).map(cleanItem).filter(Boolean))
            ).join(","),
            specializations: Array.from(
              new Set((values.specializations || []).map(cleanItem).filter(Boolean))
            ).join(","),
            aadhaarNumber: values.aadhaarNumber,
            city: values.city,
            state: values.state,
            isOnlineAvailable: values.isOnlineAvailable,
            isOfflineAvailable: values.isOfflineAvailable,
            aadhaarDocUrl:
              values.identityDocUrl && !values.identityDocUrl.startsWith("blob:")
                ? values.identityDocUrl
                : null,
            certificateUrl:
              values.certificateUrl && !values.certificateUrl.startsWith("blob:")
                ? values.certificateUrl
                : null,
            templeAffiliationProofUrl:
              values.templeAffiliationProofUrl &&
              !values.templeAffiliationProofUrl.startsWith("blob:")
                ? values.templeAffiliationProofUrl
                : null,
          },
          serviceAreas: formattedServiceAreas,
          bankAccounts: formattedBankAccounts,
        };

        const hasSelectedFiles = Boolean(
          selectedFiles.profilePhoto ||
            selectedFiles.identityDoc ||
            selectedFiles.certificate ||
            selectedFiles.templeAffiliationProof
        );

        if (hasSelectedFiles) {
          const fd = new FormData();
          fd.append("firstName", firstName);
          fd.append("lastName", lastName);
          if (values.email) fd.append("email", values.email);
          if (values.phone) fd.append("phone", values.phone);
          if (values.countryCode) fd.append("countryCode", values.countryCode || "+91");
          if (values.dob) fd.append("dob", values.dob);

          const profileObj: any = {
            bio: values.bio,
            qualification: cleanItem(values.qualification) ? [cleanItem(values.qualification)] : [],
            experienceYears: Number(values.experienceYears || 0),
            languages: Array.from(
              new Set((values.languages || []).map(cleanItem).filter(Boolean))
            ).join(","),
            specializations: Array.from(
              new Set((values.specializations || []).map(cleanItem).filter(Boolean))
            ).join(","),
            aadhaarNumber: values.aadhaarNumber,
            city: values.city,
            state: values.state,
            isOnlineAvailable: values.isOnlineAvailable,
            isOfflineAvailable: values.isOfflineAvailable,
            aadhaarDocUrl:
              values.identityDocUrl && !values.identityDocUrl.startsWith("blob:")
                ? values.identityDocUrl
                : null,
            certificateUrl:
              values.certificateUrl && !values.certificateUrl.startsWith("blob:")
                ? values.certificateUrl
                : null,
            templeAffiliationProofUrl:
              values.templeAffiliationProofUrl &&
              !values.templeAffiliationProofUrl.startsWith("blob:")
                ? values.templeAffiliationProofUrl
                : null,
          };

          fd.append("profile", JSON.stringify(profileObj));
          fd.append("serviceAreas", JSON.stringify(formattedServiceAreas));
          fd.append("bankAccounts", JSON.stringify(formattedBankAccounts));

          // Scalar fields for backend compatibility
          fd.append("bio", values.bio);
          if (cleanItem(values.qualification))
            fd.append("qualification", cleanItem(values.qualification));
          fd.append("experienceYears", String(values.experienceYears || 0));
          if (values.languages) {
            fd.append(
              "languages",
              Array.from(
                new Set((values.languages || []).map(cleanItem).filter(Boolean))
              ).join(",")
            );
          }
          if (values.specializations) {
            fd.append(
              "specializations",
              Array.from(
                new Set((values.specializations || []).map(cleanItem).filter(Boolean))
              ).join(",")
            );
          }
          if (values.aadhaarNumber) fd.append("aadhaarNumber", values.aadhaarNumber);
          if (values.city) fd.append("city", values.city);
          if (values.state) fd.append("state", values.state);
          fd.append("isOnlineAvailable", values.isOnlineAvailable ? "true" : "false");
          fd.append("isOfflineAvailable", values.isOfflineAvailable ? "true" : "false");

          if (selectedFiles.profilePhoto) {
            const webpFile = await convertImageToWebP(selectedFiles.profilePhoto);
            fd.append("profileImage", webpFile);
          } else if (
            values.profilePhotoUrl &&
            !values.profilePhotoUrl.startsWith("blob:")
          ) {
            fd.append("profileImage", values.profilePhotoUrl);
          }

          if (selectedFiles.identityDoc) {
            const webpFile = await convertImageToWebP(selectedFiles.identityDoc);
            fd.append("aadhaarDoc", webpFile);
          } else if (
            values.identityDocUrl &&
            !values.identityDocUrl.startsWith("blob:")
          ) {
            fd.append("aadhaarDoc", values.identityDocUrl);
          }

          if (selectedFiles.certificate) {
            const webpFile = await convertImageToWebP(selectedFiles.certificate);
            fd.append("certificate", webpFile);
          } else if (
            values.certificateUrl &&
            !values.certificateUrl.startsWith("blob:")
          ) {
            fd.append("certificate", values.certificateUrl);
          }

          if (selectedFiles.templeAffiliationProof) {
            const webpFile = await convertImageToWebP(selectedFiles.templeAffiliationProof);
            fd.append("templeAffiliationProof", webpFile);
          } else if (
            values.templeAffiliationProofUrl &&
            !values.templeAffiliationProofUrl.startsWith("blob:")
          ) {
            fd.append("templeAffiliationProof", values.templeAffiliationProofUrl);
          }

          await updateUserByAdminAPI(id, fd);
        } else {
          await updateUserByAdminAPI(id, updatePayload);
        }

        showSnackbar("Purohit details updated successfully!", "success");
        router.push("/admin/purohits");
      } catch (error: any) {
        console.error("Error updating purohit:", error);
        showSnackbar(
          error.response?.data?.message || "Error updating purohit details",
          "error"
        );
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const { values, errors, touched, handleChange, handleBlur, setFieldValue } =
    formik;

  // Indian States from country-state-city
  const stateOptions = useMemo(() => {
    const states = State.getStatesOfCountry("IN") || [];
    return states.map((s) => s.name);
  }, []);

  // Filter cities dynamically based on selected state
  const cityOptions = useMemo(() => {
    if (!values.state) return [];
    const states = State.getStatesOfCountry("IN") || [];
    const selectedStateObj = states.find(
      (s) =>
        s?.name?.toLowerCase().trim() ===
        (values.state || "").toLowerCase().trim()
    );
    if (selectedStateObj && selectedStateObj.isoCode) {
      const cities =
        City.getCitiesOfState("IN", selectedStateObj.isoCode) || [];
      return Array.from(new Set(cities.map((c) => c.name))).sort((a, b) =>
        a.localeCompare(b)
      );
    }
    return [];
  }, [values.state]);

  useEffect(() => {
    if (id) {
      fetchPurohitData(id);
    }
  }, [id]);

  const fetchPurohitData = async (purohitId: string | number) => {
    try {
      setLoading(true);
      const res = await getPurohitByIdAPI(purohitId);
      if (res.success && res.data) {
        const wrapper = res.data.data || res.data;
        const u = wrapper.user || wrapper;


        const profile = u.profile || u.purohitProfile || {};
        const areas =
          u.serviceAreas ||
          wrapper.serviceAreas ||
          res.data.serviceAreas ||
          [];
        const bankAccountsList =
          u.bankAccounts ||
          wrapper.bankAccounts ||
          res.data.bankAccounts ||
          [];
        const bankAcc =
          bankAccountsList.find(
            (b: any) => b.paymentMethod === "BANK" || b.accountNumber
          ) ||
          bankAccountsList[0] ||
          {};
        const upiAcc =
          bankAccountsList.find(
            (b: any) => b.paymentMethod === "UPI" || b.upiId
          ) ||
          bankAccountsList[0] ||
          {};
        const primaryAcc =
          bankAccountsList.find((b: any) => b.isPrimary) ||
          bankAccountsList[0] ||
          {};

        setBankAccountId(bankAcc && bankAcc.id ? bankAcc.id : null);
        setUpiAccountId(upiAcc && upiAcc.id ? upiAcc.id : null);

        setRawPurohit(u);
        setServiceAreas(areas);
        setBankAccounts(bankAccountsList);

        // Process languages string or array
        const parsedLangs = parseList(profile.languages);

        // Process specializations string or array
        const parsedSpecs = parseList(profile.specializations);

        // Process qualification
        let qual = "";
        if (Array.isArray(profile.qualification)) {
          qual = cleanItem(profile.qualification[0] || "");
        } else if (profile.qualification) {
          qual = cleanItem(profile.qualification);
        }

        const combinedName = `${u.firstName || ""} ${u.lastName || ""}`.trim();
        initialServiceAreasRef.current = JSON.stringify(areas);
        initialBankAccountsRef.current = JSON.stringify(bankAccountsList);

        const cleanUrl = (url?: string) => {
          if (!url || typeof url !== "string" || url.startsWith("blob:")) return "";
          return url;
        };

        formik.resetForm({
          values: {
            fullName: combinedName,
            email: u.email || "",
            phone: u.phone || "",
            countryCode: u.countryCode || "+91",
            dob: u.dob ? u.dob.split("T")[0] : "",
            bio: profile.bio || "",
            qualification: qual,
            experienceYears:
              profile.experienceYears !== undefined &&
              profile.experienceYears !== null
                ? String(profile.experienceYears)
                : "",
            languages: parsedLangs,
            specializations: parsedSpecs,
            aadhaarNumber: profile.aadhaarNumber || "",
            isOnlineAvailable: profile.isOnlineAvailable ?? true,
            isOfflineAvailable: profile.isOfflineAvailable ?? true,
            profilePhotoUrl: cleanUrl(u.profileImage || profile.profileImage),
            identityDocUrl: cleanUrl(
              profile.aadhaarDocUrl ||
                profile.aadhaarDocDownloadUrl ||
                profile.panDocUrl
            ),
            certificateUrl: cleanUrl(
              profile.certificateUrl || profile.certificateDownloadUrl
            ),
            templeAffiliationProofUrl: cleanUrl(
              profile.templeAffiliationProofUrl ||
                profile.templeAffiliationProofDownloadUrl
            ),
            city: profile.city || u.city || (areas[0] && areas[0].city) || "",
            state: profile.state || (areas[0] && areas[0].state) || "",
            paymentMethod: primaryAcc.paymentMethod || "BANK",
            upiId: upiAcc.upiId || bankAcc.upiId || "",
            bankName: bankAcc.bankName || "",
            accountHolderName: bankAcc.accountHolderName || "",
            accountNumber: bankAcc.accountNumber || "",
            ifscCode: bankAcc.ifscCode || "",
          },
        });
      }
    } catch (error) {
      console.error("Error fetching purohit details:", error);
      showSnackbar("Failed to load purohit details", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (
    key: keyof typeof selectedFiles,
    urlKey: string,
    file: File | null
  ) => {
    setSelectedFiles((prev) => ({ ...prev, [key]: file }));
    if (file) {
      const tempUrl = URL.createObjectURL(file);
      setFieldValue(urlKey, tempUrl);
    } else {
      setFieldValue(urlKey, "");
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
        }}
      >
        <CircularProgress sx={{ color: COLORS.PRIMARY }} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pb: 6 }}>
      {/* Header & Breadcrumbs */}
      <Box>
        <AppBreadcrumbs
          items={[
            { label: "Dashboard", href: "/admin/dashboard" },
            { label: "Purohits", href: "/admin/purohits" },
            { label: "Edit Purohit" },
          ]}
        />
        <Box sx={{ mt: 1 }}>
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
            Edit Purohit Profile
          </Typography>
        </Box>
      </Box>

      {/* Main Form Container */}
      <Paper
        component="form"
        onSubmit={formik.handleSubmit}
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
        <BasicDetailsSection
          values={values}
          errors={errors}
          touched={touched}
          handleChange={handleChange}
          handleBlur={handleBlur}
          setFieldValue={setFieldValue}
        />

        <Divider sx={{ borderColor: "#EFEAE3" }} />

        {/* SECTION 2: Purohit Profile & Credentials */}
        <PurohitProfileSection
          values={values}
          errors={errors}
          touched={touched}
          handleChange={handleChange}
          handleBlur={handleBlur}
          setFieldValue={setFieldValue}
          stateOptions={stateOptions}
          cityOptions={cityOptions}
        />

        <Divider sx={{ borderColor: "#EFEAE3" }} />

        {/* SECTION 3: Document Upload */}
        <VerificationDocsSection
          values={values}
          selectedFiles={selectedFiles}
          handleFileUpload={handleFileUpload}
        />

        <Divider sx={{ borderColor: "#EFEAE3" }} />

        {/* SECTION 4: Service Areas */}
        <ServiceAreasSection
          purohitId={id}
          serviceAreas={serviceAreas}
          setServiceAreas={setServiceAreas}
          defaultCity={values.city}
          defaultState={values.state}
        />

        <Divider sx={{ borderColor: "#EFEAE3" }} />

        {/* SECTION 5: Bank Details & Payout Info */}
        <BankAccountsSection
          purohitId={id}
          bankAccounts={bankAccounts}
          setBankAccounts={setBankAccounts}
        />

        {/* Form Footer Actions */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: 1.5,
            pt: 2.5,
            borderTop: "1px solid #EFEAE3",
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
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            onClick={() => {
              if (Object.keys(errors).length > 0) {
                const firstErrKey = Object.keys(errors)[0];
                const firstErrMsg = errors[firstErrKey as keyof typeof errors];
                showSnackbar(`Validation error in ${firstErrKey}: ${firstErrMsg}`, "error");
              }
            }}
            startIcon={
              isSubmitting ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <SaveIcon sx={{ fontSize: { xs: 18, sm: 20 } }} />
              )
            }
            sx={{
              bgcolor: COLORS.PRIMARY,
              "&:hover": { bgcolor: COLORS.PRIMARY_DARK },
              color: "white",
              borderRadius: "10px",
              flex: { xs: 1, sm: "none" },
              height: { xs: "44px", sm: "42px" },
              px: { xs: 2.5, sm: 4 },
              textTransform: "none",
              fontWeight: 700,
              fontFamily: FONTS.OUTFIT,
              fontSize: { xs: "13px", sm: "14px" },
              boxShadow: "none",
            }}
          >
            {isSubmitting ? "Saving Changes..." : "Save Changes"}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
