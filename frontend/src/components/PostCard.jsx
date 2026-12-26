import { useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Collapse,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import SendIcon from '@mui/icons-material/Send';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const formatTime = (isoDate) => {
  if (!isoDate) return '';
  return new Date(isoDate).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function PostCard({ post, onPostUpdated }) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [liking, setLiking] = useState(false);
  const [commenting, setCommenting] = useState(false);
  const [error, setError] = useState('');

  const likes = post.likes || [];
  const comments = post.comments || [];
  const isLiked = Boolean(user && likes.includes(user.username));

  const handleLike = async () => {
    if (!user) {
      setError('Please log in to like posts.');
      return;
    }
    if (liking) return;

    setError('');
    setLiking(true);

    // Optimistic update for instant UI feedback
    const optimisticLikes = isLiked
      ? likes.filter((name) => name !== user.username)
      : [...likes, user.username];
    onPostUpdated({ ...post, likes: optimisticLikes });

    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      onPostUpdated(data.post);
    } catch (err) {
      onPostUpdated(post);
      setError(err.response?.data?.message || 'Could not update like');
    } finally {
      setLiking(false);
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();
    if (!user) {
      setError('Please log in to comment.');
      return;
    }

    const trimmed = commentText.trim();
    if (!trimmed) return;

    setError('');
    setCommenting(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, {
        text: trimmed,
      });
      onPostUpdated(data.post);
      setCommentText('');
      setShowComments(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add comment');
    } finally {
      setCommenting(false);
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
      <CardContent sx={{ pb: 1.5 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
            {post.username?.[0]?.toUpperCase() || 'U'}
          </Avatar>
          <Box>
            <Typography variant="subtitle2" fontWeight={700}>
              @{post.username}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {formatTime(post.createdAt)}
            </Typography>
          </Box>
        </Stack>

        {post.text && (
          <Typography
            variant="body1"
            sx={{ mt: 1.5, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
          >
            {post.text}
          </Typography>
        )}

        {post.imageUrl && (
          <Box
            component="img"
            src={post.imageUrl}
            alt={`Post by ${post.username}`}
            sx={{
              mt: 1.5,
              width: '100%',
              maxHeight: 420,
              objectFit: 'cover',
              borderRadius: 2,
              display: 'block',
            }}
          />
        )}

        {likes.length > 0 && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', mt: 1.25 }}
          >
            Liked by {likes.slice(0, 3).map((u) => `@${u}`).join(', ')}
            {likes.length > 3 ? ` and ${likes.length - 3} more` : ''}
          </Typography>
        )}

        {error && (
          <Alert severity="warning" sx={{ mt: 1 }}>
            {error}
          </Alert>
        )}

        <Divider sx={{ my: 1.25 }} />

        <Stack direction="row" spacing={2} alignItems="center">
          <Button
            size="small"
            color={isLiked ? 'error' : 'inherit'}
            startIcon={
              isLiked ? (
                <FavoriteIcon fontSize="small" />
              ) : (
                <FavoriteBorderIcon fontSize="small" />
              )
            }
            onClick={handleLike}
          >
            {likes.length} {likes.length === 1 ? 'Like' : 'Likes'}
          </Button>

          <Button
            size="small"
            color="inherit"
            startIcon={<ChatBubbleOutlineIcon fontSize="small" />}
            onClick={() => setShowComments((prev) => !prev)}
          >
            {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
          </Button>
        </Stack>

        <Collapse in={showComments} unmountOnExit>
          <Box sx={{ mt: 1.5 }}>
            {user && (
              <Stack
                component="form"
                onSubmit={handleAddComment}
                direction="row"
                spacing={1}
                sx={{ mb: 1.5 }}
              >
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  disabled={commenting}
                />
                <IconButton
                  type="submit"
                  color="primary"
                  disabled={commenting || !commentText.trim()}
                  aria-label="Send comment"
                >
                  <SendIcon fontSize="small" />
                </IconButton>
              </Stack>
            )}

            {comments.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No comments yet. Be the first to comment!
              </Typography>
            ) : (
              <Stack spacing={1}>
                {comments.map((comment, idx) => (
                  <Box
                    key={comment._id || idx}
                    sx={{
                      bgcolor: 'action.hover',
                      px: 1.5,
                      py: 1,
                      borderRadius: 2,
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Typography variant="caption" fontWeight={700}>
                        @{comment.username}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatTime(comment.createdAt)}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ mt: 0.25 }}>
                      {comment.text}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
}
