import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquarePlus, Heart, MessageCircle, Send, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PageHeader, Panel, DemoBadge, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import { Avatar, Button } from '../components/meridian';
import api from '../services/api';

const TAGS = ['All', 'Advice', 'Success Story', 'Deadline Alert', 'Visa Tip'];

export default function CommunityPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTag, setActiveTag] = useState('All');

  const [newContent, setNewContent] = useState('');
  const [newTag, setNewTag] = useState('Advice');
  const [posting, setPosting] = useState(false);

  const [commentText, setCommentText] = useState({});

  const fetchPosts = async () => {
    setLoading(true);
    setError('');
    try {
      const params = activeTag !== 'All' ? { tag: activeTag } : {};
      const res = await api.get('/posts', { params });
      setPosts(res.data || []);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load community posts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [activeTag]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please sign in to publish a post.');
      return;
    }
    setPosting(true);
    try {
      const res = await api.post('/posts', { content: newContent, tag: newTag });
      setPosts((prev) => [res.data, ...prev]);
      setNewContent('');
      toast.success('Post published to Community feed.');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to publish post.');
    } finally {
      setPosting(false);
    }
  };

  const handleToggleLike = async (postId) => {
    if (!user) {
      toast.info('Sign in to like posts.');
      return;
    }
    try {
      const res = await api.post(`/posts/${postId}/like`);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, liked_by_me: res.data.liked, likes_count: res.data.likes_count }
            : p
        )
      );
    } catch (e) {
      toast.error('Failed to update like.');
    }
  };

  const handleAddComment = async (e, postId) => {
    e.preventDefault();
    const content = (commentText[postId] || '').trim();
    if (!content) return;
    if (!user) {
      toast.info('Sign in to comment.');
      return;
    }
    try {
      const res = await api.post(`/posts/${postId}/comments`, { content });
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, comments: [...(p.comments || []), res.data] } : p
        )
      );
      setCommentText((prev) => ({ ...prev, [postId]: '' }));
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to add comment.');
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon={MessageSquarePlus}
        eyebrow="Peer network"
        title="Community & success stories"
        subtitle="Scholar insights, deadline alerts, and application advice from students and alumni mentors."
        action={
          <Button type="button" variant="secondary" size="sm" onClick={fetchPosts} aria-label="Refresh feed">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden />
          </Button>
        }
      />

      {user && (
        <Panel>
          <form onSubmit={handleCreatePost} className="space-y-3">
            <div className="flex items-start gap-3">
              <Avatar src={user.avatar_url} name={user.name} size={36} />
              <textarea
                rows={3}
                required
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Share a scholarship update, application lesson, or question..."
                className="m-input flex-1 text-xs resize-none"
              />
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <select
                aria-label="Post tag"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                className="m-input h-9 w-auto py-0 text-xs font-medium"
              >
                {TAGS.filter((t) => t !== 'All').map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <Button type="submit" size="sm" disabled={posting}>
                <Send className="h-3.5 w-3.5" aria-hidden />
                <span>{posting ? 'Publishing…' : 'Publish Post'}</span>
              </Button>
            </div>
          </form>
        </Panel>
      )}

      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter community posts by tag">
        {TAGS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setActiveTag(t)}
            className={`m-focus rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTag === t
                ? 'border-m-teal bg-m-teal text-m-on-accent'
                : 'border-m-line bg-m-panel text-m-body hover:border-m-line-strong hover:text-m-ink'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState message="Loading community feed…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchPosts} />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={MessageSquarePlus}
          title="No posts in this category yet"
          description="Be the first to share a verified scholarship tip or milestone."
        />
      ) : (
        <div className="space-y-3">
          {posts.map((post) => {
            const authorUrl =
              post.author.role === 'mentor'
                ? `/mentors/${post.author.id}`
                : `/students/${post.author.id}`;
            return (
              <Panel key={post.id} as="article" className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <Avatar src={post.author.avatar_url} name={post.author.name} size={40} />
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          to={authorUrl}
                          className="m-focus font-display text-sm font-medium text-m-ink hover:text-m-teal hover:underline"
                        >
                          {post.author.name}
                        </Link>
                        {post.is_demo && <DemoBadge />}
                        <span className="rounded border border-m-line bg-m-raised px-1.5 py-0.5 text-[10px] font-semibold uppercase text-m-muted">
                          {post.author.role}
                        </span>
                      </div>
                      <p className="line-clamp-1 text-[11px] text-m-muted">{post.author.headline}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-m-teal/40 bg-m-teal/10 px-2.5 py-0.5 text-[10px] font-semibold text-m-teal">
                    {post.tag}
                  </span>
                </div>

                <p className="whitespace-pre-line text-sm leading-relaxed text-m-body">{post.content}</p>

                <div className="flex items-center justify-between border-t border-m-line pt-2.5 text-xs text-m-muted">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleToggleLike(post.id)}
                      className={`m-focus inline-flex items-center gap-1.5 font-data font-semibold transition-colors ${
                        post.liked_by_me ? 'text-m-teal' : 'text-m-body hover:text-m-ink'
                      }`}
                    >
                      <Heart className={`h-3.5 w-3.5 ${post.liked_by_me ? 'fill-current' : ''}`} aria-hidden />
                      <span>{post.likes_count}</span>
                    </button>
                    <span className="inline-flex items-center gap-1.5 font-data">
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden />
                      <span>{(post.comments || []).length}</span>
                    </span>
                  </div>
                  <span className="font-data text-[11px]">
                    {new Date(post.created_at).toLocaleDateString()}
                  </span>
                </div>

                {((post.comments || []).length > 0 || user) && (
                  <div className="space-y-2 border-t border-m-line pt-2.5">
                    {(post.comments || []).map((c) => (
                      <div
                        key={c.id}
                        className="flex items-start gap-2 rounded-lg border border-m-line bg-m-raised/50 p-2.5 text-xs"
                      >
                        <Avatar src={c.author.avatar_url} name={c.author.name} size={24} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-m-ink">{c.author.name}</span>
                            {c.is_demo && <DemoBadge />}
                          </div>
                          <p className="mt-0.5 text-m-body">{c.content}</p>
                        </div>
                      </div>
                    ))}
                    {user && (
                      <form onSubmit={(e) => handleAddComment(e, post.id)} className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={commentText[post.id] || ''}
                          onChange={(e) =>
                            setCommentText((prev) => ({ ...prev, [post.id]: e.target.value }))
                          }
                          placeholder="Write a comment..."
                          className="m-input h-9 flex-1 text-xs"
                        />
                        <Button type="submit" size="sm">
                          Reply
                        </Button>
                      </form>
                    )}
                  </div>
                )}
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
