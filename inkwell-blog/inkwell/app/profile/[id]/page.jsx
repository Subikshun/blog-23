'use client';
import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { getSupabase } from '@/lib/supabase';
import PostCard from '@/components/PostCard';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ full_name: '', bio: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const supabase = getSupabase();

  const isOwner = currentUser?.id === id;

  const fetchProfile = useCallback(async () => {
    const { data } = await supabase.from('profiles').select('*').eq('id', id).single();
    setProfile(data);
    setEditForm({ full_name: data?.full_name || '', bio: data?.bio || '' });
    setLoading(false);
  }, [id]);

  const fetchPosts = useCallback(async () => {
    const { data } = await supabase
      .from('posts')
      .select('*, profiles(id, username, avatar_url), likes(count), comments(count)')
      .eq('author_id', id)
      .order('created_at', { ascending: false });
    setPosts(data || []);
  }, [id]);

  useEffect(() => {
    fetchProfile();
    fetchPosts();
    supabase.auth.getUser().then(({ data }) => setCurrentUser(data.user));
  }, [fetchProfile, fetchPosts]);

  async function saveProfile() {
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      full_name: editForm.full_name,
      bio: editForm.bio,
    }).eq('id', id);
    if (error) { toast.error(error.message); }
    else { toast.success('Profile updated!'); setEditing(false); fetchProfile(); }
    setSaving(false);
  }

  if (loading) return <div className="spinner" />;
  if (!profile) return <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}><h2>User not found</h2></div>;

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-header">
          <div className="profile-avatar">
            <div className="avatar avatar-lg" style={{ margin: '0 auto' }}>
              {profile.avatar_url
                ? <img src={profile.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : (profile.username?.[0]?.toUpperCase() || '?')
              }
            </div>
          </div>

          {!editing ? (
            <>
              <h1 className="profile-name">{profile.full_name || profile.username}</h1>
              <p className="profile-username">@{profile.username}</p>
              {profile.bio && <p className="profile-bio">{profile.bio}</p>}

              <div className="profile-stats">
                <div>
                  <span className="profile-stat-value">{posts.length}</span>
                  <span className="profile-stat-label">Stories</span>
                </div>
              </div>

              {isOwner && (
                <button className="btn btn-outline" style={{ marginTop: 20 }} onClick={() => setEditing(true)}>
                  Edit Profile
                </button>
              )}
            </>
          ) : (
            <div style={{ maxWidth: 400, margin: '0 auto', textAlign: 'left' }}>
              <div className="form-group">
                <label>Full Name</label>
                <input value={editForm.full_name} onChange={e => setEditForm(f => ({ ...f, full_name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea value={editForm.bio} onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))} style={{ minHeight: 80 }} />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button className="btn btn-gold" onClick={saveProfile} disabled={saving}>
                  {saving ? 'Saving…' : 'Save'}
                </button>
                <button className="btn btn-outline" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </div>
          )}
        </div>

        {/* User's posts */}
        <div className="section-header">
          <h2 className="section-title">
            {isOwner ? 'Your Stories' : `Stories by ${profile.username}`}
          </h2>
        </div>

        {posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">✍️</div>
            <h3>No stories yet</h3>
            {isOwner && <p>Start writing your first story!</p>}
          </div>
        ) : (
          <div className="feed-grid">
            {posts.map(post => <PostCard key={post.id} post={post} />)}
          </div>
        )}
      </div>
    </div>
  );
}
