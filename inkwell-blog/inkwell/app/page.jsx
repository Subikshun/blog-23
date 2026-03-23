'use client';
import { useState, useEffect, useCallback } from 'react';
import PostCard from '@/components/PostCard';
import { getSupabase } from '@/lib/supabase';

const TAGS = ['Technology', 'Life', 'Travel', 'Culture', 'Science', 'Fiction', 'Food', 'Health'];

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const supabase = getSupabase();

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    let req = supabase
      .from('posts')
      .select(`
        *,
        profiles(id, username, avatar_url),
        likes(count),
        comments(count)
      `)
      .order('created_at', { ascending: false });

    if (query) req = req.ilike('title', `%${query}%`);
    if (activeTag) req = req.contains('tags', [activeTag]);

    const { data } = await req;
    setPosts(data || []);
    setLoading(false);
  }, [query, activeTag]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  function handleSearch(e) {
    e.preventDefault();
    setQuery(search);
  }

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <span className="hero-eyebrow">✦ Stories worth reading</span>
          <h1 className="hero-title">
            Where words<br /><span>find their home.</span>
          </h1>
          <p className="hero-sub">
            Discover stories, ideas, and perspectives from writers around the world. Share yours too.
          </p>

          {/* Search */}
          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search stories, topics, ideas…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button type="submit" className="search-btn">Search</button>
          </form>

          {/* Tag filters */}
          <div className="filter-row" style={{ justifyContent: 'center' }}>
            <span className="filter-label">Filter:</span>
            <button
              className={`filter-chip ${activeTag === '' ? 'active' : ''}`}
              onClick={() => setActiveTag('')}
            >All</button>
            {TAGS.map(tag => (
              <button
                key={tag}
                className={`filter-chip ${activeTag === tag ? 'active' : ''}`}
                onClick={() => setActiveTag(activeTag === tag ? '' : tag)}
              >{tag}</button>
            ))}
          </div>
        </div>
      </section>

      {/* Feed */}
      <div className="container" style={{ paddingBottom: 80 }}>
        <div className="section-header">
          <h2 className="section-title">
            {query ? `Results for "${query}"` : activeTag ? activeTag : 'Latest Stories'}
          </h2>
          {(query || activeTag) && (
            <button className="btn btn-ghost" onClick={() => { setQuery(''); setSearch(''); setActiveTag(''); }}>
              Clear filters
            </button>
          )}
        </div>

        {loading && <div className="spinner" />}

        {!loading && posts.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📖</div>
            <h3>No stories found</h3>
            <p>Be the first to write something!</p>
          </div>
        )}

        {!loading && posts.length > 0 && (
          <div className="feed-grid">
            {posts.map(post => <PostCard key={post.id} post={post} />)}
          </div>
        )}
      </div>
    </div>
  );
}
