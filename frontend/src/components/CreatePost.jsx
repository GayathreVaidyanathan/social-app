import { useState } from 'react';
import axios from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function CreatePost({ onPost }) {
  const { token } = useAuth();
  const [caption, setCaption] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImage = (e) => {
    const file = e.target.files[0];
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caption && !image) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('caption', caption);
    if (image) formData.append('image', image);

    const res = await axios.post('/posts', formData, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
    });
    onPost(res.data);
    setCaption('');
    setImage(null);
    setPreview('');
    setLoading(false);
  };

  return (
    <div className="create-post">
      <h3>✏️ Create Post</h3>
      <form onSubmit={handleSubmit}>
        <textarea
          placeholder="What's on your mind?"
          value={caption}
          onChange={e => setCaption(e.target.value)}
          rows={3}
        />
        {preview && <img src={preview} alt="preview" className="image-preview" />}
        <div className="create-post-footer">
          <label className="image-upload-btn">
            📷 Photo
            <input type="file" accept="image/*" onChange={handleImage} hidden />
          </label>
          <button type="submit" disabled={loading}>
            {loading ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  );
}