import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';
import PostCard from '../components/PostCard';

export default function Profile() {
  const { id } = useParams();
  const { user, token, login } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ username: '', bio: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [activeTab, setActiveTab] = useState('posts');
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);

  const config = { headers: { Authorization: `Bearer ${token}` } };
  const isOwnProfile = user?.id === id;

  useEffect(() => {
    fetchProfile();
    fetchPosts();
  }, [id]);

  const fetchProfile = async () => {
    const res = await axios.get(`/users/${id}`, config);
    setProfile(res.data);
    setIsFollowing(res.data.followers.includes(user?.id));
    setEditForm({ username: res.data.username, bio: res.data.bio || '' });
    setFollowers(res.data.followers);
    setFollowing(res.data.following);
  };

  const fetchPosts = async () => {
    const res = await axios.get(`/users/${id}/posts`, config);
    setPosts(res.data);
  };

  const handleFollow = async () => {
    const res = await axios.put(`/users/${id}/follow`, {}, config);
    setIsFollowing(res.data.following);
    setFollowers(prev =>
      res.data.following
        ? [...prev, user.id]
        : prev.filter(f => f !== user.id)
    );
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('username', editForm.username);
    formData.append('bio', editForm.bio);
    if (avatarFile) formData.append('avatar', avatarFile);

    const res = await axios.put('/users/update', formData, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
    });
    setProfile(res.data);
    login({ ...user, username: res.data.username }, token);
    setIsEditing(false);
    setAvatarFile(null);
    setAvatarPreview('');
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleDelete = (postId) => setPosts(posts.filter(p => p._id !== postId));

  if (!profile) return <div className="feed-container"><p>Loading...</p></div>;

  return (
    <div className="feed-container" style={{ maxWidth: '700px' }}>

      {/* Profile Card */}
      <div className="profile-card">
        <div style={{ position: 'relative' }}>
          {profile.avatar || avatarPreview ? (
            <img
              src={avatarPreview || profile.avatar}
              alt="avatar"
              className="profile-avatar-img"
            />
          ) : (
            <div className="profile-avatar">{profile.username[0].toUpperCase()}</div>
          )}
          {isOwnProfile && isEditing && (
            <label className="avatar-upload-label">
              📷
              <input type="file" accept="image/*" onChange={handleAvatarChange} hidden />
            </label>
          )}
        </div>

        <div className="profile-info">
          {isEditing ? (
            <form onSubmit={handleEditSubmit} className="edit-form">
              <input
                type="text"
                value={editForm.username}
                onChange={e => setEditForm({ ...editForm, username: e.target.value })}
                placeholder="Username"
              />
              <textarea
                value={editForm.bio}
                onChange={e => setEditForm({ ...editForm, bio: e.target.value })}
                placeholder="Write a bio..."
                rows={2}
              />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit">Save</button>
                <button type="button" onClick={() => setIsEditing(false)}
                  style={{ background: '#f0f0f0', color: '#333' }}>Cancel</button>
              </div>
            </form>
          ) : (
            <>
              <h2>{profile.username}</h2>
              <p style={{ color: '#666', margin: '0.3rem 0 1rem' }}>{profile.bio || 'No bio yet'}</p>
              <div className="profile-stats">
                <span><strong>{posts.length}</strong> posts</span>
                <span onClick={() => setActiveTab('followers')} style={{ cursor: 'pointer' }}>
                  <strong>{followers.length}</strong> followers
                </span>
                <span onClick={() => setActiveTab('following')} style={{ cursor: 'pointer' }}>
                  <strong>{following.length}</strong> following
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                {isOwnProfile ? (
                  <button onClick={() => setIsEditing(true)} className="edit-profile-btn">
                    ✏️ Edit Profile
                  </button>
                ) : (
                  <button onClick={handleFollow}
                    className={`follow-btn ${isFollowing ? 'following' : ''}`}>
                    {isFollowing ? 'Unfollow' : 'Follow'}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button onClick={() => setActiveTab('posts')}
          className={activeTab === 'posts' ? 'tab active' : 'tab'}>
          📸 Posts
        </button>
        <button onClick={() => setActiveTab('followers')}
          className={activeTab === 'followers' ? 'tab active' : 'tab'}>
          👥 Followers
        </button>
        <button onClick={() => setActiveTab('following')}
          className={activeTab === 'following' ? 'tab active' : 'tab'}>
          👣 Following
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'posts' && (
        <div className="feed-main">
          {posts.length === 0 && (
            <div className="empty-feed"><p>No posts yet!</p></div>
          )}
          {posts.map(post => (
            <PostCard key={post._id} post={post} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {activeTab === 'followers' && (
        <div className="user-list">
          {followers.length === 0 && <p style={{ color: '#999', textAlign: 'center', padding: '2rem' }}>No followers yet</p>}
          {followers.map(f => (
            <a key={f._id || f} href={`/profile/${f._id || f}`} className="user-list-item">
              <div className="avatar">{(f.username || '?')[0].toUpperCase()}</div>
              <span>{f.username || 'User'}</span>
            </a>
          ))}
        </div>
      )}

      {activeTab === 'following' && (
        <div className="user-list">
          {following.length === 0 && <p style={{ color: '#999', textAlign: 'center', padding: '2rem' }}>Not following anyone yet</p>}
          {following.map(f => (
            <a key={f._id || f} href={`/profile/${f._id || f}`} className="user-list-item">
              <div className="avatar">{(f.username || '?')[0].toUpperCase()}</div>
              <span>{f.username || 'User'}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}