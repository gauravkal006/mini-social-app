import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';

const PAGE_LIMIT = 5;

export default function FeedPage({ latestCreatedPost }) {
  const { user } = useAuth();
  const location = useLocation();
  const searchInputRef = useRef(null);
  const [posts, setPosts] = useState([]);
  const [discoverUsers, setDiscoverUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchPosts = useCallback(
    async (targetPage, append = false, activeTab = tab) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const params = { page: targetPage, limit: PAGE_LIMIT };
        if (activeTab === 'mine' && user?.username) {
          params.username = user.username;
        } else if (activeTab === 'following' && user) {
          params.followingOnly = true;
        }

        const { data } = await api.get('/posts', { params });
        setPosts((prev) => {
          if (!append) return data.posts;
          const existingIds = new Set(prev.map((item) => item._id));
          const fresh = data.posts.filter((item) => !existingIds.has(item._id));
          return [...prev, ...fresh];
        });
        setPage(data.page);
        setHasMore(data.hasMore);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load feed');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [tab, user]
  );

  useEffect(() => {
    fetchPosts(1, false, tab);
  }, [fetchPosts, tab]);

  useEffect(() => {
    api
      .get('/users')
      .then(({ data }) => setDiscoverUsers(data.users || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (latestCreatedPost) {
      setPosts((prev) => {
        if (prev.some((p) => p._id === latestCreatedPost._id)) return prev;
        return [latestCreatedPost, ...prev];
      });
    }
  }, [latestCreatedPost]);

  useEffect(() => {
    if (location.search.includes('search=1')) {
      searchInputRef.current?.focus();
    }
  }, [location.search]);

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) =>
      prev.map((item) => (item._id === updatedPost._id ? updatedPost : item))
    );
  };

  const handlePostDeleted = (deletedId) => {
    setPosts((prev) => prev.filter((item) => item._id !== deletedId));
  };

  const basePosts = searchQuery.trim()
    ? posts.filter((post) => {
        const q = searchQuery.trim().toLowerCase();
        return (
          post.username?.toLowerCase().includes(q) ||
          post.text?.toLowerCase().includes(q)
        );
      })
    : posts;

  const filteredPosts =
    tab === 'liked'
      ? [...basePosts].sort(
          (a, b) => (b.likes?.length || 0) - (a.likes?.length || 0)
        )
      : tab === 'commented'
        ? [...basePosts].sort(
            (a, b) => (b.comments?.length || 0) - (a.comments?.length || 0)
          )
        : basePosts;

  return (
    <Container maxWidth="sm" sx={{ py: 3 }}>
      <Stack spacing={2.5}>
        <Stack direction="row" spacing={1} alignItems="center">
          <TextField
            inputRef={searchInputRef}
            fullWidth
            size="small"
            placeholder="Search users, posts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 999,
                bgcolor: 'background.paper',
              },
            }}
          />
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              border: '1px solid',
              borderColor: 'primary.main',
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <SearchIcon fontSize="small" />
          </Box>
        </Stack>

        {discoverUsers.length > 0 && (
          <Paper
            elevation={0}
            sx={{
              p: 1.5,
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              overflowX: 'auto',
            }}
          >
            <Stack direction="row" spacing={2}>
              {discoverUsers.map((person) => (
                <Stack
                  key={person._id || person.username}
                  component={RouterLink}
                  to={`/profile/${person.username}`}
                  alignItems="center"
                  spacing={0.5}
                  sx={{
                    textDecoration: 'none',
                    color: 'inherit',
                    minWidth: 64,
                  }}
                >
                  <Box
                    sx={{
                      p: 0.3,
                      borderRadius: '50%',
                      background:
                        'linear-gradient(135deg, #6C47FF 0%, #EC4899 100%)',
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 46,
                        height: 46,
                        bgcolor: 'background.paper',
                        color: 'primary.main',
                        fontWeight: 700,
                        border: '2px solid #fff',
                      }}
                    >
                      {person.username[0].toUpperCase()}
                    </Avatar>
                  </Box>
                  <Typography
                    variant="caption"
                    noWrap
                    sx={{ maxWidth: 64, fontWeight: 500 }}
                  >
                    @{person.username}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Paper>
        )}

        {!user && (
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
              Join the Social Feed
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1.5 }}>
              Sign up or log in to post, follow creators, like, and comment.
            </Typography>
            <Button
              component={RouterLink}
              to="/auth"
              variant="contained"
              size="small"
              sx={{ borderRadius: 999 }}
            >
              Login / Create Account
            </Button>
          </Paper>
        )}

        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
          {[
            { id: 'all', label: 'All Posts' },
            ...(user ? [{ id: 'following', label: 'Following' }] : []),
            ...(user ? [{ id: 'mine', label: 'My Posts' }] : []),
            { id: 'liked', label: 'Most Liked' },
            { id: 'commented', label: 'Most Commented' },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <Button
                key={item.id}
                size="small"
                onClick={() => setTab(item.id)}
                variant="outlined"
                sx={{
                  borderRadius: 999,
                  px: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                  bgcolor: active ? 'rgba(108, 71, 255, 0.12)' : 'background.paper',
                  borderColor: active ? 'primary.main' : 'divider',
                  color: active ? 'primary.main' : 'text.secondary',
                }}
              >
                {item.label}
              </Button>
            );
          })}
        </Stack>

        {error && <Alert severity="error">{error}</Alert>}

        {loading ? (
          <Stack spacing={2}>
            {[1, 2, 3].map((item) => (
              <Card
                key={item}
                elevation={0}
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 3,
                }}
              >
                <CardContent>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Skeleton variant="circular" width={40} height={40} />
                    <Box sx={{ flex: 1 }}>
                      <Skeleton variant="text" width="40%" height={20} />
                      <Skeleton variant="text" width="25%" height={16} />
                    </Box>
                  </Stack>
                  <Skeleton variant="text" sx={{ mt: 1.5 }} width="90%" />
                  <Skeleton
                    variant="rectangular"
                    height={160}
                    sx={{ mt: 1.5, borderRadius: 2 }}
                  />
                </CardContent>
              </Card>
            ))}
          </Stack>
        ) : filteredPosts.length === 0 ? (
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
              {searchQuery.trim()
                ? 'No matching posts found.'
                : tab === 'following'
                  ? 'Follow users above to see their posts here.'
                  : tab === 'mine'
                    ? 'You have not posted anything yet.'
                    : 'No posts yet. Be the first to post!'}
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            {filteredPosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onPostUpdated={handlePostUpdated}
                onPostDeleted={handlePostDeleted}
              />
            ))}
          </Stack>
        )}

        {hasMore && (
          <Box sx={{ textAlign: 'center', pt: 1 }}>
            <Button
              variant="outlined"
              onClick={() => fetchPosts(page + 1, true, tab)}
              disabled={loadingMore}
              sx={{ borderRadius: 999 }}
            >
              {loadingMore ? 'Loading...' : 'Load More Posts'}
            </Button>
          </Box>
        )}
      </Stack>
    </Container>
  );
}
