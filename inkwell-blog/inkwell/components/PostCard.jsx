'use client';
import Link from 'next/link';

export default function PostCard({ post }) {
  const author = post.profiles;
  const likeCount = post.likes?.[0]?.count ?? 0;
  const commentCount = post.comments?.[0]?.count ?? 0;

  function formatDate(d) {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function excerpt(text, max = 160) {
    return text.length > max ? text.slice(0, max) + '…' : text;
  }

  return (
    <Link href={`/post/${post.id}`}>
      <article className="post-card fade-in">
        {post.media_url && post.media_type === 'image' && (
          <img src={post.media_url} alt={post.title} className="post-card-media" />
        )}
        {post.media_url && post.media_type === 'video' && (
          <video src={post.media_url} className="post-card-media" muted />
        )}

        <div className="post-card-body">
          {post.tags?.length > 0 && (
            <div className="post-card-tags">
              {post.tags.slice(0, 3).map(tag => (
                <span key={tag} className="tag tag-gold">{tag}</span>
              ))}
            </div>
          )}

          <div className="post-card-meta">
            <div className="avatar">
              {author?.avatar_url
                ? <img src={author.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : (author?.username?.[0]?.toUpperCase() || '?')
              }
            </div>
            <span className="post-card-author">{author?.username || 'Anonymous'}</span>
            <span className="post-card-date">{formatDate(post.created_at)}</span>
          </div>

          <h2 className="post-card-title">{post.title}</h2>
          <p className="post-card-excerpt">{excerpt(post.content)}</p>

          <div className="post-card-footer">
            <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>❤️ {likeCount}</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>💬 {commentCount}</span>
            <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--gold)', fontWeight: 600 }}>
              Read →
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
