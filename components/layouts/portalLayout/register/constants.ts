import * as yup from 'yup';
import { USER_ROLE } from '@/utils/enums';
import {
  EMAIL_STRICT_REGEX,
  EMAIL_STRICT_MESSAGE,
  ADDRESS_STRICT_REGEX,
  ADDRESS_STRICT_MESSAGE,
  DESCRIPTION_STRICT_REGEX,
  DESCRIPTION_STRICT_MESSAGE,
  PINCODE_REGEX,
  PINCODE_MESSAGE,
  CITY_STATE_REGEX,
  CITY_MESSAGE,
  STATE_MESSAGE,
} from '@/utils/helpers';

export type StepId =
  | 'basic'
  | 'otp'
  | 'profile'
  | 'bank'
  | 'documents'
  | 'serviceArea';

export interface StepItem {
  id: StepId;
  label: string;
}

export const PUROHIT_STEPS: StepItem[] = [
  { id: 'basic', label: 'Basic Details' },
  { id: 'profile', label: 'Professional Profile' },
  { id: 'bank', label: 'Bank Details' },
  { id: 'documents', label: 'Document Upload' },
  { id: 'serviceArea', label: 'Service Area' },
  { id: 'otp', label: 'Verification (OTP)' },
];

export const ASTROLOGER_STEPS: StepItem[] = [
  { id: 'basic', label: 'Basic Details' },
  { id: 'profile', label: 'Professional Profile' },
  { id: 'bank', label: 'Bank Details' },
  { id: 'documents', label: 'Document Upload' },
  { id: 'otp', label: 'Verification (OTP)' },
];

export const getStepsForRole = (
  role?: string,
  isAdminFlow: boolean = false
): StepItem[] => {
  const baseSteps =
    role === USER_ROLE.ASTROLOGER ? ASTROLOGER_STEPS : PUROHIT_STEPS;
  if (isAdminFlow) {
    return baseSteps.filter((step) => step.id !== 'basic' && step.id !== 'otp');
  }
  return baseSteps;
};

export const steps = PUROHIT_STEPS.map((s) => s.label);

export const LANGUAGES = [
  'Hindi',
  'Sanskrit',
  'English',
  'Marathi',
  'Gujarati',
  'Tamil',
  'Telugu',
  'Kannada',
  'Bengali',
];

export interface SpecializationGroup {
  category: string;
  items: string[];
}

export const PUROHIT_SPECIALIZATION_GROUPS: SpecializationGroup[] = [
  {
    category: 'Vedic Rituals & Scriptures',
    items: ['Vedic Mantras', 'Karmakand', 'Pooja Anushthan'],
  },
  {
    category: 'Ceremonies & Sanskars',
    items: [
      'Satyanarayan Katha',
      'Grah Pravesh',
      'Marriage Ceremony (Vivah)',
      'Bhoomi Poojan',
      'Namkaran & Mundan',
    ],
  },
  {
    category: 'Abhishek, Havan & Jaap',
    items: [
      'Rudrabhishek',
      'Havan & Yagya',
      'Maha Mrityunjaya Jaap',
      'Durga Saptashati Path',
      'Sundarkand Path',
    ],
  },
  {
    category: 'Shanti & Dosha Nivaran',
    items: [
      'Vastu Shanti',
      'Navagraha Shanti',
      'Kaal Sarp Dosh Nivaran',
      'Pitru Dosha Shanti',
    ],
  },
];

export const ASTROLOGY_SPECIALIZATION_GROUPS: SpecializationGroup[] = [
  {
    category: 'Predictive Astrology',
    items: ['Vedic Astrology', 'Kundali Matching', 'KP Astrology', 'Prashna Kundali'],
  },
  {
    category: 'Divination & Reading',
    items: ['Palmistry', 'Numerology', 'Tarot Reading', 'Face Reading'],
  },
  {
    category: 'Remedies & Vastu',
    items: ['Vastu Shastra', 'Gemology', 'Pooja Anushthan', 'Karmakand'],
  },
];

export const SPECIALIZATIONS = PUROHIT_SPECIALIZATION_GROUPS.flatMap((g) => g.items);

export const GROUPED_ASTROLOGY_SPECIALIZATIONS = ASTROLOGY_SPECIALIZATION_GROUPS.flatMap(
  (g) => g.items
);

export const getSpecializationCategory = (
  option: string,
  isAstrologer: boolean = false
): string => {
  const groups = isAstrologer
    ? ASTROLOGY_SPECIALIZATION_GROUPS
    : PUROHIT_SPECIALIZATION_GROUPS;
  const normalized = String(option || '').trim().toLowerCase();
  const matched = groups.find((group) =>
    group.items.some((item) => item.toLowerCase() === normalized)
  );
  return matched ? matched.category : 'Custom';
};

export const QUALIFICATIONS = ['SHASTRI', 'ACHARYA', 'VEDPATHI'];

export const emailTldRegex = EMAIL_STRICT_REGEX;

