'use client';

import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import StarIcon from '@mui/icons-material/Star';
import { Box, Card, CardActionArea, Chip, Typography } from '@mui/material';
import NextLink from 'next/link';
import React from 'react';

import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import {
  formatBlogDate,
  getBlogAuthorName,
  getBlogCategoryTag,
  getBlogCover,
  getBlogReadTime,
  getBlogSnippet,
  getBlogTitle,
} from '../blogUtils';

interface MobileFeaturedBlogCardProps {
  blog: any;
}

const MobileFeaturedBlogCard = ({ blog }: MobileFeaturedBlogCardProps) => {
  if (!blog) return null;

  const title = getBlogTitle(blog);
  const category = getBlogCategoryTag(blog);
  const author = getBlogAuthorName(blog);
  const snippet = getBlogSnippet(blog, 130);
  const dateText = formatBlogDate(blog.publishedAt || blog.createdAt);
  const readTime = getBlogReadTime(blog);
  const cover = getBlogCover(blog);

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: '18px',
        bgcolor: COLORS.WHITE,
        border: `1.5px solid ${COLORS.BORDER_LIGHT}`,
        boxShadow: '0 6px 20px rgba(44, 24, 16, 0.06)',
        overflow: 'hidden',
        mb: 2.5,
      }}
    >
      <CardActionArea component={NextLink} href={`/blogs/${blog.id}`}>
        <Box sx={{ position: 'relative', width: '100%', height: 190 }}>
          <Box
            component="img"
            src={cover}
            alt={title}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 45%, rgba(15,23,42,0.45) 100%)',
            }}
          />
          <Chip
            icon={<StarIcon sx={{ fontSize: '13px !important', color: '#FFFFFF !important' }} />}
            label="FEATURED ARTICLE"
            size="small"
            sx={{
              position: 'absolute',
              top: 12,
              left: 12,
              bgcolor: COLORS.PRIMARY,
              color: COLORS.WHITE,
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: '10px',
              letterSpacing: '0.07em',
              height: 24,
              borderRadius: '8px',
            }}
          />
        </Box>

        <Box sx={{ p: 2 }}>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 700,
              fontSize: '10.5px',
              letterSpacing: '0.08em',
              color: COLORS.PRIMARY,
              textTransform: 'uppercase',
              mb: 0.5,
            }}
          >
            {category}
          </Typography>

          <Typography
            component="h2"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              fontSize: '18px',
              lineHeight: 1.28,
              color: COLORS.TEXT_DARK,
              mb: 0.75,
            }}
          >
            {title}
          </Typography>

          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: '13px',
              lineHeight: 1.5,
              color: COLORS.TEXT_MUTED,
              mb: 1.5,
            }}
          >
            {snippet}
          </Typography>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              pt: 1.25,
              borderTop: `1px solid ${COLORS.CREAM_SOFT}`,
              gap: 1,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                flexWrap: 'wrap',
                color: COLORS.TEXT_MUTED,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                <PersonOutlinedIcon sx={{ fontSize: 14 }} />
                <Typography
                  sx={{
                    fontFamily: FONTS.OUTFIT,
                    fontSize: '11.5px',
                    fontWeight: 600,
                    color: COLORS.TEXT_SECONDARY,
                  }}
                >
                  {author}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                <CalendarTodayIcon sx={{ fontSize: 12 }} />
                <Typography sx={{ fontFamily: FONTS.OUTFIT, fontSize: '11.5px' }}>
                  {dateText}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                <AccessTimeIcon sx={{ fontSize: 13 }} />
                <Typography sx={{ fontFamily: FONTS.OUTFIT, fontSize: '11.5px' }}>
                  {readTime}m
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.4,
                color: COLORS.PRIMARY,
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: '12px',
                flexShrink: 0,
              }}
            >
              Read
              <ArrowForwardIcon sx={{ fontSize: 14 }} />
            </Box>
          </Box>
        </Box>
      </CardActionArea>
    </Card>
  );
};

export default React.memo(MobileFeaturedBlogCard);
