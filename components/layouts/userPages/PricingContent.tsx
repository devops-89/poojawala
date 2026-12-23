"use client";

import NextLink from "next/link";
import {
  Box,
  Button,
  Grid,
  Link as MuiLink,
  Paper,
  Typography,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import PolicyPageShell, {
  PolicyContactBox,
  PolicySection,
  policyBodySx,
  policyListSx,
} from "./PolicyPageShell";

const pricingCategories = [
  {
    title: "Offline & Online Pooja Services",
    range: "Displayed per Pooja & Package Tier (INR ₹)",
    summary:
      "Each ritual (e.g., Satyanarayan Pooja, Griha Pravesh, Rudrabhishek, Maha Mrityunjaya Jaap, Navgraha Shanti) offers clear package tiers (such as Basic, Standard, and Premium) with transparent inclusions, duration, and Samagri options before booking.",
    href: "/services",
    cta: "Browse Pooja Services",
  },
  {
    title: "Pooja Samagri & Sacred Products",
    range: "Unit-Based Pricing in INR ₹ (Per Piece / Pack / Kg / Gram / Liter)",
    summary:
      "Authentic dhoop, pure ghee diyas, havan samagri, gangajal, and curated ritual kits carry clear upfront unit prices. Any applicable delivery fee is shown on the cart summary prior to payment.",
    href: "/products",
    cta: "Explore Pooja Products",
  },
  {
    title: "Vedic Astrology Consultations",
    range: "Per Consultation / Session Fee in INR ₹",
    summary:
      "Verified Vedic astrologers display their exact consultation rates upfront on their public profiles, including Kundali analysis, Muhurat selection, and spiritual guidance.",
    href: "/astrologers",
    cta: "View Astrologers",
  },
];

export default function PricingContent() {
  return (
    <PolicyPageShell
      title="Pricing Policy & Offerings"
      intro="1Pooja follows a transparent, upfront pricing model in Indian Rupees (INR ₹) across all Pooja bookings, Vedic Astrology consultations, and sacred Pooja Samagri products—with zero hidden charges."
    >
      <PolicySection title="1. Pricing Overview by Category">
        <Grid container spacing={2}>
          {pricingCategories.map((cat) => (
            <Grid size={{ xs: 12 }} key={cat.title}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, sm: 2.5 },
                  borderRadius: "14px",
                  border: "1px solid #F1E5D8",
                  bgcolor: "#FFFDF9",
                }}
              >
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 700,
                    color: "#1A0B05",
                    fontSize: { xs: "15.5px", sm: "17px" },
                    mb: 0.4,
                  }}
                >
                  {cat.title}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 600,
                    color: COLORS.PRIMARY,
                    fontSize: { xs: "13px", sm: "13.5px" },
                    mb: 1,
                  }}
                >
                  {cat.range}
                </Typography>
                <Typography sx={{ ...policyBodySx, mb: 1.5 }}>
                  {cat.summary}
                </Typography>
                <Button
                  component={NextLink}
                  href={cat.href}
                  size="small"
                  endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
                  sx={{
                    textTransform: "none",
                    fontFamily: FONTS.OUTFIT,
                    fontWeight: 600,
                    color: COLORS.PRIMARY,
                    p: 0,
                    "&:hover": {
                      bgcolor: "transparent",
                      textDecoration: "underline",
                    },
                  }}
                >
                  {cat.cta}
                </Button>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </PolicySection>

      <PolicySection title="2. Currency, Taxes & Final Checkout Amount">
        <Box component="ul" sx={policyListSx}>
          <li>
            <strong>Currency:</strong> All prices listed on 1Pooja are in{" "}
            <strong>Indian Rupees (INR / ₹)</strong>.
          </li>
          <li>
            <strong>Itemized Breakdown:</strong> Before payment confirmation,
            the checkout screen displays the exact base service/product price,
            selected package add-ons (such as Samagri), applicable GST/taxes,
            and shipping charges (if applicable).
          </li>
          <li>
            <strong>Dynamic Package Pricing:</strong> Offline pooja prices may
            vary by selected city/location, ritual duration, number of Pandits,
            and whether Pooja Samagri is included. Exact applicable pricing is
            always displayed once you select your package and city.
          </li>
        </Box>
      </PolicySection>

      <PolicySection title="3. Payment Methods & Price Changes">
        <Box component="ul" sx={policyListSx}>
          <li>
            We accept online payments via UPI, Credit Cards, Debit Cards, and
            Net Banking through PCI-DSS compliant payment gateways.
          </li>
          <li>
            1Pooja reserves the right to revise service package rates or product
            prices at any time; however, confirmed bookings and paid orders
            remain locked at the price accepted at checkout.
          </li>
          <li>
            For cancellations and refund timelines (
            <strong>5–7 working days</strong>), please review our{" "}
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

      <PolicySection
        title="4. Contact Us for Custom Quotes & Pricing Help"
        showDivider={false}
      >
        <PolicyContactBox
          teamName="1Pooja Support & Bookings Desk"
          introText="Need a custom quote for a corporate pooja, temple event, or bulk samagri order? Reach out to our team:"
        />
      </PolicySection>
    </PolicyPageShell>
  );
}