const alphaSpaceRegex = /^[a-zA-Z\s]+$/;
const cityStateRegex = /^[a-zA-Z\s.-]+$/;

const today = new Date();
export const twentyYearsAgo = new Date(
  today.getFullYear() - 20,
  today.getMonth(),
  today.getDate()
);

export const maxDobDate = `${twentyYearsAgo.getFullYear()}-${String(
  twentyYearsAgo.getMonth() + 1
).padStart(2, '0')}-${String(twentyYearsAgo.getDate()).padStart(2, '0')}`;

export const stepValidationSchemas: Record<StepId, any> = {
  basic: yup.object({
    role: yup
      .string()
      .oneOf([USER_ROLE.PUROHIT, USER_ROLE.ASTROLOGER], 'Please select a valid role')
      .required('Role is required'),
    firstName: yup
      .string()
      .trim()
      .required('First Name is required')
      .matches(alphaSpaceRegex, {
        message: 'First Name cannot contain numbers or special characters',
        excludeEmptyString: true,
      }),
    lastName: yup
      .string()
      .trim()
      .required('Last Name is required')
      .matches(alphaSpaceRegex, {
        message: 'Last Name cannot contain numbers or special characters',
        excludeEmptyString: true,
      }),
    fullName: yup
      .string()
      .optional(),
    mobileNumber: yup
      .string()
      .trim()
      .required('Mobile Number is required')
      .matches(/^[6-9][0-9]{9}$/, {
        message: 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9',
        excludeEmptyString: true,
      }),
    email: yup
      .string()
      .trim()
      .required('Email is required')
      .matches(EMAIL_STRICT_REGEX, {
        message: EMAIL_STRICT_MESSAGE,
        excludeEmptyString: true,
      }),
    dob: yup
      .string()
      .required('Date of Birth is required')
      .test(
        'is-valid-date',
        'Please enter a valid Date of Birth',
        (val) => {
          if (!val) return false;
          const d = new Date(val);
          return !isNaN(d.getTime());
        }
      )
      .test(
        'is-20-years-old',
        'Date of birth must be at least 20 years ago',
        (val) => {
          if (!val) return false;
          const d = new Date(val);
          return !isNaN(d.getTime()) && d <= twentyYearsAgo;
        }
      ),
    password: yup
      .string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),
  }),
  otp: yup.object({
    // OTP validation is handled by string length check
  }),
  profile: yup.object({
    state: yup
      .string()
      .trim()
      .required('State is required')
      .matches(cityStateRegex, {
        message: 'State cannot contain numbers or special characters',
        excludeEmptyString: true,
      }),
    city: yup
      .string()
      .trim()
      .required('City is required')
      .matches(cityStateRegex, {
        message: 'City cannot contain numbers or special characters',
        excludeEmptyString: true,
      }),
    bio: yup
      .string()
      .trim()
      .required('Bio is required')
      .min(10, 'Bio must be at least 10 characters')
      .matches(DESCRIPTION_STRICT_REGEX, {
        message: DESCRIPTION_STRICT_MESSAGE,
        excludeEmptyString: true,
      }),
    qualification: yup.string().trim().required('Qualification is required'),
    experienceYears: yup
      .number()
      .typeError('Experience Years must be a number')
      .min(0, 'Experience must be at least 0 years')
      .max(99, 'Experience cannot exceed 99 years (max 2 digits)')
      .required('Experience Years is required'),
    aadhaarNumber: yup
      .string()
      .trim()
      .required('Aadhaar Number is required')
      .matches(/^[0-9]{12}$/, {
        message: 'Aadhaar Number must be exactly 12 digits',
        excludeEmptyString: true,
      }),
    languages: yup
      .array()
      .of(yup.string())
      .min(1, 'Select at least one language'),
    specializations: yup
      .array()
      .of(yup.string())
      .min(1, 'Select at least one specialization'),
    isOnlineAvailable: yup.boolean(),
    isOfflineAvailable: yup.boolean().test(
      'at-least-one-availability',
      'Select at least one availability mode (Online or Offline)',
      function () {
        const { isOnlineAvailable, isOfflineAvailable, role } = this.parent;
        if (role === USER_ROLE.ASTROLOGER) return true;
        return Boolean(isOnlineAvailable || isOfflineAvailable);
      }
    ),
    astrologyPrice: yup.mixed().test(
      'astrologyPrice-required',
      'Please enter a valid astrology consultation price (greater than 0)',
      function (value) {
        const role = this.parent?.role;
        if (role === USER_ROLE.ASTROLOGER) {
          const checkVal =
            value !== undefined && value !== null && String(value).trim() !== ''
              ? value
              : this.parent?.ratePerMinute;
          if (checkVal === undefined || checkVal === null || String(checkVal).trim() === '') {
            return false;
          }
          const num = Number(checkVal);
          return !isNaN(num) && num > 0;
        }
        return true;
      }
    ),
  }),
  bank: yup.object({
    paymentMethod: yup.string().required(),
    upiId: yup.string().test('is-upi', 'Invalid UPI ID', function (val) {
      if (this.parent.paymentMethod !== 'UPI') return true;
      if (!val) return this.createError({ message: 'UPI ID is required' });
      const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
      if (!upiRegex.test(val.trim())) {
        return this.createError({
          message: 'Please enter a valid UPI ID (e.g. 9876543210@ybl or user@upi)',
        });
      }
      return true;
    }),
    bankName: yup
      .string()
      .test('is-bank', 'Bank Name is required', function (val) {
        if (this.parent.paymentMethod !== 'BANK') return true;
        if (!val) return this.createError({ message: 'Bank Name is required' });
        if (!cityStateRegex.test(val)) {
          return this.createError({ message: 'Bank Name cannot contain numbers or special characters' });
        }
        return true;
      }),
    accountName: yup
      .string()
      .test('is-bank', 'Account Holder Name is required', function (val) {
        if (this.parent.paymentMethod !== 'BANK') return true;
        if (!val) return this.createError({ message: 'Account Holder Name is required' });
        if (!alphaSpaceRegex.test(val)) {
          return this.createError({ message: 'Account Holder Name cannot contain numbers or special characters' });
        }
        return true;
      }),
    accountNumber: yup
      .string()
      .test('is-bank-account', 'Invalid Account Number', function (val) {
        if (this.parent.paymentMethod !== 'BANK') return true;
        if (!val) return this.createError({ message: 'Account Number is required' });
        const accountNumberRegex = /^[0-9]{9,18}$/;
        if (!accountNumberRegex.test(val.trim())) {
          return this.createError({
            message: 'Account Number must be between 9 and 18 digits (numbers only)',
          });
        }
        return true;
      }),
    ifscCode: yup
      .string()
      .test('is-ifsc', 'Invalid IFSC Code', function (val) {
        if (this.parent.paymentMethod !== 'BANK') return true;
        if (!val) return this.createError({ message: 'IFSC Code is required' });
        const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
        if (!ifscRegex.test(val.trim().toUpperCase())) {
          return this.createError({
            message: 'Please enter a valid 11-character IFSC Code (e.g. SBIN0001234)',
          });
        }
        return true;
      }),
  }),
  documents: yup.object({
    documents: yup.object({
      identityDoc: yup.mixed().required('Aadhaar or PAN Document is required'),
      certificate: yup.mixed().nullable().notRequired(),
      templeAffiliationProof: yup.mixed().nullable().notRequired(),
      profilePhoto: yup.mixed().required('Profile Photograph is required'),
    }),
  }),
  serviceArea: yup.object({
    serviceArea: yup.object({
      pincode: yup
        .string()
        .trim()
        .required('Pincode is required')
        .matches(PINCODE_REGEX, {
          message: PINCODE_MESSAGE,
          excludeEmptyString: true,
        }),
      fullAddress: yup
        .string()
        .trim()
        .required('Full Service Address is required')
        .matches(ADDRESS_STRICT_REGEX, {
          message: ADDRESS_STRICT_MESSAGE,
          excludeEmptyString: true,
        }),
      city: yup
        .string()
        .trim()
        .required('City is required')
        .matches(CITY_STATE_REGEX, {
          message: CITY_MESSAGE,
          excludeEmptyString: true,
        }),
      state: yup
        .string()
        .trim()
        .required('State is required')
        .matches(CITY_STATE_REGEX, {
          message: STATE_MESSAGE,
          excludeEmptyString: true,
        }),
      serviceRadiusKm: yup
        .number()
        .min(1, 'Service radius must be at least 1 km')
        .max(100, 'Service radius cannot exceed 100 km')
        .required('Service radius is required'),
    }),
  }),
};

