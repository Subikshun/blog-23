'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabase } from '@/lib/supabase';
import toast from 'react-hot-toast';

const TAGS = ['Technology', 'Life', 'Travel', 'Culture', 'Science', 'Fiction', 'Food', 'Health'];

export default function WritePage() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', tags: [] });
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState('');
  const [mediaType, setMediaType] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();
  const router = useRouter();
  const supabase = getSupabase();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { router.replace('/auth'); return; }
      setUser(data.user);
    });
  }, []);

  function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');
    if (!isVideo && !isImage) { toast.error('Please upload an image or video'); return; }
    if (isVideo && file.size > 50 * 1024 * 1024) { toast.error('Video must be under 50MB'); return; }
    if (isImage && file.size > 10 * 1024 * 1024) { toast.error('Image must be under 10MB'); return; }
    setMediaFile(file);
    setMediaType(isVideo ? 'video' : 'image');
    setMediaPreview(URL.createObjectURL(file));
  }

  function toggleTag(tag) {
    setForm(f => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter(t => t !== tag) : [...f.tags, tag],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) { toast.error('Title and content are required'); return; }
    setLoading(true);

    let mediaUrl = '';
    if (mediaFile) {
      const ext = mediaFile.name.split('.').pop();
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from('media').upload(path, mediaFile);
      if (uploadError) { toast.error('Upload failed: ' + uploadError.message); setLoading(false); return; }
      const { data: urlData } = supabase.storage.from('media').getPublicUrl(path);
      mediaUrl = urlData.publicUrl;
    }

    const { data: post, error } = await supabase.from('posts').insert({
      author_id: user.id,
      title: form.title.trim(),
      content: form.content.trim(),
      media_url: mediaUrl,
      media_type: mediaFile ? mediaType : '',
      tags: form.tags,
    }).select().single();

    if (error) { toast.error(error.message); setLoading(false); return; }
    toast.success('Story published! ✦');
    router.push(`/post/${post.id}`);
  }

  return (
    <div className="write-page">
      <div className="container-narrow">
        <div className="write-header">
          <h1>Write a Story</h1>
          <p>Share your ideas, experiences, and perspectives with the world.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              placeholder="Give your story a compelling title…"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              required
              style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', fontStyle: 'italic' }}
            />
          </div>

          <div className="form-group">
            <label>Content</label>
            <textarea
              placeholder="Tell your story here. Write with care, write with heart…"
              value={form.content}
              onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              required
              style={{ minHeight: 280 }}
            />
          </div>

          {/* Media upload */}
          <div className="form-group">
            <label>Media (Optional)</label>
            <div
              className={`media-upload-area ${mediaFile ? 'has-file' : ''}`}
              onClick={() => fileRef.current.click()}
            >
              {!mediaPreview && (
                <>
                  <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>📷</div>
                  <p style={{ fontWeight: 600, color: 'var(--ink-light)', marginBottom: 4 }}>
                    Add an image or video
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    Images up to 10MB · Videos up to 50MB
                  </p>
                </>
              )}
              {mediaPreview && mediaType === 'image' && (
                <img src={mediaPreview} alt="Preview" className="media-preview" />
              )}
              {mediaPreview && mediaType === 'video' && (
                <video src={mediaPreview} className="media-preview-video" controls />
              )}
              {mediaPreview && (
                <p style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--gold)' }}>
                  Click to change media
                </p>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,video/*"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>

          {/* Tags */}
          <div className="form-group">
            <label>Tags (Optional)</label>
            <div className="filter-row" style={{ marginBottom: 0 }}>
              {TAGS.map(tag => (
                <button
                  key={tag}
                  type="button"
                  className={`filter-chip ${form.tags.includes(tag) ? 'active' : ''}`}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button type="submit" className="btn btn-gold" disabled={loading} style={{ flex: 1, justifyContent: 'center', padding: '14px' }}>
              {loading ? 'Publishing…' : '✦ Publish Story'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => router.back()} disabled={loading}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
