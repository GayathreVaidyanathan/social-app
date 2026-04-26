import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';
import PostCard from '../components/PostCard';
import CreatePost from '../components/CreatePost';
import { useNavigate } from 'react-router-dom';

export default function Feed() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    axios.get('/posts/feed', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setPosts(res.data));
  }, []);

  const handlePost = (newPost) => setPosts([newPost, ...posts]);
  const handleDelete = (id) => setPosts(posts.filter(p => p._id !== id));

  return (
    <div className="feed-container">
      <div className="feed-main">
        <CreatePost onPost={handlePost} />
        {posts.length === 0 && (
          <div className="empty-feed">
            <p>No posts yet! Follow some users or create your first post.</p>
          </div>
        )}
        {posts.map(post => (
          <PostCard key={post._id} post={post} onDelete={handleDelete} />
        ))}
      </div>
    </div>
  );
}