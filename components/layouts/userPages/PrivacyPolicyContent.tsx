"use client";

import { Box, Typography } from "@mui/material";
import PolicyPageShell, {
  PolicyContactBox,
  PolicySection,
  policyBodySx,
  policyListSx,
} from "./PolicyPageShell";

export default function PrivacyPolicyContent() {
  return (
    <PolicyPageShell
      title="Privacy Policy"
      intro="At 1Pooja, we value your trust and are committed to protecting your privacy and personal data. This policy outlines how we collect, use, store, and safeguard your information across our pooja booking, astrology, and pooja samagri product services."
    >
      <PolicySection title="1. Information We Collect">
        <Typography sx={{ ...policyBodySx, mb: 1.2 }}>
          We collect information you provide directly to us when registering an
          account, booking a pooja or consultation, ordering pooja products, or
          requesting customer support:
        </Typography>
        <Box component="ul" sx={policyListSx}>
          <li>
            <strong>Personal Identifiers:</strong> Name, email address, phone
            number, date of birth, and place of birth (where required for
            sankalp/astrology consultations).
          </li>
          <li>
            <strong>Booking & Shipping Address Details:</strong> Venue address
            for offline poojas, delivery address and pin code for pooja samagri
            orders, event timing, and specific ritual instructions.
          </li>
          <li>
            <strong>Payment Information:</strong> Transaction IDs, order totals,
            and payment verification statuses processed securely via RBI/PCI-DSS
            compliant payment gateways. We never store your full card number,
            CVV, or UPI PIN.
          </li>
          <li>
            <strong>Partner Details (Purohits & Astrologers):</strong>{" "}
            Qualifications, experience, city, identity verification documents,
            and bank/UPI details solely for onboarding and payout processing.
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="2. How We Use Your Information">
        <Typography sx={{ ...policyBodySx, mb: 1.2 }}>
          Your data is utilized solely to facilitate seamless spiritual
          services, product fulfillment, and platform operations:
        </Typography>
        <Box component="ul" sx={policyListSx}>
          <li>
            Connecting devotees with verified Pandits/Astrologers and scheduling
            home or online poojas.
          </li>
          <li>
            Packing, dispatching, and delivering sacred pooja samagri and kits
            to your specified address.
          </li>
          <li>
            Sending OTP verifications, booking updates, shipping notifications,
            and service reminders.
          </li>
          <li>
            Processing payments, refunds, and Purohit/Astrologer partner
            payouts.
          </li>
          <li>
            Improving application security, preventing fraud, and resolving
            customer support requests.
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="3. Information Sharing & Disclosure">
        <Typography sx={{ ...policyBodySx, mb: 1.2 }}>
          We do not sell or rent your personal data to third parties. We share
          limited necessary data only with:
        </Typography>
        <Box component="ul" sx={policyListSx}>
          <li>
            <strong>Assigned Pandits & Astrologers:</strong> Necessary booking
            address, date/time, and customer name to fulfill your requested
            pooja or consultation.
          </li>
          <li>
            <strong>Courier & Payment Service Providers:</strong> Authorized
            delivery partners (for shipping product orders) and PCI-DSS
            compliant payment gateways, SMS gateways, and cloud hosting
            providers under strict confidentiality.
          </li>
          <li>
            <strong>Legal Requirements:</strong> If mandated by applicable
            Indian laws, court orders, or regulatory authorities.
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="4. Data Security & Storage">
        <Typography sx={policyBodySx}>
          We employ industry-standard SSL/TLS encryption, strict role-based
          access controls, and secure database practices to prevent unauthorized
          access, alteration, or loss of your personal details.
        </Typography>
      </PolicySection>

      <PolicySection title="5. Your Rights & Choices">
        <Typography sx={policyBodySx}>
          You have the right to view, edit, or update your profile and address
          details anytime via your account dashboard. You may also request
          account deletion or data assistance by contacting our support team.
        </Typography>
      </PolicySection>

      <PolicySection title="6. Contact Us" showDivider={false}>
        <PolicyContactBox
          teamName="1Pooja Privacy & Grievance Desk"
          introText="If you have questions, concerns, or requests regarding this Privacy Policy or your personal data, please reach out to us:"
        />
      </PolicySection>
    </PolicyPageShell>
  );
}
