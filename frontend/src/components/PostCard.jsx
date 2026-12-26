import { useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Collapse,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SendIcon from '@mui/icons-material/Send';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import { Link as RouterLink } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const cleanHandle = (name = '') => name.replace(/^@+/, '');

const formatTime = (isoDate) => {
  if (!isoDate) return '';
  const diffSec = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? '' : 's'} ago`;
  return new Date(isoDate).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function PostCard({ post, onPostUpdated, onPostDeleted }) {
  const { user, updateUser } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [likesOpen, setLikesOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [liking, setLiking] = useState(false);
  const [commenting, setCommenting] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const likes = post.likes || [];
  const comments = post.comments || [];
  const isLiked = Boolean(user && likes.includes(user.username));
  const isOwnPost = Boolean(user && user.username === post.username);
  const isFollowing = Boolean(user && (user.following || []).includes(post.username));

  const handleLike = async () => {
    if (!user) {
      setError('Please log in to like posts.');
      return;
    }
    if (liking) return;

    setError('');
    setLiking(true);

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

  const handleFollow = async () => {
    if (!user || isOwnPost || followBusy) return;
    setFollowBusy(true);
    try {
      const { data } = await api.post(`/users/${post.username}/follow`);
      updateUser({ ...user, following: data.following });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update follow');
    } finally {
      setFollowBusy(false);
    }
  };

  const handleDelete = async () => {
    setMenuAnchor(null);
    try {
      await api.delete(`/posts/${post._id}`);
      onPostDeleted?.(post._id);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete post');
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

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/profile/${post.username}`;
    const shareData = {
      title: `@${post.username}`,
      text: post.text || `Check out @${post.username}'s post`,
      url: shareUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard?.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <Card
      elevation={0}
      sx={{
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        boxShadow: (theme) =>
          theme.palette.mode === 'light'
            ? '0 2px 10px rgba(15, 23, 42, 0.05)'
            : '0 4px 16px rgba(0, 0, 0, 0.25)',
      }}
    >
      <CardContent sx={{ px: 2, pt: 1.5, '&:last-child': { pb: 1 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
          <Stack
            component={RouterLink}
            to={`/profile/${post.username}`}
            direction="row"
            spacing={1.25}
            alignItems="center"
            sx={{ textDecoration: 'none', color: 'inherit', minWidth: 0 }}
          >
            <Avatar
              sx={{
                bgcolor: 'primary.main',
                color: '#fff',
                width: 36,
                height: 36,
                fontSize: 15,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {cleanHandle(post.username)?.[0]?.toUpperCase() || 'U'}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2" fontWeight={700} noWrap>
                {cleanHandle(post.username)}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" noWrap>
                @{cleanHandle(post.username)} · {formatTime(post.createdAt)}
              </Typography>
            </Box>
          </Stack>

          {isOwnPost ? (
            <>
              <IconButton
                size="small"
                onClick={(e) => setMenuAnchor(e.currentTarget)}
                aria-label="Post options"
                sx={{ color: 'text.secondary' }}
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
              <Menu
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={() => setMenuAnchor(null)}
              >
                <MenuItem onClick={handleDelete}>Delete</MenuItem>
              </Menu>
            </>
          ) : (
            user && (
              <Button
                size="small"
                variant="outlined"
                onClick={handleFollow}
                disabled={followBusy}
                sx={{
                  borderRadius: 999,
                  px: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                  flexShrink: 0,
                  borderColor: 'primary.main',
                  color: isFollowing ? 'text.secondary' : 'primary.main',
                }}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </Button>
            )
          )}
        </Stack>

        {post.text && (
          <Typography
            variant="body2"
            sx={{ mt: 1, fontSize: '0.95rem', lineHeight: 1.45, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
          >
            {post.text}
          </Typography>
        )}

        {post.imageUrl && (
          <Box
            component="img"
            src={post.imageUrl}
            alt={`Post by ${cleanHandle(post.username)}`}
            sx={{
              mt: 1,
              width: '100%',
              maxHeight: 300,
              objectFit: 'cover',
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              display: 'block',
            }}
          />
        )}

        {likes.length > 0 && (
          <Typography
            variant="caption"
            color="text.secondary"
            onClick={() => setLikesOpen(true)}
            sx={{
              display: 'inline-block',
              mt: 0.75,
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            Liked by {likes.slice(0, 3).map((u) => `@${cleanHandle(u)}`).join(', ')}
            {likes.length > 3 ? ` and ${likes.length - 3} more` : ''}
          </Typography>
        )}

        {error && (
          <Alert severity="warning" sx={{ mt: 1 }}>
            {error}
          </Alert>
        )}

        <Divider sx={{ my: 0.75 }} />

        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={0.5}>
          <Button
            size="small"
            color={isLiked ? 'secondary' : 'inherit'}
            className={`like-btn-animated ${isLiked ? 'is-liked' : ''}`}
            startIcon={
              isLiked ? (
                <FavoriteIcon fontSize="small" className="like-heart-icon" />
              ) : (
                <FavoriteBorderIcon fontSize="small" className="like-heart-icon" />
              )
            }
            onClick={handleLike}
            sx={{
              borderRadius: 999,
              px: 1.25,
              minWidth: 0,
              bgcolor: isLiked ? 'rgba(236, 72, 153, 0.12)' : 'transparent',
            }}
          >
            {likes.length}
          </Button>

          <Button
            size="small"
            color="inherit"
            startIcon={<ChatBubbleOutlineIcon fontSize="small" />}
            onClick={() => setShowComments((prev) => !prev)}
            sx={{ borderRadius: 999, px: 1.25, minWidth: 0 }}
          >
            {comments.length}
          </Button>

          <Button
            size="small"
            color="inherit"
            startIcon={<ShareOutlinedIcon fontSize="small" />}
            onClick={handleShare}
            sx={{ borderRadius: 999, px: 1.25, minWidth: 0, textTransform: 'none' }}
          >
            {copied ? 'Copied' : 'Share'}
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
                  slotProps={{ htmlInput: { maxLength: 500 } }}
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
                      <Typography
                        component={RouterLink}
                        to={`/profile/${comment.username}`}
                        variant="caption"
                        fontWeight={700}
                        sx={{ color: 'inherit', textDecoration: 'none' }}
                      >
                        @{cleanHandle(comment.username)}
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

      <Dialog open={likesOpen} onClose={() => setLikesOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Liked by</DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          <List dense>
            {likes.map((name) => (
              <ListItemButton
                key={name}
                component={RouterLink}
                to={`/profile/${name}`}
                onClick={() => setLikesOpen(false)}
              >
                <ListItemText primary={`@${cleanHandle(name)}`} />
              </ListItemButton>
            ))}
          </List>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
