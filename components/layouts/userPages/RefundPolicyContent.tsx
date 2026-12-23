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

export default function RefundPolicyContent() {
  return (
    <PolicyPageShell
      title="Cancellation & Refund Policy"
      intro="At 1Pooja, we strive to provide transparent, devotee-friendly cancellation and refund guidelines across all our ritual services, astrology consultations, and sacred pooja products."
    >
      <PolicySection title="1. Offline & Online Pooja Bookings (Purohit Services)">
        <Box component="ul" sx={policyListSx}>
          <li>
            <strong>Cancellation 24+ Hours Prior:</strong> Cancellations
            requested at least 24 hours before the scheduled pooja date and time
            are eligible for a 100% full refund, or a complimentary reschedule
            subject to slot availability. If custom pooja samagri has already
            been dispatched for your booking, applicable samagri/dispatch
            charges (if any) will be deducted.
          </li>
          <li>
            <strong>Cancellation Within 24 Hours:</strong> Cancellations
            requested less than 24 hours before the scheduled ceremony may incur
            up to a 50% preparation and Pandit allocation fee, with the
            remaining balance refunded or adjusted toward a rescheduled date.
          </li>
          <li>
            <strong>Cancellation by 1Pooja / Unavailability:</strong> In the
            rare event that an assigned Purohit is unavailable due to unforeseen
            circumstances and an alternative Pandit cannot be arranged, you will
            receive a 100% full refund or priority rescheduling at no extra
            cost.
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="2. Vedic Astrology Consultations">
        <Box component="ul" sx={policyListSx}>
          <li>
            <strong>Before Consultation Starts:</strong> Cancellations or
            rescheduling requests made at least 2 hours prior to the confirmed
            consultation slot are eligible for a 100% refund or free reschedule.
          </li>
          <li>
            <strong>Completed / Missed Consultations:</strong> Once an online or
            phone astrology consultation has been completed, or in case of
            customer no-show without prior notice, the consultation fee is
            non-refundable. If a technical failure from our platform prevents
            completion, a full refund or free re-session will be provided.
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="3. Pooja Samagri & Sacred Products">
        <Box component="ul" sx={policyListSx}>
          <li>
            <strong>Before Dispatch:</strong> Orders for Pooja Samagri, Kits,
            Diyas, Dhoop, or sacred products cancelled before shipment dispatch
            are eligible for a 100% full refund.
          </li>
          <li>
            <strong>Damaged, Defective, or Incorrect Items:</strong> After
            delivery, return, replacement, or refund requests are accepted
            within <strong>48 hours of delivery</strong> only if the delivered
            product is damaged, leaked, expired, defective, or different from
            the ordered item (with supporting photos/unboxing video shared at{" "}
            <MuiLink
              href={`mailto:${COMPANY_INFO.email}`}
              underline="hover"
              sx={{ color: COLORS.PRIMARY, fontWeight: 600 }}
            >
              {COMPANY_INFO.email}
            </MuiLink>
            ).
          </li>
          <li>
            <strong>Non-Returnable Items:</strong> Opened, used, or perishable
            items (such as fresh ritual offerings, opened incense/samagri packs,
            or custom pooja kits) cannot be returned or refunded unless
            delivered damaged or incorrect.
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="4. Refund Processing & Bank Account Credit Timeline">
        <Typography sx={{ ...policyBodySx, mb: 1.2 }}>
          Once a cancellation or return request is verified and approved:
        </Typography>
        <Box component="ul" sx={policyListSx}>
          <li>
            <strong>Refund Initiation:</strong> Refunds are processed by our
            finance team within{" "}
            <strong>{COMPANY_INFO.refundDispatchDays}</strong> of approval.
          </li>
          <li>
            <strong>Bank Account Credit Timeline:</strong> The refunded amount
            will be credited to your original payment method / customer bank
            account within <strong>{COMPANY_INFO.refundBankCreditDays}</strong>,
            depending on your issuing bank, UPI handle, or card network
            processing timelines.
          </li>
          <li>
            <strong>Mode of Refund:</strong> All online payments made via UPI,
            Credit/Debit Cards, Net Banking, or Wallets are refunded strictly
            back to the original source account.
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="5. How to Request a Cancellation or Refund">
        <Typography sx={policyBodySx}>
          You can submit a cancellation request directly from your customer
          dashboard under{" "}
          <MuiLink
            component={NextLink}
            href="/customer/bookings"
            underline="hover"
            sx={{
              color: COLORS.PRIMARY,
              fontWeight: 600,
              fontFamily: FONTS.OUTFIT,
            }}
          >
            My Bookings
          </MuiLink>{" "}
          or{" "}
          <MuiLink
            component={NextLink}
            href="/customer/orders"
            underline="hover"
            sx={{
              color: COLORS.PRIMARY,
              fontWeight: 600,
              fontFamily: FONTS.OUTFIT,
            }}
          >
            My Orders
          </MuiLink>
          , or email your Booking ID / Order ID to{" "}
          <MuiLink
            href={`mailto:${COMPANY_INFO.email}`}
            underline="hover"
            sx={{
              color: COLORS.PRIMARY,
              fontWeight: 600,
              fontFamily: FONTS.OUTFIT,
            }}
          >
            {COMPANY_INFO.email}
          </MuiLink>
          .
        </Typography>
      </PolicySection>

      <PolicySection
        title="6. Contact Us for Refund Support"
        showDivider={false}
      >
        <PolicyContactBox
          teamName="1Pooja Billing & Refunds Team"
          introText="For any billing discrepancies, delayed refunds beyond 7 working days, or order return queries, please contact us:"
        />
      </PolicySection>
    </PolicyPageShell>
  );
}
