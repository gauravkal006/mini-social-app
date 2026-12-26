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
          border: '1px solid',
          borderColor: isSignupOpen ? 'primary.main' : 'divider',
          borderRadius: 4,
          bgcolor: 'background.paper',
          transition: 'border-color 0.25s ease',
        }}
      >
        <Tooltip title={isSignupOpen ? 'Back to Login' : 'Create new account'}>
          <Fab
            size="medium"
            color="primary"
            onClick={toggleMode}
            aria-label={isSignupOpen ? 'Close sign up' : 'Open sign up'}
            sx={{
              position: 'absolute',
              top: -20,
              right: 20,
            }}
          >
            {isSignupOpen ? <CloseIcon /> : <AddIcon />}
          </Fab>
        </Tooltip>

        <CardContent sx={{ p: 3.5 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Box
              component="img"
              src="/logo-icon.png"
              alt="Connect Now"
              sx={{ width: 34, height: 34, borderRadius: 2, display: 'block' }}
            />
            <Typography variant="subtitle2" fontWeight={700}>
              Connect Now
            </Typography>
          </Stack>

          <Typography variant="h5" fontWeight={800} gutterBottom>
            {isSignupOpen ? 'Sign up for free' : 'Log in to Connect Now'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {isSignupOpen
              ? 'Create your account in seconds and join the feed.'
              : 'Sign in to post, like, and comment. Tap + to sign up.'}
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
                />

                {error && <Alert severity="error">{error}</Alert>}

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={submitting}
                  sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 700 }}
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
