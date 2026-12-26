import { useState } from 'react';
import {
  BottomNavigation,
  BottomNavigationAction,
  Box,
  CssBaseline,
  Dialog,
  DialogContent,
  DialogTitle,
  Fab,
  IconButton,
  Paper,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AddBoxOutlinedIcon from '@mui/icons-material/AddBoxOutlined';
import CloseIcon from '@mui/icons-material/Close';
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
import CreatePostCard from './components/CreatePostCard';
import Navbar from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import FeedPage from './pages/FeedPage';
import ProfilePage from './pages/ProfilePage';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#6C47FF',
    },
    secondary: {
      main: '#EC4899',
    },
    background: {
      default: '#F4F5F9',
      paper: '#FFFFFF',
    },
    divider: '#E5E7EB',
    text: {
      primary: '#111827',
      secondary: '#6B7280',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  shape: {
    borderRadius: 14,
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

function AppShell() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [createOpen, setCreateOpen] = useState(false);
  const [latestCreatedPost, setLatestCreatedPost] = useState(null);

  const isProfile =
    location.pathname.startsWith('/profile') || location.pathname === '/auth';
  const isSearch = location.pathname === '/' && location.search.includes('search=1');
  const navValue = isProfile ? 'profile' : isSearch ? 'search' : 'feed';

  const handleNavChange = (_, next) => {
    if (next === 'feed') {
      navigate('/');
    } else if (next === 'search') {
      navigate('/?search=1');
    } else if (next === 'create') {
      if (!user) {
        navigate('/auth');
      } else {
        setCreateOpen(true);
      }
    } else if (next === 'profile') {
      navigate(user ? `/profile/${user.username}` : '/auth');
    }
  };

  const handlePostCreated = (post) => {
    setLatestCreatedPost(post);
    if (location.pathname !== '/') {
      navigate('/');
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
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={<FeedPage latestCreatedPost={latestCreatedPost} />}
        />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/profile/:username" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pb: 0,
          }}
        >
          New Post
          <IconButton
            size="small"
            onClick={() => setCreateOpen(false)}
            aria-label="Close"
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <CreatePostCard
            onPostCreated={handlePostCreated}
            onClose={() => setCreateOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {user && (
        <Fab
          color="primary"
          aria-label="Create post"
          onClick={() => setCreateOpen(true)}
          sx={{
            position: 'fixed',
            bottom: 'calc(76px + env(safe-area-inset-bottom, 0px))',
            right: 16,
            zIndex: 11,
            boxShadow: '0 8px 24px rgba(108, 71, 255, 0.35)',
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
          <BottomNavigationAction label="Home" value="feed" icon={<HomeIcon />} />
          <BottomNavigationAction
            label="Search"
            value="search"
            icon={<SearchIcon />}
          />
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
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
