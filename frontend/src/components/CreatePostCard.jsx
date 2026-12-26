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
import CloseIcon from '@mui/icons-material/Close';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import SendIcon from '@mui/icons-material/Send';
import api from '../api/client';

const MAX_IMAGE_SIZE = 1 * 1024 * 1024; // 1 MB

export default function CreatePostCard({
  onPostCreated,
  inputRef,
  tab = 'all',
  onTabChange,
}) {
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
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          spacing={1}
          sx={{ mb: 1.5 }}
        >
          <Typography variant="subtitle1" fontWeight={700}>
            Create Post
          </Typography>

          {onTabChange && (
            <Stack
              direction="row"
              spacing={0.5}
              sx={{
                p: 0.4,
                borderRadius: 999,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.default',
              }}
            >
              {[
                { id: 'all', label: 'All Posts' },
                { id: 'mine', label: 'My Posts' },
              ].map((item) => {
                const active = tab === item.id;
                return (
                  <Button
                    key={item.id}
                    size="small"
                    onClick={() => onTabChange(item.id)}
                    sx={{
                      minHeight: 34,
                      px: 1.5,
                      borderRadius: 999,
                      textTransform: 'none',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: active ? 'text.primary' : 'text.secondary',
                      bgcolor: active ? 'rgba(25, 118, 255, 0.22)' : 'transparent',
                      border: active ? '1px solid' : '1px solid transparent',
                      borderColor: active ? 'primary.main' : 'transparent',
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Stack>
          )}
        </Stack>

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            inputRef={inputRef}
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
                  bgcolor: 'rgba(0,0,0,0.65)',
                  color: '#fff',
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.85)' },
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
              <IconButton
                color="primary"
                onClick={() => fileInputRef.current?.click()}
                disabled={submitting}
                aria-label="Add photo (max 1 MB)"
              >
                <PhotoCameraOutlinedIcon />
              </IconButton>
              <Typography variant="caption" color="text.secondary">
                {imageFile ? imageFile.name : `${text.length}/2000`}
              </Typography>
            </Stack>

            <Button
              type="submit"
              variant="outlined"
              endIcon={<SendIcon fontSize="small" />}
              disabled={submitting}
              sx={{
                borderRadius: 999,
                px: 2.5,
                textTransform: 'none',
                fontWeight: 600,
                color: 'text.primary',
                borderColor: 'divider',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'rgba(25, 118, 255, 0.14)',
                },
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
