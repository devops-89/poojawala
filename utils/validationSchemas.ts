import * as Yup from "yup";
import moment from "moment";

const NAME_REGEX = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;

export const signupSchema = Yup.object().shape({
  firstName: Yup.string()
    .trim()
    .required("Please Enter First Name")
    .matches(
      NAME_REGEX,
      "First Name can only contain letters, spaces, hyphens, and apostrophes",
    ),
  lastName: Yup.string()
    .trim()
    .required("Please Enter Last Name")
    .matches(
      NAME_REGEX,
      "Last Name can only contain letters, spaces, hyphens, and apostrophes",
    ),
  phoneNumber: Yup.string()
    .required("Please Enter Phone Number")
    .test(
      "valid-phone",
      "Please Enter Valid Phone Number",
      function (value) {
        if (!value) return false;
        const digits = value.replace(/\D/g, "");
        const { countryCode } = this.parent as { countryCode?: string };
        if (!countryCode || countryCode === "91") {
          return /^[6-9]\d{9}$/.test(digits);
        }
        return digits.length >= 6 && digits.length <= 15;
      },
    ),
  countryCode: Yup.string().required("Please Enter Country Code"),
  email: Yup.string()
    .required("Please Enter Email")
    .email("Please Enter Valid Email"),
  dob: Yup.string()
    .required("Please Enter Date of Birth")
    .test("valid-dob", "Please Enter Valid Date of Birth", (value) => {
      if (!value) return false;
      return moment(value, ["DD-MMM-YYYY", "DD-MM-YYYY", moment.ISO_8601], true).isValid();
    })
    .test("not-future-dob", "Date of Birth cannot be in the future", (value) => {
      if (!value) return false;
      const parsed = moment(
        value,
        ["DD-MMM-YYYY", "DD-MM-YYYY", moment.ISO_8601],
        true,
      );
      if (!parsed.isValid()) return false;
      return parsed.startOf("day").isSameOrBefore(moment().startOf("day"));
    }),
  password: Yup.string().required("Please Enter Password"),
});
