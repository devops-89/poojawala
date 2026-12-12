"use client";
import { useSendOTP } from "@/hooks/authentication/signup";
import { useModal } from "@/stores/useModal";
import { useSignupStore } from "@/stores/useSignupStore";
import singupBgImage from "@/images/signup-bg1.png";
import { COLORS, ROLES } from "@/utils/enums";
import FONTS from "@/utils/fonts";
import { signupSchema } from "@/utils/validationSchemas";
import OtpModal from "./OtpModal";
import {
  CalendarMonthOutlined,
  Close,
  ShieldOutlined,
  SpaOutlined,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import {
  Box,
  Button,
  CircularProgress,
  Grid,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { useFormik } from "formik";
import { matchIsValidTel, MuiTelInput, MuiTelInputInfo } from "mui-tel-input";
import { useRouter } from "next/navigation";
import AuthenticationWrapper from "./AuthenticationWrapper";
import { useState } from "react";
import moment from "moment";
interface SignUpFormValues {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  countryCode: string;
  email: string;
  dob: string;
  password: string;
}

const signUpFieldSx = {
  "& .MuiInputLabel-root": {
    fontFamily: FONTS.OUTFIT_ONLY,
    fontSize: { xs: "13.5px", sm: "14.5px" },
    fontWeight: 500,
    color: "#6B7280",
    "&.Mui-focused": {
      color: COLORS.PRIMARY,
    },
  },
  "& .MuiOutlinedInput-root, & .MuiPickersOutlinedInput-root": {
    fontFamily: FONTS.OUTFIT_ONLY,
    fontSize: { xs: "14px", sm: "15px" },
    borderRadius: "12px",
    minHeight: { xs: "46px", sm: "50px" },
    backgroundColor: "#FFFFFF",
    transition: "all 0.2s ease-in-out",
    "& .MuiOutlinedInput-input, & .MuiPickersInputBase-input": {
      fontFamily: FONTS.OUTFIT_ONLY,
      fontSize: { xs: "14px", sm: "15px" },
      py: { xs: "11px", sm: "13px" },
    },
    "&:has(input:-webkit-autofill)": {
      backgroundColor: "#FFFFFF !important",
    },
    "& fieldset, & .MuiPickersOutlinedInput-notchedOutline": {
      borderColor: "rgba(220, 200, 185, 0.75)",
      borderWidth: "1.2px",
    },
    "&:hover fieldset, &:hover .MuiPickersOutlinedInput-notchedOutline": {
      borderColor: COLORS.PRIMARY,
    },
    "&.Mui-focused": {
      backgroundColor: "#FFFFFF",
      boxShadow: "0 0 0 4px rgba(255, 98, 0, 0.12)",
      "& fieldset, & .MuiPickersOutlinedInput-notchedOutline": {
        borderColor: COLORS.PRIMARY,
        borderWidth: "1.5px",
      },
    },
    "&.Mui-error": {
      backgroundColor: "#FFF8F7",
      "& fieldset, & .MuiPickersOutlinedInput-notchedOutline": {
        borderColor: "#E53E3E",
      },
    },
    "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus, & input:-webkit-autofill:active":
      {
        WebkitBoxShadow: "0 0 0 1000px #FFFFFF inset !important",
        WebkitTextFillColor: "#181411 !important",
        caretColor: "#181411",
        borderRadius: "12px !important",
        transition: "background-color 50000s ease-in-out 0s",
      },
  },
  "& .MuiFormHelperText-root": {
    fontFamily: FONTS.OUTFIT_ONLY,
    fontSize: "12px",
    marginLeft: "4px",
    marginTop: "4px",
  },
};

const RegisterUser = () => {
  const lists = [
    {
      label: "Verified Vedic Purohits & Scholars",
      icon: SpaOutlined,
    },
    {
      label: "Live & Instant Pooja Status Updates",
      icon: CalendarMonthOutlined,
    },
    {
      label: "100% Sacred, Transparent & Secure",
      icon: ShieldOutlined,
    },
  ];

  const router = useRouter();
  const setSignupData = useSignupStore((state) => state.setSignupData);
  const showModal = useModal((state) => state.showModal);
  const { loading, sendOtp } = useSendOTP();

  const routeToLogin = () => {
    router.push("/sign-in");
  };

  const formik = useFormik<SignUpFormValues>({
    initialValues: {
      firstName: "",
      lastName: "",
      phoneNumber: "",
      countryCode: "",
      email: "",
      dob: "",
      password: "",
    },
    validationSchema: signupSchema,
    onSubmit: async (values) => {
      setSignupData(values);
      const { email } = values;
      const isSent = await sendOtp(email, ROLES.CUSTOMER);
      if (isSent) {
        showModal(<OtpModal />);
      }
    },
  });

  const [phone, setPhone] = useState("");

  const handleChangePhoneNumber = (value: string, info: MuiTelInputInfo) => {
    setPhone(value);
    const digits = (info?.nationalNumber || "").replace(/\D/g, "");
    const callingCode =
      info?.countryCallingCode || (value.trim().startsWith("+91") ? "91" : "91");
    const isIndian = callingCode === "91";
    const isValid = isIndian
      ? /^[6-9]\d{9}$/.test(digits)
      : matchIsValidTel(value);

    formik.setFieldValue("phoneNumber", digits, false);
    formik.setFieldValue("countryCode", callingCode, false);

    if (isValid) {
      formik.setFieldError("phoneNumber", undefined);
    } else {
      formik.setFieldError(
        "phoneNumber",
        digits
          ? "Please Enter Valid Phone Number"
          : "Please Enter Phone Number",
      );
    }
  };

  const [date, setDate] = useState<moment.Moment | null>(null);
  const [openDobCalendar, setOpenDobCalendar] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const dateChangeHandler = (newDate: moment.Moment | null) => {
    setDate(newDate);

    const isValidDate = newDate && moment(newDate).isValid();

    if (isValidDate) {
      const formatted = moment(newDate).format("DD-MMM-YYYY");
      formik.setFieldValue("dob", formatted, true);
      if (moment(newDate).startOf("day").isAfter(moment().startOf("day"))) {
        formik.setFieldTouched("dob", true, false);
      }
    } else {
      formik.setFieldValue("dob", "", true);
    }
  };

  return (
    <AuthenticationWrapper
      bg={singupBgImage.src}
      heading="Join Our Divine Community"
      description="Create an account to book authentic pooja services, track your bookings, and stay connected with divine traditions"
      list={lists}
    >
      <Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 1.5,
            mb: { xs: 2, sm: 2.5 },
          }}
        >
          <Box>
            <Typography
              sx={{
                fontSize: { xs: "21px", sm: "24px" },
                fontFamily: FONTS.OUTFIT_ONLY,
                fontWeight: 800,
                color: "#1F1A17",
                letterSpacing: "-0.4px",
                lineHeight: 1.2,
              }}
            >
              Create an Account
            </Typography>
            <Typography
              sx={{
                fontSize: { xs: "12.5px", sm: "13.5px" },
                fontFamily: FONTS.OUTFIT_ONLY,
                color: "#6B7280",
                mt: 0.4,
              }}
            >
              Enter your details to begin your spiritual journey
            </Typography>
          </Box>

          <IconButton
            size="small"
            aria-label="Close registration form"
            onClick={() => {
              if (typeof window !== "undefined" && window.history.length > 1) {
                router.back();
              } else {
                router.push("/");
              }
            }}
            sx={{
              border: `1px solid ${COLORS.BORDER_LIGHT}`,
              bgcolor: "#FFFDF9",
              color: "#4A3222",
              width: 36,
              height: 36,
              flexShrink: 0,
              "&:hover": {
                borderColor: COLORS.PRIMARY,
                color: COLORS.PRIMARY,
                bgcolor: "#FFF0E6",
              },
            }}
          >
            <Close fontSize="small" />
          </IconButton>
        </Box>
        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={{ xs: 1.75, sm: 2.25 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="First Name*"
                fullWidth
                id="firstName"
                name="firstName"
                value={formik.values.firstName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                helperText={formik.touched.firstName && formik.errors.firstName}
                error={Boolean(
                  formik.touched.firstName && formik.errors.firstName,
                )}
                sx={signUpFieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Last Name*"
                fullWidth
                id="lastName"
                name="lastName"
                value={formik.values.lastName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                helperText={formik.touched.lastName && formik.errors.lastName}
                error={Boolean(
                  formik.touched.lastName && formik.errors.lastName,
                )}
                sx={signUpFieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Email Address*"
                fullWidth
                id="email"
                name="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                helperText={formik.touched.email && formik.errors.email}
                error={Boolean(formik.touched.email && formik.errors.email)}
                sx={signUpFieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <MuiTelInput
                fullWidth
                label="Phone Number*"
                name="phoneNumber"
                defaultCountry="IN"
                onChange={handleChangePhoneNumber}
                onBlur={() => formik.setFieldTouched("phoneNumber", true, true)}
                value={phone}
                error={Boolean(
                  formik.touched.phoneNumber && formik.errors.phoneNumber,
                )}
                helperText={
                  formik.touched.phoneNumber && formik.errors.phoneNumber
                }
                sx={signUpFieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <LocalizationProvider dateAdapter={AdapterMoment}>
                <DatePicker
                  label="Date Of Birth*"
                  disableFuture
                  open={openDobCalendar}
                  onOpen={() => setOpenDobCalendar(true)}
                  onClose={() => setOpenDobCalendar(false)}
                  onChange={dateChangeHandler}
                  value={date}
                  format="DD-MM-YYYY"
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      name: "dob",
                      onClick: () => setOpenDobCalendar(true),
                      onBlur: () => formik.setFieldTouched("dob", true),
                      error: Boolean(formik.touched.dob && formik.errors.dob),
                      helperText: formik.touched.dob && formik.errors.dob,
                      sx: signUpFieldSx,
                    },
                  }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Password*"
                fullWidth
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(
                  formik.touched.password && formik.errors.password,
                )}
                helperText={formik.touched.password && formik.errors.password}
                sx={signUpFieldSx}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          onClick={() => setShowPassword((prev) => !prev)}
                          onMouseDown={(e) => e.preventDefault()}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Grid>
            <Grid size={12}>
              <Button
                sx={{
                  backgroundColor: COLORS.PRIMARY,
                  color: COLORS.WHITE,
                  py: 1.35,
                  borderRadius: "12px",
                  fontFamily: FONTS.OUTFIT_ONLY,
                  fontWeight: 700,
                  fontSize: { xs: "15px", sm: "16px" },
                  textTransform: "none",
                  boxShadow: "0 4px 14px rgba(255, 98, 0, 0.25)",
                  "&:hover": {
                    backgroundColor: COLORS.PRIMARY_DARK,
                  },
                }}
                fullWidth
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <CircularProgress size={24} sx={{ color: COLORS.WHITE }} />
                ) : (
                  "Submit"
                )}
              </Button>

              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT_ONLY,
                  fontSize: { xs: "13px", sm: "14px" },
                  color: "#6B7280",
                  mt: 2,
                  textAlign: "center",
                }}
              >
                Already Have an Account?
                <Typography
                  component="span"
                  sx={{
                    fontFamily: FONTS.OUTFIT_ONLY,
                    fontSize: { xs: "13px", sm: "14px" },
                    fontWeight: 700,
                    color: COLORS.PRIMARY,
                    cursor: "pointer",
                  }}
                  onClick={routeToLogin}
                >
                  {" "}
                  Login Here
                </Typography>
              </Typography>
            </Grid>
          </Grid>
        </form>
      </Box>
    </AuthenticationWrapper>
  );
};

export default RegisterUser;
