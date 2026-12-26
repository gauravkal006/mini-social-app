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
import AddBoxOutlinedIcon from '@mui/icons-material/AddBoxOutlined';
import HomeIcon from '@mui/icons-material/Home';
import PersonIcon from '@mui/icons-material/Person';
import SearchIcon from '@mui/icons-material/Search';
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
            background: { default: '#eef2ff', paper: '#f8fafc' },
            divider: '#cbd5e1',
            text: { primary: '#0f172a', secondary: '#475569' },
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
  const isSearch = location.pathname === '/' && location.search.includes('search=1');
  const navValue = isAccount ? 'profile' : isSearch ? 'search' : 'home';

  const handleFocusCreatePost = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (location.pathname !== '/') {
      navigate('/');
    }
    setFocusTick((prev) => prev + 1);
    setTimeout(() => {
      postInputRef.current?.focus();
      postInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleNavChange = (_, next) => {
    if (next === 'home') {
      navigate('/');
    } else if (next === 'search') {
      navigate('/?search=1');
    } else if (next === 'create') {
      handleFocusCreatePost();
    } else if (next === 'profile') {
      navigate(user ? `/profile/${user.username}` : '/auth');
    }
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
          <BottomNavigationAction label="Home" value="home" icon={<HomeIcon />} />
          <BottomNavigationAction label="Search" value="search" icon={<SearchIcon />} />
          <BottomNavigationAction
            label="Create"
            value="create"
            icon={<AddBoxOutlinedIcon color="primary" />}
          />
          <BottomNavigationAction
            label={user ? 'Profile' : 'Account'}
            value="profile"
            icon={<PersonIcon />}
          />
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
