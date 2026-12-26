import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import CreatePostCard from '../components/CreatePostCard';
import PostCard from '../components/PostCard';

const PAGE_LIMIT = 10;

export default function FeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');

  const fetchPosts = useCallback(async (targetPage, append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const { data } = await api.get('/posts', {
        params: { page: targetPage, limit: PAGE_LIMIT },
      });
      setPosts((prev) => (append ? [...prev, ...data.posts] : data.posts));
      setPage(data.page);
      setHasMore(data.hasMore);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load feed');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(1, false);
  }, [fetchPosts]);

  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) =>
      prev.map((item) => (item._id === updatedPost._id ? updatedPost : item))
    );
  };

  const visiblePosts =
    tab === 'mine' && user
      ? posts.filter((post) => post.username === user.username)
      : posts;

  return (
    <Container maxWidth="sm" sx={{ py: 3 }}>
      <Stack spacing={2.5}>
        {user ? (
          <CreatePostCard onPostCreated={handlePostCreated} />
        ) : (
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              textAlign: 'center',
            }}
          >
            <Typography variant="subtitle1" fontWeight={700}>
              Join the TaskPlanet Social Feed
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1.5 }}>
              Sign up or log in to create posts, like updates, and leave comments.
            </Typography>
            <Button component={RouterLink} to="/auth" variant="contained" size="small">
              Login / Create Account
            </Button>
          </Paper>
        )}

        {user && (
          <Tabs
            value={tab}
            onChange={(_, value) => setTab(value)}
            variant="fullWidth"
            sx={{
              bgcolor: 'background.paper',
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Tab value="all" label="All Posts" />
            <Tab value="mine" label="My Posts" />
          </Tabs>
        )}

        {error && <Alert severity="error">{error}</Alert>}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress />
          </Box>
        ) : visiblePosts.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 4,
              textAlign: 'center',
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="body1" color="text.secondary">
              {tab === 'mine'
                ? 'You have not posted anything yet.'
                : 'No posts yet. Be the first to post!'}
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            {visiblePosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onPostUpdated={handlePostUpdated}
              />
            ))}
          </Stack>
        )}

        {hasMore && tab === 'all' && (
          <Box sx={{ textAlign: 'center', pt: 1 }}>
            <Button
              variant="outlined"
              onClick={() => fetchPosts(page + 1, true)}
              disabled={loadingMore}
            >
              {loadingMore ? 'Loading...' : 'Load More Posts'}
            </Button>
          </Box>
        )}
      </Stack>
    </Container>
  );
}
