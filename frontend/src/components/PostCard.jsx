import { useState } from 'react';
import axios from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function PostCard({ post, onDelete }) {
  const { user, token } = useAuth();
  const [likes, setLikes] = useState(post.likes || []);
  const [comments, setComments] = useState(post.comments || []);
  const [comment, setComment] = useState('');
  const [showComments, setShowComments] = useState(false);

  const config = { headers: { Authorization: `Bearer ${token}` } };
  const isLiked = user && likes.includes(user.id);

  const handleLike = async () => {
    const res = await axios.put(`/posts/${post._id}/like`, {}, config);
    setLikes(res.data.liked
      ? [...likes, user.id]
      : likes.filter(id => id !== user.id)
    );
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    const res = await axios.post(`/posts/${post._id}/comment`, { text: comment }, config);
    setComments(res.data);
    setComment('');
  };

  const handleDelete = async () => {
    await axios.delete(`/posts/${post._id}`, config);
    onDelete(post._id);
  };

  return (
    <div className="post-card">
      <div className="post-header">
        <Link to={`/profile/${post.user._id}`} className="post-user">
          <div className="avatar">{post.user.username[0].toUpperCase()}</div>
          <span>{post.user.username}</span>
        </Link>
        {user && user.id === post.user._id && (
          <button onClick={handleDelete} className="delete-post-btn">🗑</button>
        )}
      </div>

      {post.image && <img src={post.image} alt="post" className="post-image" />}
      {post.caption && <p className="post-caption">{post.caption}</p>}

      <div className="post-actions">
        <button onClick={handleLike} className={`like-btn ${isLiked ? 'liked' : ''}`}>
          {isLiked ? '❤️' : '🤍'} {likes.length}
        </button>
        <button onClick={() => setShowComments(!showComments)} className="comment-toggle">
          💬 {comments.length}
        </button>
        <span className="post-time">{new Date(post.createdAt).toLocaleDateString()}</span>
      </div>

      {showComments && (
        <div className="comments-section">
          {comments.map((c, i) => (
            <div key={i} className="comment">
              <strong>{c.user?.username}</strong> {c.text}
            </div>
          ))}
          {user && (
            <form onSubmit={handleComment} className="comment-form">
              <input
                type="text"
                placeholder="Add a comment..."
                value={comment}
                onChange={e => setComment(e.target.value)}
              />
              <button type="submit">Post</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}