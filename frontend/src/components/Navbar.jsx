import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import ForumIcon from '@mui/icons-material/Forum';
import LogoutIcon from '@mui/icons-material/Logout';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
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
        bgcolor: 'background.paper',
        color: 'text.primary',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="sm">
        <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
          <Stack
            component={RouterLink}
            to="/"
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ textDecoration: 'none', color: 'inherit' }}
          >
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ForumIcon fontSize="small" />
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={700} lineHeight={1.1}>
                TaskPlanet Social
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Community Feed
              </Typography>
            </Box>
          </Stack>

          {user ? (
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Stack direction="row" spacing={1} alignItems="center">
                <Avatar
                  sx={{
                    width: 30,
                    height: 30,
                    bgcolor: 'primary.main',
                    fontSize: 14,
                  }}
                >
                  {user.username[0].toUpperCase()}
                </Avatar>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{ display: { xs: 'none', sm: 'block' } }}
                >
                  @{user.username}
                </Typography>
              </Stack>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                startIcon={<LogoutIcon fontSize="small" />}
                onClick={handleLogout}
              >
                Logout
              </Button>
            </Stack>
          ) : (
            <Button
              component={RouterLink}
              to="/auth"
              variant="contained"
              size="small"
            >
              Login / Sign Up
            </Button>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
