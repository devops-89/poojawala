import { createTheme } from '@mui/material/styles';
import { COLORS } from '@/utils/enums';
import { FONTS } from '@/utils/fonts';

const theme = createTheme({
  palette: {
    primary: {
      main: COLORS.BRAND_ORANGE,
    },
    background: {
      default: COLORS.BG_CREAM,
    }
  },
  typography: {
    fontFamily: FONTS.THEME_DEFAULT,
    h1: {
      fontFamily: FONTS.OUTFIT,
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontFamily: FONTS.OUTFIT,
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h3: {
      fontFamily: FONTS.OUTFIT,
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h4: {
      fontFamily: FONTS.OUTFIT,
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h5: {
      fontFamily: FONTS.OUTFIT,
      fontWeight: 700,
    },
    h6: {
      fontFamily: FONTS.OUTFIT,
      fontWeight: 700,
    },
    body1: {
      fontFamily: FONTS.PRIMARY,
    },
    body2: {
      fontFamily: FONTS.PRIMARY,
    },
    button: {
      fontFamily: FONTS.PRIMARY,
      textTransform: 'none',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        'input[type=number]::-webkit-outer-spin-button, input[type=number]::-webkit-inner-spin-button': {
          WebkitAppearance: 'none !important',
          margin: 0,
        },
        'input[type=number]': {
          MozAppearance: 'textfield !important',
          appearance: 'textfield !important',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        slotProps: {
          htmlInput: {
            min: 0,
            onWheel: (e: any) => {
              if (e.target && e.target.type === "number") {
                e.target.blur();
              }
            },
          },
        },
      },
    },
    MuiModal: {
      defaultProps: {
        disableScrollLock: false,
      },
    },
    MuiDialog: {
      defaultProps: {
        disableScrollLock: false,
      },
    },
    MuiMenu: {
      defaultProps: {
        disableScrollLock: true,
      },
    },
    MuiPopover: {
      defaultProps: {
        disableScrollLock: true,
      },
    },
    MuiDrawer: {
      defaultProps: {
        ModalProps: {
          disableScrollLock: false,
        },
      },
    },
    MuiSelect: {
      defaultProps: {
        MenuProps: {
          disableScrollLock: true,
          anchorOrigin: {
            vertical: 'bottom',
            horizontal: 'left',
          },
          transformOrigin: {
            vertical: 'top',
            horizontal: 'left',
          },
          slotProps: {
            paper: {
              sx: {
                mt: 1,
                borderRadius: '12px',
                maxHeight: 280,
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.08)',
              },
            },
          },
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontFamily: FONTS.OUTFIT,
          fontSize: '13px',
          padding: '8px 14px',
          minHeight: '36px',
          borderRadius: '8px',
          margin: '2px 4px',
          color: '#1e293b',
          transition: 'all 0.15s ease',
          '&:hover': {
            backgroundColor: '#FAF4EE',
            color: COLORS.PRIMARY,
          },
          '&.Mui-selected, &.Mui-selected:hover': {
            backgroundColor: '#FFF0E6 !important',
            color: `${COLORS.PRIMARY} !important`,
            fontWeight: 600,
          },
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        paper: {
          borderRadius: '12px',
          border: '1px solid #EFEAE3',
          boxShadow: '0 8px 24px rgba(44, 24, 16, 0.1)',
          marginTop: '4px',
        },
        listbox: {
          padding: '4px',
          maxHeight: '260px',
          '& .MuiAutocomplete-option': {
            fontFamily: FONTS.OUTFIT,
            fontSize: '13px',
            fontWeight: 500,
            padding: '7px 12px',
            minHeight: '36px',
            color: '#1e293b',
            borderRadius: '8px',
            margin: '2px 4px',
            transition: 'all 0.15s ease',
            '&:hover, &.Mui-focused': {
              backgroundColor: '#FAF4EE !important',
              color: `${COLORS.PRIMARY} !important`,
            },
            '&[aria-selected="true"], &[aria-selected="true"].Mui-focused': {
              backgroundColor: '#FFF0E6 !important',
              color: `${COLORS.PRIMARY} !important`,
              fontWeight: 600,
            },
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: '30px',
        },
      },
      variants: [
        {
          props: { variant: 'contained', color: 'primary' },
          style: {
            background: COLORS.BRAND_ORANGE,
            color: COLORS.WHITE,
            '&:hover': {
              boxShadow: `0 8px 24px ${COLORS.PRIMARY_SHADOW}`,
              transform: 'translateY(-2px)',
            },
            transition: 'all 0.3s ease',
          },
        },
        {
          props: { variant: 'outlined', color: 'primary' },
          style: {
            borderColor: COLORS.LIGHT_BORDER,
            color: COLORS.BRAND_ORANGE,
            '&:hover': {
              borderColor: COLORS.BRAND_ORANGE,
              background: COLORS.LIGHT_BG_HOVER,
            }
          }
        }
      ]
    }
  }
});

export default theme;
