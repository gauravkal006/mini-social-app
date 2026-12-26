import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  FormControlLabel,
  ImageList,
  ImageListItem,
  Paper,
  Skeleton,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import GridOnIcon from '@mui/icons-material/GridOn';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PublicIcon from '@mui/icons-material/Public';
import ViewAgendaOutlinedIcon from '@mui/icons-material/ViewAgendaOutlined';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';

const PAGE_LIMIT = 5;

export default function ProfilePage() {
  const { username } = useParams();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [bioDraft, setBioDraft] = useState('');
  const [privateDraft, setPrivateDraft] = useState(false);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [error, setError] = useState('');

  const loadProfileAndPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data: profileData } = await api.get(`/users/${username}`);
      const loadedProfile = profileData.user;
      setProfile(loadedProfile);
      setBioDraft(loadedProfile.bio || '');
      setPrivateDraft(Boolean(loadedProfile.isPrivate));

      if (loadedProfile.canViewPosts) {
        const { data: postsData } = await api.get('/posts', {
          params: { username, page: 1, limit: PAGE_LIMIT },
        });
        setPosts(postsData.posts);
        setPage(postsData.page);
        setHasMore(postsData.hasMore);
      } else {
        setPosts([]);
        setHasMore(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load profile');
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    loadProfileAndPosts();
  }, [loadProfileAndPosts]);

  const loadMorePosts = async () => {
    setLoadingMore(true);
    try {
      const { data } = await api.get('/posts', {
        params: { username, page: page + 1, limit: PAGE_LIMIT },
      });
      setPosts((prev) => {
        const seen = new Set(prev.map((p) => p._id));
        return [...prev, ...data.posts.filter((p) => !seen.has(p._id))];
      });
      setPage(data.page);
      setHasMore(data.hasMore);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load more posts');
    } finally {
      setLoadingMore(false);
    }
  };

  const handleToggleFollow = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setFollowBusy(true);
    try {
      const { data } = await api.post(`/users/${username}/follow`);
      setProfile((prev) => ({
        ...data.profile,
        postsCount: prev?.postsCount ?? 0,
      }));
      updateUser({ ...user, following: data.following });
      if (data.profile.canViewPosts && posts.length === 0) {
        loadProfileAndPosts();
      } else if (!data.profile.canViewPosts) {
        setPosts([]);
        setHasMore(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update follow');
    } finally {
      setFollowBusy(false);
    }
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const { data } = await api.patch('/users/me', {
        bio: bioDraft,
        isPrivate: privateDraft,
      });
      updateUser(data.user);
      setProfile((prev) => ({
        ...prev,
        bio: data.user.bio,
        isPrivate: data.user.isPrivate,
      }));
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) =>
      prev.map((item) => (item._id === updatedPost._id ? updatedPost : item))
    );
  };

  const handlePostDeleted = (deletedId) => {
    setPosts((prev) => prev.filter((item) => item._id !== deletedId));
    setProfile((prev) =>
      prev ? { ...prev, postsCount: Math.max((prev.postsCount || 1) - 1, 0) } : prev
    );
  };

  if (loading) {
    return (
      <Container maxWidth="sm" sx={{ py: 3 }}>
        <Stack spacing={2.5}>
          <Card
            elevation={0}
            sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4 }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Skeleton variant="circular" width={68} height={68} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width="50%" height={28} />
                  <Skeleton variant="text" width="80%" height={22} />
                </Box>
              </Stack>
            </CardContent>
          </Card>
          <Card
            elevation={0}
            sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}
          >
            <CardContent>
              <Skeleton variant="text" width="40%" />
              <Skeleton
                variant="rectangular"
                height={140}
                sx={{ mt: 1.5, borderRadius: 2 }}
              />
            </CardContent>
          </Card>
        </Stack>
      </Container>
    );
  }

  if (error && !profile) {
    return (
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: 3 }}>
      <Stack spacing={2.5}>
        {error && <Alert severity="error">{error}</Alert>}

        {profile && (
          <Card
            elevation={0}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 4,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" spacing={2.5} alignItems="center">
                <Box
                  sx={{
                    p: 0.4,
                    borderRadius: '50%',
                    background:
                      'linear-gradient(135deg, #6C47FF 0%, #EC4899 100%)',
                  }}
                >
                  <Avatar
                    sx={{
                      width: 68,
                      height: 68,
                      bgcolor: 'background.paper',
                      color: 'primary.main',
                      fontSize: 26,
                      fontWeight: 800,
                      border: '3px solid #fff',
                    }}
                  >
                    {profile.username[0].toUpperCase()}
                  </Avatar>
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    <Typography variant="h6" fontWeight={800}>
                      @{profile.username}
                    </Typography>
                    <Chip
                      size="small"
                      icon={
                        profile.isPrivate ? (
                          <LockOutlinedIcon fontSize="small" />
                        ) : (
                          <PublicIcon fontSize="small" />
                        )
                      }
                      label={profile.isPrivate ? 'Private' : 'Public'}
                      variant="outlined"
                    />
                  </Stack>

                  <Stack direction="row" spacing={3} sx={{ mt: 1.5 }}>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={800} lineHeight={1}>
                        {profile.postsCount ?? posts.length}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Posts
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={800} lineHeight={1}>
                        {profile.followers?.length || 0}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Followers
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={800} lineHeight={1}>
                        {profile.following?.length || 0}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Following
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
              </Stack>

              {profile.bio && !editing && (
                <Typography variant="body2" sx={{ mt: 2 }}>
                  {profile.bio}
                </Typography>
              )}

              <Box sx={{ mt: 2 }}>
                {profile.isOwnProfile ? (
                  editing ? (
                    <Stack component="form" onSubmit={handleSaveProfile} spacing={1.5}>
                      <TextField
                        label="Bio"
                        fullWidth
                        size="small"
                        multiline
                        minRows={2}
                        value={bioDraft}
                        onChange={(e) => setBioDraft(e.target.value)}
                        slotProps={{ htmlInput: { maxLength: 160 } }}
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={privateDraft}
                            onChange={(e) => setPrivateDraft(e.target.checked)}
                          />
                        }
                        label="Private account (only followers can view posts)"
                      />
                      <Stack direction="row" spacing={1}>
                        <Button
                          type="submit"
                          variant="contained"
                          size="small"
                          disabled={saving}
                          sx={{ borderRadius: 999 }}
                        >
                          {saving ? 'Saving...' : 'Save'}
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => setEditing(false)}
                          sx={{ borderRadius: 999 }}
                        >
                          Cancel
                        </Button>
                      </Stack>
                    </Stack>
                  ) : (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => setEditing(true)}
                      sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 600 }}
                    >
                      Edit Profile & Privacy
                    </Button>
                  )
                ) : (
                  <Button
                    size="small"
                    variant={profile.isFollowing ? 'outlined' : 'contained'}
                    onClick={handleToggleFollow}
                    disabled={followBusy}
                    sx={{ borderRadius: 999, px: 3, textTransform: 'none', fontWeight: 600 }}
                  >
                    {profile.isFollowing ? 'Following' : 'Follow'}
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        )}

        {profile && !profile.canViewPosts ? (
          <Paper
            elevation={0}
            sx={{
              p: 4,
              textAlign: 'center',
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <LockOutlinedIcon color="action" sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="subtitle1" fontWeight={700}>
              This account is private
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Follow @{profile.username} to see their posts.
            </Typography>
          </Paper>
        ) : posts.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 4,
              textAlign: 'center',
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="body1" color="text.secondary">
              No posts yet.
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            <Tabs
              value={viewMode}
              onChange={(_, next) => setViewMode(next)}
              variant="fullWidth"
              sx={{
                bgcolor: 'background.paper',
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Tab
                value="list"
                icon={<ViewAgendaOutlinedIcon fontSize="small" />}
                iconPosition="start"
                label="Feed"
              />
              <Tab
                value="grid"
                icon={<GridOnIcon fontSize="small" />}
                iconPosition="start"
                label="Photos"
              />
            </Tabs>

            {viewMode === 'grid' ? (
              posts.filter((p) => p.imageUrl).length === 0 ? (
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    borderRadius: 4,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    No photo posts yet.
                  </Typography>
                </Paper>
              ) : (
                <ImageList cols={3} gap={6}>
                  {posts
                    .filter((p) => p.imageUrl)
                    .map((post) => (
                      <ImageListItem key={post._id}>
                        <Box
                          component="img"
                          src={post.imageUrl}
                          alt={`Post by ${post.username}`}
                          onClick={() => setViewMode('list')}
                          sx={{
                            width: '100%',
                            aspectRatio: '1 / 1',
                            objectFit: 'cover',
                            borderRadius: 1.5,
                            cursor: 'pointer',
                          }}
                        />
                      </ImageListItem>
                    ))}
                </ImageList>
              )
            ) : (
              posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  onPostUpdated={handlePostUpdated}
                  onPostDeleted={handlePostDeleted}
                />
              ))
            )}
          </Stack>
        )}

        {hasMore && (
          <Box sx={{ textAlign: 'center', pt: 1 }}>
            <Button
              variant="outlined"
              onClick={loadMorePosts}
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
