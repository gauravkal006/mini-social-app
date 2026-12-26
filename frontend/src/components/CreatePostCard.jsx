import { useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import api from '../api/client';

const MAX_IMAGE_SIZE = 1 * 1024 * 1024; // 1 MB

export default function CreatePostCard({ onPostCreated, onClose }) {
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_SIZE) {
      if (fileInputRef.current) fileInputRef.current.value = '';
      setError('Image must be 1 MB or smaller.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError('');
  };

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed && !imageFile) {
      setError('Please enter text, choose an image, or both.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      if (trimmed) formData.append('text', trimmed);
      if (imageFile) formData.append('image', imageFile);

      const { data } = await api.post('/posts', formData);
      onPostCreated(data.post);
      setText('');
      clearImage();
      onClose?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
      }}
    >
      <CardContent>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          Create Post
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            multiline
            minRows={2}
            maxRows={5}
            variant="standard"
            placeholder="What's on your mind?"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError('');
            }}
            slotProps={{ htmlInput: { maxLength: 2000 } }}
            sx={{ mb: 1 }}
          />

          {previewUrl && (
            <Box sx={{ position: 'relative', mt: 1.5 }}>
              <Box
                component="img"
                src={previewUrl}
                alt="Selected upload preview"
                sx={{
                  width: '100%',
                  maxHeight: 280,
                  objectFit: 'cover',
                  borderRadius: 2,
                  display: 'block',
                }}
              />
              <IconButton
                size="small"
                onClick={clearImage}
                aria-label="Remove image"
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  bgcolor: 'rgba(0,0,0,0.6)',
                  color: '#fff',
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          )}

          {error && (
            <Alert severity="error" sx={{ mt: 1.5 }}>
              {error}
            </Alert>
          )}

          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mt: 1.5 }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                hidden
                onChange={handleFileChange}
              />
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddPhotoAlternateIcon />}
                onClick={() => fileInputRef.current?.click()}
                disabled={submitting}
              >
                {imageFile ? 'Change Photo' : 'Add Photo (max 1 MB)'}
              </Button>
              <Typography variant="caption" color="text.secondary">
                {text.length}/2000
              </Typography>
            </Stack>

            <Button
              type="submit"
              variant="outlined"
              size="small"
              endIcon={<SendIcon />}
              disabled={submitting}
              sx={{
                borderRadius: 999,
                px: 2.5,
                color: 'text.primary',
                borderColor: 'divider',
                '&:hover': { borderColor: 'primary.main', bgcolor: 'rgba(29, 111, 242, 0.12)' },
              }}
            >
              {submitting ? 'Posting...' : 'Post'}
            </Button>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}