export const validationSchema = [
  stepValidationSchemas.basic,
  stepValidationSchemas.otp,
  stepValidationSchemas.profile,
  stepValidationSchemas.bank,
  stepValidationSchemas.documents,
  stepValidationSchemas.serviceArea,
];

export const selectMenuProps = {
  slotProps: {
    paper: {
      sx: { maxHeight: 300, mt: 1 },
    },
  },
  anchorOrigin: {
    vertical: 'bottom' as const,
    horizontal: 'left' as const,
  },
  transformOrigin: {
    vertical: 'top' as const,
    horizontal: 'left' as const,
  },
};

export const documentFields = [
  {
    id: 'profilePhoto',
    title: 'Profile Photograph *',
    titleHi: 'प्रोफ़ाइल फ़ोटो *',
    desc: '',
  },
  {
    id: 'identityDoc',
    title: 'Aadhaar / PAN Card *',
    titleHi: 'आधार / पैन कार्ड *',
    desc: '',
  },
  {
    id: 'certificate',
    title: 'Educational Certificates',
    titleHi: 'शैक्षिक प्रमाण-पत्र',
    desc: '',
  },
  {
    id: 'templeAffiliationProof',
    title: 'Temple Affiliation Proof',
    titleHi: 'मंदिर संबद्धता प्रमाण',
    desc: '',
  },
] as const;
