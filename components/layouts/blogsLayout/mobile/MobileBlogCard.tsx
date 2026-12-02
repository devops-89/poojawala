'use client';

import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { Box, Card, CardActionArea, Typography } from '@mui/material';
import NextLink from 'next/link';
import React from 'react';

import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import {
  formatBlogDate,
  getBlogCategoryTag,
  getBlogCover,
  getBlogReadTime,
  getBlogSnippet,
  getBlogTitle,
} from '../blogUtils';

interface MobileBlogCardProps {
  blog: any;
}

const MobileBlogCard = ({ blog }: MobileBlogCardProps) => {
  const title = getBlogTitle(blog);
  const category = getBlogCategoryTag(blog);
  const snippet = getBlogSnippet(blog, 85);
  const dateText = formatBlogDate(blog.publishedAt || blog.createdAt);
  const readTime = getBlogReadTime(blog);
  const cover = getBlogCover(blog);

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: '16px',
        bgcolor: COLORS.WHITE,
        border: `1px solid ${COLORS.BORDER_LIGHT}`,
        boxShadow: '0 2px 10px rgba(44, 24, 16, 0.04)',
        overflow: 'hidden',
      }}
    >
      <CardActionArea
        component={NextLink}
        href={`/blogs/${blog.id}`}
        sx={{
          p: 1.5,
          display: 'flex',
          alignItems: 'stretch',
          gap: 1.5,
        }}
      >
        {/* Thumbnail */}
        <Box
          component="img"
          src={cover}
          alt={title}
          sx={{
            width: 96,
            height: 102,
            borderRadius: '12px',
            objectFit: 'cover',
            flexShrink: 0,
            bgcolor: COLORS.CREAM_LIGHT,
          }}
        />

        {/* Content */}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <Box>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: '10px',
                fontWeight: 700,
                letterSpacing: '0.07em',
                color: COLORS.PRIMARY,
                textTransform: 'uppercase',
                mb: 0.3,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {category}
            </Typography>

            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: '15px',
                lineHeight: 1.25,
                color: COLORS.TEXT_DARK,
                mb: 0.4,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {title}
            </Typography>

            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: '12px',
                lineHeight: 1.4,
                color: COLORS.TEXT_MUTED,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {snippet}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mt: 0.75,
              color: COLORS.TEXT_MUTED,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.35 }}>
                <AccessTimeIcon sx={{ fontSize: 12 }} />
                <Typography sx={{ fontFamily: FONTS.OUTFIT, fontSize: '11px' }}>
                  {readTime} min
                </Typography>
              </Box>
              <Typography sx={{ fontFamily: FONTS.OUTFIT, fontSize: '11px' }}>
                · {dateText}
              </Typography>
            </Box>

            <ArrowForwardIosIcon
              sx={{ fontSize: 12, color: COLORS.PRIMARY, flexShrink: 0 }}
            />
          </Box>
        </Box>
      </CardActionArea>
    </Card>
  );
};

export default React.memo(MobileBlogCard);
