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

export default function ShippingPolicyContent() {
  return (
    <PolicyPageShell
      title="Shipping & Delivery Policy"
      intro="This Shipping & Delivery Policy explains dispatch timelines, minimum and maximum delivery durations for sacred pooja samagri products, and fulfillment schedules for offline and online pooja services on 1Pooja."
    >
      <PolicySection title="1. Order Processing & Dispatch (Physical Products)">
        <Typography sx={{ ...policyBodySx, mb: 1.2 }}>
          All orders for Pooja Samagri, Ritual Kits, Diyas, Dhoop, and sacred
          items placed on 1Pooja are carefully packed and handed over to trusted
          courier partners across India.
        </Typography>
        <Box component="ul" sx={policyListSx}>
          <li>
            <strong>Order Dispatch Time:</strong> Orders are processed and
            dispatched within{" "}
            <strong>{COMPANY_INFO.shippingDispatchDays}</strong> after payment
            confirmation (excluding Sundays and national/public holidays).
          </li>
          <li>
            <strong>Serviceable Locations:</strong> We ship across serviceable
            Indian pin codes through verified logistics partners.
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="2. Minimum & Maximum Delivery Timeline">
        <Typography sx={{ ...policyBodySx, mb: 1.2 }}>
          Estimated delivery timelines after order dispatch are as follows:
        </Typography>
        <Box component="ul" sx={policyListSx}>
          <li>
            <strong>Minimum Delivery Timeline:</strong>{" "}
            <strong>{COMPANY_INFO.shippingMinDays}</strong> for metro cities and
            major urban hubs (such as Delhi NCR, Mumbai, Bengaluru, Hyderabad,
            Pune, Jaipur, and Ahmedabad).
          </li>
          <li>
            <strong>Maximum Delivery Timeline:</strong>{" "}
            <strong>{COMPANY_INFO.shippingMaxDays}</strong> for Tier-2, Tier-3
            cities, and remote serviceable pin codes across India.
          </li>
          <li>
            <strong>Festival & Peak Seasons:</strong> During major Hindu
            festivals (e.g., Navratri, Diwali, Ganesh Chaturthi, Shravan), minor
            courier delays within the maximum timeline may occur; customers are
            notified promptly.
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="3. Shipping Charges">
        <Typography sx={policyBodySx}>
          Applicable shipping or handling charges (if any) are calculated based
          on order weight and delivery pin code and are displayed transparently
          on the cart/checkout summary prior to payment confirmation.
          Promotional free-shipping offers, when active, are clearly indicated
          at checkout.
        </Typography>
      </PolicySection>

      <PolicySection title="4. Fulfillment of Pooja & Astrology Services (Non-Physical)">
        <Box component="ul" sx={policyListSx}>
          <li>
            <strong>Online E-Poojas & Astrology Consultations:</strong> Booking
            confirmation is delivered immediately via your dashboard and
            registered email/phone upon payment. The live ceremony or
            consultation is fulfilled digitally at your selected date and time
            slot.
          </li>
          <li>
            <strong>Offline Home & Temple Poojas:</strong> Confirmed verified
            Purohits visit your specified venue address in India on the booked
            date and time slot. If your package includes Pooja Samagri, the
            Pandit brings or coordinates delivery prior to the ritual time.
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="5. Tracking & Delivery Assistance">
        <Typography sx={policyBodySx}>
          Once your product order is shipped, tracking updates can be viewed
          under{" "}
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
          </MuiLink>{" "}
          or via SMS/email alerts. If a shipment is delayed beyond the maximum
          timeline of <strong>{COMPANY_INFO.shippingMaxDays}</strong> or arrives
          damaged, please notify us within 48 hours so we can resolve or refund
          it per our{" "}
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
        </Typography>
      </PolicySection>

      <PolicySection
        title="6. Contact Us for Shipping Enquiries"
        showDivider={false}
      >
        <PolicyContactBox
          teamName="1Pooja Order Fulfillment & Support Desk"
          introText="If you have any questions regarding shipment status, delivery pin codes, or damaged deliveries, please reach out to us:"
        />
      </PolicySection>
    </PolicyPageShell>
  );
}
