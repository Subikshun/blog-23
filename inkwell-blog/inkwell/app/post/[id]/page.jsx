'use client';
import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getSupabase } from '@/lib/supabase';
import toast from 'react-hot-toast';

export default function PostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [user, setUser] = useState(null);
  const [likes, setLikes] = useState([]);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const supabase = getSupabase();

  const hasLiked = user ? likes.some(l => l.user_id === user.id) : false;

  const fetchPost = useCallback(async () => {
    const { data } = await supabase
      .from('posts')
      .select('*, profiles(id, username, full_name, avatar_url, bio)')
      .eq('id', id)
      .single();
    setPost(data);
    setLoading(false);
  }, [id]);

  const fetchLikes = useCallback(async () => {
    const { data } = await supabase.from('likes').select('*').eq('post_id', id);
    setLikes(data || []);
  }, [id]);

  const fetchComments = useCallback(async () => {
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(username, avatar_url)')
      .eq('post_id', id)
      .order('created_at', { ascending: true });
    setComments(data || []);
  }, [id]);

  useEffect(() => {
    fetchPost();
    fetchLikes();
    fetchComments();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, [fetchPost, fetchLikes, fetchComments]);

  async function toggleLike() {
    if (!user) { toast.error('Sign in to like stories'); router.push('/auth'); return; }
    if (hasLiked) {
      await supabase.from('likes').delete().eq('post_id', id).eq('user_id', user.id);
    } else {
      await supabase.from('likes').insert({ post_id: id, user_id: user.id });
    }
    fetchLikes();
  }

  async function submitComment(e) {
    e.preventDefault();
    if (!user) { toast.error('Sign in to comment'); router.push('/auth'); return; }
    if (!commentText.trim()) return;
    setSubmitting(true);
    const { error } = await supabase.from('comments').insert({
      post_id: id,
      author_id: user.id,
      content: commentText.trim(),
    });
    if (error) { toast.error(error.message); }
    else { setCommentText(''); fetchComments(); }
    setSubmitting(false);
  }

  async function deleteComment(commentId) {
    await supabase.from('comments').delete().eq('id', commentId);
    fetchComments();
  }

  async function deletePost() {
    if (!confirm('Delete this story permanently?')) return;
    if (post.media_url) {
      const path = post.media_url.split('/media/')[1];
      if (path) await supabase.storage.from('media').remove([path]);
    }
    await supabase.from('posts').delete().eq('id', id);
    toast.success('Story deleted');
    router.push('/');
  }

  function formatDate(d) {
    return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }

  function formatTime(d) {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  if (loading) return <div className="spinner" />;
  if (!post) return <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}><h2>Story not found</h2></div>;

  const author = post.profiles;

  return (
    <div className="post-page">
      <div className="container-narrow">
        {/* Back */}
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--ink-muted)', fontSize: '0.875rem', marginBottom: 32 }}>
          ← Back to stories
        </Link>

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="post-card-tags" style={{ marginBottom: 16 }}>
            {post.tags.map(t => <span key={t} className="tag tag-gold">{t}</span>)}
          </div>
        )}

        {/* Title */}
        <h1 className="post-title">{post.title}</h1>

        {/* Author bar */}
        <div className="post-author-bar">
          <Link href={`/profile/${author?.id}`}>
            <div className="avatar" style={{ width: 44, height: 44 }}>
              {author?.avatar_url
                ? <img src={author.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : (author?.username?.[0]?.toUpperCase() || '?')
              }
            </div>
          </Link>
          <div>
            <Link href={`/profile/${author?.id}`} style={{ fontWeight: 600, fontSize: '0.9rem' }}>
              {author?.full_name || author?.username}
            </Link>
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              {formatDate(post.created_at)}
            </div>
          </div>
          {user?.id === author?.id && (
            <button className="btn btn-danger" style={{ marginLeft: 'auto', padding: '6px 14px', fontSize: '0.8rem' }} onClick={deletePost}>
              Delete
            </button>
          )}
        </div>

        {/* Media */}
        {post.media_url && post.media_type === 'image' && (
          <img src={post.media_url} alt={post.title} className="post-hero-media" />
        )}
        {post.media_url && post.media_type === 'video' && (
          <video src={post.media_url} className="post-hero-video" controls />
        )}

        {/* Content */}
        <div className="post-body">{post.content}</div>

        <hr className="divider" />

        {/* Like */}
        <div className="post-actions">
          <button className={`like-btn ${hasLiked ? 'liked' : ''}`} onClick={toggleLike}>
            {hasLiked ? '❤️' : '🤍'} {likes.length} {likes.length === 1 ? 'like' : 'likes'}
          </button>
          <span style={{ fontSize: '0.875rem', color: 'var(--ink-muted)' }}>
            💬 {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
          </span>
        </div>

        {/* Comments */}
        <div className="comments-section">
          <h2 className="comments-title">Comments</h2>

          {/* Comment form */}
          <form className="comment-form" onSubmit={submitComment}>
            <textarea
              placeholder={user ? 'Share your thoughts…' : 'Sign in to comment'}
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              disabled={!user}
              style={{ minHeight: 60 }}
            />
            <button type="submit" className="btn btn-primary" disabled={submitting || !user} style={{ alignSelf: 'flex-end', whiteSpace: 'nowrap' }}>
              {submitting ? '…' : 'Post'}
            </button>
          </form>

          {/* Comment list */}
          {comments.length === 0 && (
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.875rem', marginTop: 24 }}>No comments yet. Be the first!</p>
          )}

          {comments.map(comment => (
            <div key={comment.id} className="comment-card">
              <div className="comment-author">
                <div className="avatar">
                  {comment.profiles?.avatar_url
                    ? <img src={comment.profiles.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : (comment.profiles?.username?.[0]?.toUpperCase() || '?')
                  }
                </div>
                <span className="comment-author-name">{comment.profiles?.username}</span>
                <span className="comment-date">{formatTime(comment.created_at)}</span>
                {user?.id === comment.author_id && (
                  <button
                    onClick={() => deleteComment(comment.id)}
                    style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--ink-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    Delete
                  </button>
                )}
              </div>
              <p className="comment-text">{comment.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
