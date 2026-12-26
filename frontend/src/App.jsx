import { useMemo, useRef, useState } from 'react';
import {
  BottomNavigation,
  BottomNavigationAction,
  Box,
  CssBaseline,
  Fab,
  Paper,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';
import PublicIcon from '@mui/icons-material/Public';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import Navbar from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import FeedPage from './pages/FeedPage';
import ProfilePage from './pages/ProfilePage';

const buildTheme = (mode) =>
  createTheme({
    palette:
      mode === 'light'
        ? {
            mode: 'light',
            primary: { main: '#1976ff' },
            secondary: { main: '#ec4899' },
            background: { default: '#f4f6f8', paper: '#ffffff' },
            divider: '#e2e8f0',
            text: { primary: '#0f172a', secondary: '#64748b' },
          }
        : {
            mode: 'dark',
            primary: { main: '#1976ff' },
            secondary: { main: '#ec4899' },
            background: { default: '#0a0f1f', paper: '#0f1629' },
            divider: '#1e293b',
            text: { primary: '#f8fafc', secondary: '#94a3b8' },
          },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiInputBase: {
        styleOverrides: {
          input: {
            fontSize: '1rem',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            minHeight: 44,
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            minWidth: 44,
            minHeight: 44,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            minHeight: 44,
          },
        },
      },
      MuiBottomNavigationAction: {
        styleOverrides: {
          root: {
            minWidth: 44,
            minHeight: 48,
          },
        },
      },
    },
  });

function AppShell({ mode, onToggleTheme }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const postInputRef = useRef(null);
  const [focusTick, setFocusTick] = useState(0);

  const isAccount =
    location.pathname === '/auth' || location.pathname.startsWith('/profile');
  const navValue = isAccount ? 'account' : 'social';

  const handleNavChange = (_, next) => {
    if (next === 'social') {
      navigate('/');
    } else {
      navigate(user ? `/profile/${user.username}` : '/auth');
    }
  };

  const handleFocusCreatePost = () => {
    if (location.pathname !== '/') {
      navigate('/');
    }
    setFocusTick((prev) => prev + 1);
    setTimeout(() => {
      postInputRef.current?.focus();
      postInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        pb: 'calc(76px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <Navbar mode={mode} onToggleTheme={onToggleTheme} />
      <Routes>
        <Route
          path="/"
          element={
            <FeedPage postInputRef={postInputRef} focusTick={focusTick} />
          }
        />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/profile/:username" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {user && (
        <Fab
          color="primary"
          aria-label="Create post"
          onClick={handleFocusCreatePost}
          sx={{
            position: 'fixed',
            bottom: 'calc(76px + env(safe-area-inset-bottom, 0px))',
            right: 16,
            zIndex: 11,
          }}
        >
          <AddIcon />
        </Fab>
      )}

      <Paper
        elevation={0}
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          pb: 'env(safe-area-inset-bottom, 0px)',
          borderTop: '1px solid',
          borderColor: 'divider',
          zIndex: 10,
        }}
      >
        <BottomNavigation
          showLabels
          value={navValue}
          onChange={handleNavChange}
          sx={{ maxWidth: 600, mx: 'auto', bgcolor: 'background.paper' }}
        >
          <BottomNavigationAction label="Social" value="social" icon={<PublicIcon />} />
          <BottomNavigationAction label="Account" value="account" icon={<PersonIcon />} />
        </BottomNavigation>
      </Paper>
    </Box>
  );
}

export default function App() {
  const [mode, setMode] = useState(
    () => localStorage.getItem('themeMode') || 'dark'
  );
  const theme = useMemo(() => buildTheme(mode), [mode]);

  const toggleTheme = () => {
    setMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('themeMode', next);
      return next;
    });
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <AppShell mode={mode} onToggleTheme={toggleTheme} />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
