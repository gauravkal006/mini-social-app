import {
  BottomNavigation,
  BottomNavigationAction,
  Box,
  CssBaseline,
  Paper,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import PublicIcon from '@mui/icons-material/Public';
import PersonIcon from '@mui/icons-material/Person';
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
});

function BottomNav() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isProfile =
    location.pathname.startsWith('/profile') || location.pathname === '/auth';
  const value = isProfile ? 'profile' : 'feed';

  const handleChange = (_, next) => {
    if (next === 'feed') {
      navigate('/');
    } else {
      navigate(user ? `/profile/${user.username}` : '/auth');
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        borderTop: '1px solid',
        borderColor: 'divider',
        zIndex: 10,
      }}
    >
      <BottomNavigation
        showLabels
        value={value}
        onChange={handleChange}
        sx={{ maxWidth: 600, mx: 'auto', bgcolor: 'background.paper' }}
      >
        <BottomNavigationAction label="Social" value="feed" icon={<PublicIcon />} />
        <BottomNavigationAction
          label={user ? 'Profile' : 'Account'}
          value="profile"
          icon={<PersonIcon />}
        />
      </BottomNavigation>
    </Paper>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 8 }}>
            <Navbar />
            <Routes>
              <Route path="/" element={<FeedPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/profile/:username" element={<ProfilePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <BottomNav />
          </Box>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
