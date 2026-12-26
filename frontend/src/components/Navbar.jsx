import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  IconButton,
  Stack,
  Toolbar,
} from '@mui/material';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ mode = 'dark', onToggleTheme }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: 'background.default',
        color: 'text.primary',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="sm">
        <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
          <Box
            component={RouterLink}
            to="/"
            sx={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}
          >
            <Box
              component="img"
              src="/logo-full.png"
              alt="Connect Now"
              sx={{ height: 34, width: 'auto', display: 'block' }}
            />
          </Box>

          <Stack direction="row" spacing={0.5} alignItems="center">
            <IconButton
              color="inherit"
              onClick={onToggleTheme}
              aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {mode === 'dark' ? (
                <LightModeOutlinedIcon fontSize="small" />
              ) : (
                <DarkModeOutlinedIcon fontSize="small" />
              )}
            </IconButton>

            {user ? (
              <>
                <IconButton
                  component={RouterLink}
                  to={`/profile/${user.username}`}
                  aria-label="My profile"
                  sx={{ p: 0.5 }}
                >
                  <Avatar
                    sx={{
                      width: 34,
                      height: 34,
                      bgcolor: 'primary.main',
                      fontSize: 15,
                      fontWeight: 700,
                    }}
                  >
                    {user.username[0].toUpperCase()}
                  </Avatar>
                </IconButton>
                <IconButton
                  size="small"
                  color="inherit"
                  onClick={handleLogout}
                  aria-label="Logout"
                >
                  <LogoutIcon fontSize="small" />
                </IconButton>
              </>
            ) : (
              <Button
                component={RouterLink}
                to="/auth"
                variant="outlined"
                size="small"
                sx={{ borderRadius: 999, textTransform: 'none' }}
              >
                Login
              </Button>
            )}
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
