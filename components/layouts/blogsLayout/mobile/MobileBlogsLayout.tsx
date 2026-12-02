'use client';

import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  IconButton,
  InputAdornment,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import React, { useMemo, useState } from 'react';

import ListingBackButton from '@/components/widgets/ListingBackButton';
import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import {
  getBlogAuthorName,
  getBlogCategoryTag,
  getBlogTitle,
} from '../blogUtils';
import MobileBlogCard from './MobileBlogCard';
import MobileFeaturedBlogCard from './MobileFeaturedBlogCard';

interface MobileBlogsLayoutProps {
  featuredBlog: any;
  otherBlogs: any[];
  loading: boolean;
}

const SKELETON_ITEMS = [1, 2, 3, 4];

const MobileBlogsLayout = ({
  featuredBlog,
  otherBlogs,
  loading,
}: MobileBlogsLayoutProps) => {
  const [searchQuery, setSearchQuery] = useState('');

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const matchesSearch = (blog: any) => {
    if (!trimmedQuery) return true;
    const title = getBlogTitle(blog).toLowerCase();
    const cat = getBlogCategoryTag(blog).toLowerCase();
    const author = getBlogAuthorName(blog).toLowerCase();
    return (
      title.includes(trimmedQuery) ||
      cat.includes(trimmedQuery) ||
      author.includes(trimmedQuery)
    );
  };

  const filteredFeatured = useMemo(
    () => (featuredBlog && matchesSearch(featuredBlog) ? featuredBlog : null),
    [featuredBlog, trimmedQuery],
  );

  const filteredOther = useMemo(
    () => otherBlogs.filter(matchesSearch),
    [otherBlogs, trimmedQuery],
  );

  const totalMatches = (filteredFeatured ? 1 : 0) + filteredOther.length;

  return (
    <Box
      sx={{
        bgcolor: COLORS.PRIMARY,
        minHeight: '100vh',
      }}
    >
      <ListingBackButton variant="mobile" title="Vedic Blogs & Guides" />

      <Box
        sx={{
          bgcolor: COLORS.BG_MAIN,
          borderTopLeftRadius: '24px',
          borderTopRightRadius: '24px',
          minHeight: 'calc(100vh - 58px)',
          pt: 2.25,
          pb: 8,
          px: 2,
        }}
      >
        {/* Search Bar */}
        <Box sx={{ mb: 2 }}>
          <TextField
            fullWidth
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search pooja vidhis, muhurat guides..."
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: COLORS.TEXT_DARK, fontSize: 22 }} />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery('')}
                    >
                      <CloseIcon
                        sx={{ fontSize: 18, color: COLORS.TEXT_MUTED }}
                      />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              },
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: COLORS.WHITE,
                borderRadius: '28px',
                height: '46px',
                fontFamily: FONTS.OUTFIT,
                fontSize: '14px',
                color: COLORS.TEXT_DARK,
                '& fieldset': { borderColor: COLORS.BORDER_LIGHT },
                '&:hover fieldset': { borderColor: COLORS.GOLD_MEDIUM },
                '&.Mui-focused fieldset': {
                  borderColor: COLORS.PRIMARY,
                  borderWidth: '1.5px',
                },
              },
              '& input::placeholder': {
                color: COLORS.TEXT_MUTED,
                opacity: 1,
              },
            }}
          />
        </Box>

        {/* Loading State */}
        {loading ? (
          <Stack spacing={1.75}>
            <Paper
              elevation={0}
              sx={{
                borderRadius: '18px',
                border: `1px solid ${COLORS.BORDER_LIGHT}`,
                overflow: 'hidden',
                bgcolor: COLORS.WHITE,
              }}
            >
              <Skeleton variant="rectangular" height={180} />
              <Box sx={{ p: 2 }}>
                <Skeleton variant="text" width="35%" height={16} />
                <Skeleton variant="text" width="85%" height={24} />
                <Skeleton variant="text" width="95%" height={16} />
              </Box>
            </Paper>
            {SKELETON_ITEMS.map((item) => (
              <Paper
                key={item}
                elevation={0}
                sx={{
                  p: 1.5,
                  borderRadius: '16px',
                  border: `1px solid ${COLORS.BORDER_LIGHT}`,
                  bgcolor: COLORS.WHITE,
                }}
              >
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                  <Skeleton
                    variant="rounded"
                    width={96}
                    height={102}
                    sx={{ borderRadius: '12px', flexShrink: 0 }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton variant="text" width="30%" height={14} />
                    <Skeleton variant="text" width="88%" height={22} />
                    <Skeleton variant="text" width="95%" height={16} />
                    <Skeleton variant="text" width="55%" height={14} sx={{ mt: 1 }} />
                  </Box>
                </Box>
              </Paper>
            ))}
          </Stack>
        ) : totalMatches === 0 ? (
          <Paper
            elevation={0}
            sx={{
              textAlign: 'center',
              py: 6,
              px: 2.5,
              borderRadius: '18px',
              bgcolor: COLORS.CREAM_LIGHT,
              border: `1px dashed ${COLORS.BORDER_LIGHT}`,
            }}
          >
            <MenuBookOutlinedIcon
              sx={{ fontSize: 34, color: COLORS.PRIMARY, mb: 1 }}
            />
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 700,
                fontSize: '16px',
                color: COLORS.TEXT_DARK,
                mb: 0.5,
              }}
            >
              No Articles Found
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontSize: '13px',
                color: COLORS.TEXT_MUTED,
              }}
            >
              {trimmedQuery
                ? `No blogs matched "${searchQuery}". Try another keyword.`
                : 'New sacred articles and guides will appear here soon.'}
            </Typography>
          </Paper>
        ) : (
          <Box>
            {/* Section Title */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                mb: 1.5,
              }}
            >
              <Typography
                component="h1"
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontWeight: 800,
                  fontSize: '20px',
                  color: COLORS.TEXT_DARK,
                }}
              >
                Vedic Wisdom & Guides
              </Typography>
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: '12px',
                  fontWeight: 600,
                  color: COLORS.TEXT_MUTED,
                }}
              >
                {totalMatches} {totalMatches === 1 ? 'article' : 'articles'}
              </Typography>
            </Box>

            {filteredFeatured && (
              <MobileFeaturedBlogCard blog={filteredFeatured} />
            )}

            <Stack spacing={1.5}>
              {filteredOther.map((blog, idx) => (
                <MobileBlogCard key={blog.id || idx} blog={blog} />
              ))}
            </Stack>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default React.memo(MobileBlogsLayout);
