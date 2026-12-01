import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquarePlus, Heart, MessageCircle, Send, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getAvatarUrl } from '../utils/avatar';
import { PageHeader, DemoBadge, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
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
    <div className="space-y-4">
      <PageHeader
        icon={MessageSquarePlus}
        title="Community & Success Stories"
        subtitle="Scholar insights, deadline alerts, and application advice from students and alumni mentors"
        action={
          <button
            type="button"
            onClick={fetchPosts}
            className="p-2 rounded-lg border border-campus-border text-slate-600 hover:bg-campus-subtle"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} />
          </button>
        }
      />

      {/* Composer */}
      {user && (
        <form
          onSubmit={handleCreatePost}
          className="bg-white rounded-xl border border-campus-border shadow-xs p-4 space-y-3"
        >
          <div className="flex items-start gap-3">
            <img
              src={getAvatarUrl(user)}
              alt={user.name}
              className="w-9 h-9 rounded-full border border-campus-border object-cover bg-campus-subtle"
            />
            <textarea
              rows={3}
              required
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Share a scholarship update, application lesson, or question..."
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-campus-border bg-campus-canvas focus:bg-white focus:border-forest-800 outline-none resize-none"
            />
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <select
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-campus-border bg-campus-subtle font-medium text-slate-700 outline-none"
            >
              {TAGS.filter((t) => t !== 'All').map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={posting}
              className="px-4 py-1.5 bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{posting ? 'Publishing...' : 'Publish Post'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Tag Filters */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {TAGS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setActiveTag(t)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              activeTag === t
                ? 'bg-forest-900 text-white border-forest-900'
                : 'bg-white text-slate-700 border-campus-border hover:bg-campus-subtle'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState message="Loading community feed..." />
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
              <article
                key={post.id}
                className="bg-white rounded-xl border border-campus-border shadow-xs p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={getAvatarUrl(post.author)}
                      alt={post.author.name}
                      className="w-10 h-10 rounded-full border border-campus-border object-cover bg-campus-subtle"
                    />
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Link
                          to={authorUrl}
                          className="font-serif font-semibold text-sm text-slate-900 hover:text-forest-900 hover:underline"
                        >
                          {post.author.name}
                        </Link>
                        {post.is_demo && <DemoBadge />}
                        <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-campus-subtle border border-campus-border text-slate-600">
                          {post.author.role}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{post.author.headline}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-900 border border-forest-200 flex-shrink-0">
                    {post.tag}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {post.content}
                </p>

                <div className="pt-2 border-t border-campus-border flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleToggleLike(post.id)}
                      className={`inline-flex items-center gap-1.5 font-semibold transition-colors tabular-nums ${
                        post.liked_by_me ? 'text-forest-900' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${post.liked_by_me ? 'fill-forest-800 text-forest-800' : ''}`} />
                      <span>{post.likes_count}</span>
                    </button>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{(post.comments || []).length}</span>
                    </span>
                  </div>
                  <span className="text-[11px]">
                    {new Date(post.created_at).toLocaleDateString()}
                  </span>
                </div>

                {/* Comments */}
                {((post.comments || []).length > 0 || user) && (
                  <div className="pt-2 border-t border-campus-border space-y-2">
                    {(post.comments || []).map((c) => (
                      <div key={c.id} className="flex items-start gap-2 bg-campus-canvas p-2.5 rounded-lg border border-campus-border text-xs">
                        <img
                          src={getAvatarUrl(c.author)}
                          alt={c.author.name}
                          className="w-6 h-6 rounded-full border border-campus-border object-cover flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-900 text-[11px]">{c.author.name}</span>
                            {c.is_demo && <DemoBadge />}
                          </div>
                          <p className="text-slate-700 mt-0.5">{c.content}</p>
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
                          className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-campus-border bg-campus-subtle focus:bg-white focus:border-forest-800 outline-none"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold rounded-lg transition-colors"
                        >
                          Reply
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
