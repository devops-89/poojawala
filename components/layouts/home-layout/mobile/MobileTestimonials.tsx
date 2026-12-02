"use client";

import { getAllReviewsAPI } from "@/api/userControllers";
import EmptyStateCard from "@/components/widgets/EmptyStateCard";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import StarIcon from "@mui/icons-material/Star";
import { Avatar, Box, Skeleton, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import MobileSectionHeader from "./MobileSectionHeader";

interface ReviewItem {
  id: string | number;
  text: string;
  name: string;
  location: string;
  image: string;
  rating: number;
}

const MobileTestimonials = () => {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchReviews = async () => {
      try {
        const response = await getAllReviewsAPI("PUBLISHED");
        if (!isMounted) return;

        if (response?.success && Array.isArray(response?.data?.data)) {
          const mapped = response.data.data.map((item: any) => ({
            id: item.id,
            text: `"${item.customerReview}"`,
            name:
              `${item.customer?.firstName || ""} ${item.customer?.lastName || ""}`.trim() ||
              "Anonymous",
            location: item.purohit?.city || "India",
            image: item.customer?.profileImage || "/images/home/usericon.webp",
            rating: Math.round(parseFloat(item.customerRating || "5")),
          }));
          setReviews(mapped);
        } else {
          setReviews([]);
        }
      } catch (error) {
        console.error("Failed to fetch mobile reviews:", error);
        if (isMounted) setReviews([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchReviews();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <Box component="section" id="testimonials-section" sx={{ px: 2, pt: 4 }}>
      <MobileSectionHeader
        eyebrow="REVIEWS"
        title="What Families Say About Us"
        subtitle="Trust, tradition, and seamless booking experiences."
      />

      {loading ? (
        <Box sx={{ display: "flex", gap: 1.5, overflow: "hidden" }}>
          {[1, 2].map((item) => (
            <Skeleton
              key={item}
              variant="rounded"
              width={275}
              height={180}
              sx={{ flexShrink: 0, borderRadius: "20px" }}
            />
          ))}
        </Box>
      ) : reviews.length === 0 ? (
        <EmptyStateCard
          icon={<RateReviewOutlinedIcon sx={{ fontSize: 32 }} />}
          title="No Customer Reviews Yet"
          description="Be the first to share your sacred experience!"
          actionText="Book a Pooja"
          actionHref="/sign-in"
        />
      ) : (
        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            overflowX: "auto",
            pb: 1,
            scrollSnapType: "x mandatory",
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
          }}
        >
          {reviews.map((review) => (
            <Box
              key={review.id}
              sx={{
                flexShrink: 0,
                width: "275px",
                scrollSnapAlign: "start",
                p: 2,
                borderRadius: "20px",
                bgcolor: COLORS.WHITE,
                border: `1px solid ${COLORS.BORDER_LIGHT}`,
                boxShadow: "0 4px 16px rgba(44, 24, 16, 0.04)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 1.75,
              }}
            >
              <Box>
                <Box sx={{ display: "flex", gap: 0.4, mb: 1 }}>
                  {[...Array(5)].map((_, i) => (
                    <StarIcon
                      key={i}
                      sx={{
                        fontSize: 16,
                        color:
                          i < (review.rating || 5) ? "#FFCD29" : "#E2E8F0",
                      }}
                    />
                  ))}
                </Box>

                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: "13px",
                    fontWeight: 500,
                    color: COLORS.TEXT_DARK,
                    lineHeight: 1.5,
                    display: "-webkit-box",
                    WebkitLineClamp: 4,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {review.text}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                <Avatar
                  src={review.image}
                  alt={review.name}
                  sx={{ width: 40, height: 40 }}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      fontSize: "13.5px",
                      color: COLORS.TEXT_DARK,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {review.name}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: "11.5px",
                      color: COLORS.TEXT_MUTED,
                    }}
                  >
                    {review.location}
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default React.memo(MobileTestimonials);
