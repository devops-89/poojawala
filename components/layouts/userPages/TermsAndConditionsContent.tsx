"use client";

import NextLink from "next/link";
import { Box, Link as MuiLink, Typography } from "@mui/material";
import { COLORS } from "@/utils/enums";
import { COMPANY_INFO } from "@/utils/companyInfo";
import { FONTS } from "@/utils/fonts";
import PolicyPageShell, {
  PolicyContactBox,
  PolicySection,
  policyBodySx,
  policyListSx,
} from "./PolicyPageShell";

export default function TermsAndConditionsContent() {
  return (
    <PolicyPageShell
      title="Terms & Conditions"
      intro="Welcome to 1Pooja. By accessing or using our website, services, products, or mobile applications, you agree to comply with and be bound by the following terms and conditions."
    >
      <PolicySection title="1. Acceptance of Terms">
        <Typography sx={policyBodySx}>
          By creating an account, booking a pooja or astrology consultation,
          purchasing pooja samagri products, or registering as a
          Purohit/Astrologer partner on 1Pooja, you acknowledge that you have
          read, understood, and agreed to these Terms & Conditions. If you do
          not agree with any part of these terms, please discontinue platform
          usage.
        </Typography>
      </PolicySection>

      <PolicySection title="2. Platform Services & Products Description">
        <Typography sx={policyBodySx}>
          1Pooja operates as a digital marketplace connecting devotees with
          verified Pandits, Purohits, and Vedic Astrologers for offline
          home/temple rituals, online video poojas, and spiritual consultations,
          as well as offering sacred Pooja Samagri, ritual kits, and devotional
          products. We facilitate transparent scheduling, product fulfillment,
          communication, and secure payment processing.
        </Typography>
      </PolicySection>

      <PolicySection title="3. User & Partner Account Obligations">
        <Box component="ul" sx={policyListSx}>
          <li>
            Users must provide accurate, current, and complete details during
            account creation, booking, and product checkout.
          </li>
          <li>
            Users are responsible for maintaining the confidentiality and
            security of their account credentials.
          </li>
          <li>
            Purohits and Astrologers must submit valid qualifications, identity
            verification documents, and adhere to agreed appointment schedules.
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="4. Pricing, Bookings, Orders & Payments">
        <Box component="ul" sx={policyListSx}>
          <li>
            All pooja packages, consultation fees, and pooja product prices are
            displayed transparently in Indian Rupees (INR ₹) prior to checkout.
            See our{" "}
            <MuiLink
              component={NextLink}
              href="/pricing"
              underline="hover"
              sx={{
                color: COLORS.PRIMARY,
                fontWeight: 600,
                fontFamily: FONTS.OUTFIT,
              }}
            >
              Pricing Policy
            </MuiLink>{" "}
            for full details.
          </li>
          <li>
            Payments must be completed through authorized online payment
            gateways (UPI, Credit/Debit Cards, Net Banking, or Wallets).
          </li>
          <li>
            Service bookings are subject to Pandit/Astrologer availability and
            timely confirmation; physical product orders are subject to stock
            availability and serviceable Indian pin codes per our{" "}
            <MuiLink
              component={NextLink}
              href="/shipping-policy"
              underline="hover"
              sx={{
                color: COLORS.PRIMARY,
                fontWeight: 600,
                fontFamily: FONTS.OUTFIT,
              }}
            >
              Shipping & Delivery Policy
            </MuiLink>
            .
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="5. Cancellation & Refund Policy">
        <Typography sx={{ ...policyBodySx, mb: 1.2 }}>
          Cancellations and refunds apply based on the type of service or
          product booked:
        </Typography>
        <Box component="ul" sx={policyListSx}>
          <li>
            <strong>Pooja Bookings & Astrology Consultations:</strong>{" "}
            Cancellations requested at least 24 hours before a scheduled pooja
            (or 2 hours before an astrology slot) are eligible for a full refund
            or free reschedule, subject to dispatched samagri costs if
            applicable. Cancellations initiated by 1Pooja due to Pandit
            unavailability receive a 100% full refund.
          </li>
          <li>
            <strong>Pooja Samagri & Products:</strong> Orders cancelled before
            dispatch receive a 100% refund. Delivered items that arrive damaged,
            defective, or incorrect are eligible for return/refund if reported
            within 48 hours of delivery.
          </li>
          <li>
            <strong>Refund Timeline:</strong> Approved refunds are processed
            within <strong>{COMPANY_INFO.refundDispatchDays}</strong> and
            credited to the customer&apos;s bank account / original payment
            method within <strong>{COMPANY_INFO.refundBankCreditDays}</strong>.
            Read the complete{" "}
            <MuiLink
              component={NextLink}
              href="/refund-policy"
              underline="hover"
              sx={{
                color: COLORS.PRIMARY,
                fontWeight: 600,
                fontFamily: FONTS.OUTFIT,
              }}
            >
              Cancellation & Refund Policy
            </MuiLink>
            .
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="6. Code of Conduct & Respectful Usage">
        <Typography sx={policyBodySx}>
          All ritual ceremonies and consultations must be conducted with mutual
          respect and sanctity. Any abusive behavior, fraudulent activity, or
          misuse of platform services may result in immediate account suspension
          or termination.
        </Typography>
      </PolicySection>

      <PolicySection title="7. Contact Information" showDivider={false}>
        <PolicyContactBox
          teamName="1Pooja Legal & Support Team"
          introText="If you have questions regarding these Terms & Conditions, please contact us:"
        />
      </PolicySection>
    </PolicyPageShell>
  );
}
