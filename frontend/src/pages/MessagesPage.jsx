import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageSquare, Send, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getAvatarUrl } from '../utils/avatar';
import { PageHeader, DemoBadge, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import api from '../services/api';

export default function MessagesPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const [threads, setThreads] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const loadThreads = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/messages/threads');
      const list = res.data || [];
      setThreads(list);
      const requestedPartnerId = parseInt(searchParams.get('partner') || '', 10);
      const matched = requestedPartnerId
        ? list.find((t) => t.partner.id === requestedPartnerId)?.partner
        : null;
      if (matched) {
        setSelectedPartner(matched);
      } else if (list.length > 0 && !selectedPartner) {
        setSelectedPartner(list[0].partner);
      }
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load conversations.');
    } finally {
      setLoading(false);
    }
  };

  const loadConversation = async (partnerId) => {
    try {
      const res = await api.get(`/messages/${partnerId}`);
      setMessages(res.data || []);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Unable to load conversation.');
    }
  };

  useEffect(() => {
    loadThreads();
  }, []);

  useEffect(() => {
    if (selectedPartner) {
      loadConversation(selectedPartner.id);
    }
  }, [selectedPartner?.id]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !selectedPartner) return;
    setSending(true);
    try {
      const res = await api.post(`/messages/${selectedPartner.id}`, { content: draft.trim() });
      setMessages((prev) => [...prev, res.data]);
      setDraft('');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        icon={MessageSquare}
        title="Direct Messages"
        subtitle="Private messaging between accepted student and alumni mentor connections"
        action={
          <button
            type="button"
            onClick={loadThreads}
            className="p-2 rounded-lg border border-campus-border text-slate-600 hover:bg-campus-subtle"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} />
          </button>
        }
      />

      {loading ? (
        <LoadingState message="Loading connected threads..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadThreads} />
      ) : threads.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No Accepted Connections Yet"
          description="Send a connection request to a mentor (or accept one as a mentor) to unlock direct messaging."
        />
      ) : (
        <div className="bg-white rounded-xl border border-campus-border shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[460px]">
          {/* Threads List */}
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-campus-border divide-y divide-campus-border">
            {threads.map((t) => {
              const active = selectedPartner?.id === t.partner.id;
              return (
                <button
                  key={t.partner.id}
                  type="button"
                  onClick={() => setSelectedPartner(t.partner)}
                  className={`w-full text-left p-3.5 flex items-center gap-3 transition-colors ${
                    active ? 'bg-forest-50' : 'hover:bg-campus-subtle'
                  }`}
                >
                  <img
                    src={getAvatarUrl(t.partner)}
                    alt={t.partner.name}
                    className="w-10 h-10 rounded-full border border-campus-border object-cover flex-shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-xs text-slate-900 truncate">{t.partner.name}</span>
                      {t.partner.is_demo && <DemoBadge />}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">
                      {t.last_message?.content || t.partner.headline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Conversation Pane */}
          <div className="md:col-span-8 flex flex-col justify-between bg-campus-canvas/40">
            {selectedPartner && (
              <>
                <div className="p-3.5 bg-white border-b border-campus-border flex items-center gap-3">
                  <img
                    src={getAvatarUrl(selectedPartner)}
                    alt={selectedPartner.name}
                    className="w-8 h-8 rounded-full border border-campus-border object-cover"
                  />
                  <div>
                    <p className="font-serif font-semibold text-sm text-slate-900">{selectedPartner.name}</p>
                    <p className="text-[11px] text-slate-500 line-clamp-1">{selectedPartner.headline}</p>
                  </div>
                </div>

                <div className="flex-1 p-4 space-y-2.5 overflow-y-auto max-h-80">
                  {messages.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-8">
                      No messages yet. Start the conversation below.
                    </p>
                  ) : (
                    messages.map((m) => {
                      const isMine = m.sender_id === user?.id;
                      return (
                        <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[80%] px-3.5 py-2 rounded-xl text-xs leading-relaxed ${
                              isMine
                                ? 'bg-forest-900 text-white'
                                : 'bg-white border border-campus-border text-slate-800'
                            }`}
                          >
                            <p>{m.content}</p>
                            <span
                              className={`text-[10px] block mt-1 ${
                                isMine ? 'text-emerald-200' : 'text-slate-400'
                              }`}
                            >
                              {new Date(m.created_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <form
                  onSubmit={handleSend}
                  className="p-3 bg-white border-t border-campus-border flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message ${selectedPartner.name}...`}
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-campus-border bg-campus-subtle focus:bg-white focus:border-forest-800 outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    className="px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
