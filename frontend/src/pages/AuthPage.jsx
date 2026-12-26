import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Fab,
  Fade,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import ForumIcon from '@mui/icons-material/Forum';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const [isSignupOpen, setIsSignupOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const toggleMode = () => {
    setIsSignupOpen((prev) => !prev);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isSignupOpen) {
        await signup(username, email, password);
      } else {
        await login(email, password);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ py: 6 }}>
      <Card
        elevation={0}
        sx={{
          position: 'relative',
          overflow: 'visible',
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: '0 14px 36px rgba(108, 71, 255, 0.12)',
          bgcolor: isSignupOpen ? 'primary.main' : 'background.paper',
          color: isSignupOpen ? 'primary.contrastText' : 'text.primary',
          transition: 'background-color 0.25s ease, color 0.25s ease',
        }}
      >
        <Tooltip title={isSignupOpen ? 'Back to Login' : 'Create new account'}>
          <Fab
            size="medium"
            color={isSignupOpen ? 'default' : 'primary'}
            onClick={toggleMode}
            aria-label={isSignupOpen ? 'Close sign up' : 'Open sign up'}
            sx={{
              position: 'absolute',
              top: -20,
              right: 20,
              boxShadow: '0 8px 20px rgba(108, 71, 255, 0.35)',
            }}
          >
            {isSignupOpen ? <CloseIcon /> : <AddIcon />}
          </Fab>
        </Tooltip>

        <CardContent sx={{ p: 3.5 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2,
                bgcolor: isSignupOpen ? 'rgba(255,255,255,0.2)' : 'primary.main',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ForumIcon fontSize="small" />
            </Box>
            <Typography variant="subtitle2" fontWeight={700} sx={{ opacity: 0.9 }}>
              Social
            </Typography>
          </Stack>

          <Typography variant="h5" fontWeight={800} gutterBottom>
            {isSignupOpen ? 'Sign up for free' : 'Log in to Social'}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              mb: 3,
              opacity: isSignupOpen ? 0.85 : 0.7,
            }}
          >
            {isSignupOpen
              ? 'Create your account in seconds and join the feed.'
              : 'Welcome back! Tap + anytime to create an account.'}
          </Typography>

          <Fade in key={isSignupOpen ? 'signup' : 'login'} timeout={220}>
            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={2}>
                {isSignupOpen && (
                  <TextField
                    label="Username"
                    required
                    fullWidth
                    size="small"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    sx={{
                      bgcolor: 'background.paper',
                      borderRadius: 2,
                    }}
                  />
                )}

                <TextField
                  label="Email"
                  type="email"
                  required
                  fullWidth
                  size="small"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  sx={{
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                  }}
                />

                <TextField
                  label="Password"
                  type="password"
                  required
                  fullWidth
                  size="small"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  helperText={isSignupOpen ? 'Minimum 6 characters' : ''}
                  FormHelperTextProps={{
                    sx: {
                      color: isSignupOpen ? 'rgba(255,255,255,0.85)' : 'text.secondary',
                      bgcolor: isSignupOpen ? 'primary.main' : 'transparent',
                      mx: 0,
                      pt: 0.5,
                    },
                  }}
                  sx={{
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                  }}
                />

                {error && <Alert severity="error">{error}</Alert>}

                <Button
                  type="submit"
                  variant={isSignupOpen ? 'contained' : 'contained'}
                  size="large"
                  fullWidth
                  disabled={submitting}
                  sx={{
                    borderRadius: 999,
                    py: 1.1,
                    fontWeight: 700,
                    textTransform: 'none',
                    bgcolor: isSignupOpen ? '#FFFFFF' : 'primary.main',
                    color: isSignupOpen ? 'primary.main' : '#FFFFFF',
                    '&:hover': {
                      bgcolor: isSignupOpen ? '#F3F4F6' : 'primary.dark',
                    },
                  }}
                >
                  {submitting
                    ? 'Please wait...'
                    : isSignupOpen
                      ? 'Sign Up'
                      : 'Sign In'}
                </Button>
              </Stack>
            </Box>
          </Fade>
        </CardContent>
      </Card>
    </Container>
  );
}
