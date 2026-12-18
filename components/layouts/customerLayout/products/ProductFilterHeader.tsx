'use client';

import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  ClickAwayListener,
  InputAdornment,
  MenuItem,
  MenuList,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';

import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';
import { ProductCategory } from './types';

interface ProductFilterHeaderProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  categoriesList: ProductCategory[];
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
}

const ProductFilterHeader = ({
  searchTerm,
  onSearchChange,
  categoriesList,
  selectedCategory,
  onCategoryChange,
}: ProductFilterHeaderProps) => {
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);

  const selectedLabel =
    selectedCategory === 'ALL'
      ? 'All Categories'
      : categoriesList.find((c) => String(c.id) === selectedCategory)?.name ||
        'All Categories';

  const handleSelectCategory = (val: string) => {
    onCategoryChange(val);
    setCategoryDropdownOpen(false);
  };

  return (
    <Box
      id="customer-products-grid"
      sx={{
        mb: { xs: 2.5, md: 3.5 },
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'stretch', md: 'center' },
        gap: 2,
      }}
    >
      <Box>
        <Typography
          variant="h4"
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 800,
            color: '#2C1810',
            fontSize: { xs: '22px', sm: '26px', md: '30px' },
            mb: 0.5,
          }}
        >
          Sacred Pooja Items
        </Typography>

        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            color: '#7C6A60',
            fontSize: { xs: '13px', sm: '14px' },
          }}
        >
          Sourced directly, tested for purity, delivered to your doorstep.
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'flex',
          gap: 1.5,
          alignItems: 'center',
          flexDirection: { xs: 'column', sm: 'row' },
          width: { xs: '100%', md: 'auto' },
        }}
      >
        <ClickAwayListener onClickAway={() => setCategoryDropdownOpen(false)}>
          <Box
            sx={{
              position: 'relative',
              width: { xs: '100%', sm: 200 },
              minWidth: { xs: '100%', sm: 200 },
            }}
          >
            <Box
              onClick={() => setCategoryDropdownOpen((prev) => !prev)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setCategoryDropdownOpen((prev) => !prev);
                }
              }}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                height: 40,
                px: 2,
                bgcolor: '#FFFFFF',
                borderRadius: '14px',
                border: `1.5px solid ${
                  categoryDropdownOpen ? COLORS.PRIMARY : '#EFE6D5'
                }`,
                cursor: 'pointer',
                userSelect: 'none',
                transition: 'all 0.2s ease',
                '&:hover': { borderColor: '#FFD4BC' },
              }}
            >
              <Typography
                sx={{
                  fontFamily: FONTS.OUTFIT,
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: '#2C1810',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  pr: 1,
                }}
              >
                {selectedLabel}
              </Typography>
              <KeyboardArrowDownIcon
                sx={{
                  color: COLORS.PRIMARY,
                  fontSize: 20,
                  transform: categoryDropdownOpen
                    ? 'rotate(180deg)'
                    : 'rotate(0deg)',
                  transition: 'transform 0.25s ease',
                  flexShrink: 0,
                }}
              />
            </Box>

            {categoryDropdownOpen && (
              <Paper
                elevation={0}
                sx={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  left: 0,
                  right: 0,
                  width: '100%',
                  maxHeight: 280,
                  overflowY: 'auto',
                  bgcolor: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1px solid #EFE6D5',
                  boxShadow: '0 10px 30px rgba(44, 24, 16, 0.12)',
                  zIndex: 1300,
                  p: 0.75,
                  scrollbarWidth: 'thin',
                }}
              >
                <MenuList disablePadding>
                  <MenuItem
                    onClick={() => handleSelectCategory('ALL')}
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontSize: '13.5px',
                      fontWeight: selectedCategory === 'ALL' ? 700 : 500,
                      bgcolor:
                        selectedCategory === 'ALL' ? '#FFF0E6' : 'transparent',
                      color:
                        selectedCategory === 'ALL' ? COLORS.PRIMARY : '#2C1810',
                      borderRadius: '10px',
                      py: 1,
                      px: 1.5,
                      mb: 0.25,
                      '&:hover': {
                        bgcolor:
                          selectedCategory === 'ALL' ? '#FFE2D1' : '#FAF7F4',
                      },
                    }}
                  >
                    All Categories
                  </MenuItem>
                  {categoriesList.map((cat) => {
                    const isSelected = selectedCategory === String(cat.id);
                    return (
                      <MenuItem
                        key={cat.id}
                        onClick={() => handleSelectCategory(String(cat.id))}
                        sx={{
                          fontFamily: FONTS.OUTFIT,
                          fontSize: '13.5px',
                          fontWeight: isSelected ? 700 : 500,
                          bgcolor: isSelected ? '#FFF0E6' : 'transparent',
                          color: isSelected ? COLORS.PRIMARY : '#2C1810',
                          borderRadius: '10px',
                          py: 1,
                          px: 1.5,
                          mb: 0.25,
                          '&:hover': {
                            bgcolor: isSelected ? '#FFE2D1' : '#FAF7F4',
                          },
                        }}
                      >
                        {cat.name}
                      </MenuItem>
                    );
                  })}
                </MenuList>
              </Paper>
            )}
          </Box>
        </ClickAwayListener>

        <TextField
          placeholder="Search sacred products..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          size="small"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: COLORS.PRIMARY, fontSize: 20 }} />
                </InputAdornment>
              ),
              sx: {
                fontFamily: FONTS.OUTFIT,
                fontSize: '13.5px',
                borderRadius: '14px',
                bgcolor: '#FFFFFF',
                '& fieldset': { borderColor: '#EFE6D5' },
                '&:hover fieldset': { borderColor: '#FFD4BC' },
                '&.Mui-focused fieldset': {
                  borderColor: `${COLORS.PRIMARY} !important`,
                },
              },
            },
          }}
          sx={{
            width: { xs: '100%', sm: 'auto', md: 240, lg: 260 },
            flex: { sm: 1, md: '0 0 auto' },
          }}
        />
      </Box>
    </Box>
  );
};

export default React.memo(ProductFilterHeader);
