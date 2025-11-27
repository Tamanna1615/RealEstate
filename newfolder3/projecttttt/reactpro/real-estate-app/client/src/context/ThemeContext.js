import React, { createContext, useState, useMemo, useContext, useEffect } from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';

// Create a context for the color mode
const ColorModeContext = createContext({ toggleColorMode: () => {} });

export function AppThemeProvider({ children }) {
  // Get the stored mode from localStorage or default to 'light'
  const getInitialMode = () => {
    try {
      const storedMode = localStorage.getItem('themeMode');
      return storedMode ? storedMode : 'light';
    } catch (e) {
      return 'light';
    }
  };

  const [mode, setMode] = useState(getInitialMode);

  // Save the mode to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('themeMode', mode);
    } catch (e) {
      console.error('Failed to save theme mode to localStorage', e);
    }
  }, [mode]);

  const colorMode = useMemo(
    () => ({
      toggleColorMode: () => {
        setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
      },
    }),
    [],
  );

  // Create the Material-UI theme based on the current mode
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          ...(mode === 'light'
            ? {
                // Stunning light theme with vibrant colors
                primary: { 
                  main: '#2563eb', 
                  light: '#3b82f6',
                  dark: '#1e40af',
                  contrastText: '#ffffff'
                },
                secondary: { 
                  main: '#ec4899', 
                  light: '#f472b6',
                  dark: '#db2777',
                  contrastText: '#ffffff'
                },
                success: { main: '#10b981' },
                warning: { main: '#f59e0b' },
                error: { main: '#ef4444' },
                info: { main: '#06b6d4' },
                background: { 
                  default: '#f8fafc', 
                  paper: '#ffffff' 
                },
                text: { 
                  primary: '#0f172a',
                  secondary: '#64748b'
                }
              }
            : {
                // Stunning dark theme
                primary: { 
                  main: '#60a5fa', 
                  light: '#93c5fd',
                  dark: '#3b82f6',
                  contrastText: '#0f172a'
                },
                secondary: { 
                  main: '#f472b6', 
                  light: '#f9a8d4',
                  dark: '#ec4899',
                  contrastText: '#0f172a'
                },
                success: { main: '#34d399' },
                warning: { main: '#fbbf24' },
                error: { main: '#f87171' },
                info: { main: '#22d3ee' },
                background: { 
                  default: '#0f172a', 
                  paper: '#1e293b' 
                },
                text: { 
                  primary: '#f1f5f9',
                  secondary: '#cbd5e1'
                }
              }),
        },
        typography: {
          fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
          h1: { fontWeight: 800, letterSpacing: '-0.02em' },
          h2: { fontWeight: 700, letterSpacing: '-0.01em' },
          h3: { fontWeight: 700 },
          h4: { fontWeight: 600 },
          h5: { fontWeight: 600 },
          h6: { fontWeight: 600 },
          button: { fontWeight: 600, textTransform: 'none' }
        },
        shape: {
          borderRadius: 12
        },
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: 8,
                padding: '10px 24px',
                fontSize: '0.95rem',
                boxShadow: 'none',
                '&:hover': {
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }
              }
            }
          },
          MuiCard: {
            styleOverrides: {
              root: {
                borderRadius: 16,
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                  transform: 'translateY(-2px)'
                }
              }
            }
          },
          MuiPaper: {
            styleOverrides: {
              root: {
                borderRadius: 12
              }
            }
          }
        }
      }),
    [mode],
  );

  return (
    <ColorModeContext.Provider value={colorMode}>
      <MuiThemeProvider theme={theme}>
        {/* CssBaseline kickstarts an elegant, consistent baseline to build upon. */}
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ColorModeContext.Provider>
  );
}

// Custom hook to use the color mode context
export const useColorMode = () => useContext(ColorModeContext);
