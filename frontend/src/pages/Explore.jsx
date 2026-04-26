import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';
import PostCard from '../components/PostCard';

export default function Explore() {
  const { token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState([]);
  const navigate = useState(null);

  useEffect(() => {
    axios.get('/posts/explore', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setPosts(res.data));
  }, []);

  const handleSearch = async (e) => {
    setSearch(e.target.value);
    if (e.target.value.trim()) {
      const res = await axios.get(`/users/search/${e.target.value}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } else {
      setUsers([]);
    }
  };

  const handleDelete = (id) => setPosts(posts.filter(p => p._id !== id));

  return (
    <div className="feed-container">
      <div className="feed-main">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Search users..."
            value={search}
            onChange={handleSearch}
          />
          {users.length > 0 && (
            <div className="search-results">
              {users.map(u => (
                <a key={u._id} href={`/profile/${u._id}`} className="search-user">
                  <div className="avatar small">{u.username[0].toUpperCase()}</div>
                  <span>{u.username}</span>
                </a>
              ))}
            </div>
          )}
        </div>
        <h3 style={{margin: '1rem 0'}}>🌍 Explore</h3>
        {posts.map(post => (
          <PostCard key={post._id} post={post} onDelete={handleDelete} />
        ))}
      </div>
    </div>
  );
}