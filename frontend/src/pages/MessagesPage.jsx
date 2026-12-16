import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageSquare, Send, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PageHeader, Panel, DemoBadge, LoadingState, ErrorState, EmptyState } from '../components/ui/Primitives';
import { Avatar, Button } from '../components/meridian';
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
    <div className="space-y-5">
      <PageHeader
        icon={MessageSquare}
        eyebrow="Connected inbox"
        title="Direct messages"
        subtitle="Private messaging between accepted student and alumni mentor connections."
        action={
          <Button type="button" variant="secondary" size="sm" onClick={loadThreads} aria-label="Refresh threads">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden />
          </Button>
        }
      />

      {loading ? (
        <LoadingState message="Loading connected threads…" />
      ) : error ? (
        <ErrorState message={error} onRetry={loadThreads} />
      ) : threads.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No accepted connections yet"
          description="Send a connection request to a mentor (or accept one as a mentor) to unlock direct messaging."
        />
      ) : (
        <Panel className="grid min-h-[460px] grid-cols-1 overflow-hidden p-0 md:grid-cols-12">
          {/* Threads List */}
          <div className="divide-y divide-m-line border-b border-m-line md:col-span-4 md:border-b-0 md:border-r">
            {threads.map((t) => {
              const active = selectedPartner?.id === t.partner.id;
              return (
                <button
                  key={t.partner.id}
                  type="button"
                  onClick={() => setSelectedPartner(t.partner)}
                  className={`m-focus flex w-full items-center gap-3 p-3.5 text-left transition-colors ${
                    active ? 'bg-m-teal/10' : 'hover:bg-m-raised/60'
                  }`}
                >
                  <Avatar src={t.partner.avatar_url} name={t.partner.name} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-semibold text-m-ink">{t.partner.name}</span>
                      {t.partner.is_demo && <DemoBadge />}
                    </div>
                    <p className="truncate text-[11px] text-m-muted">
                      {t.last_message?.content || t.partner.headline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Conversation Pane */}
          <div className="flex flex-col justify-between bg-m-raised/30 md:col-span-8">
            {selectedPartner && (
              <>
                <div className="flex items-center gap-3 border-b border-m-line bg-m-panel p-3.5">
                  <Avatar src={selectedPartner.avatar_url} name={selectedPartner.name} size={34} />
                  <div>
                    <p className="font-display text-sm font-medium text-m-ink">{selectedPartner.name}</p>
                    <p className="line-clamp-1 text-[11px] text-m-muted">{selectedPartner.headline}</p>
                  </div>
                </div>

                <div className="max-h-80 flex-1 space-y-2.5 overflow-y-auto p-4">
                  {messages.length === 0 ? (
                    <p className="py-8 text-center text-xs text-m-muted">
                      No messages yet. Start the conversation below.
                    </p>
                  ) : (
                    messages.map((m) => {
                      const isMine = m.sender_id === user?.id;
                      return (
                        <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[80%] rounded-xl px-3.5 py-2 text-xs leading-relaxed ${
                              isMine
                                ? 'bg-m-teal text-m-on-accent'
                                : 'border border-m-line bg-m-panel text-m-ink'
                            }`}
                          >
                            <p>{m.content}</p>
                            <span
                              className={`mt-1 block font-data text-[10px] ${
                                isMine ? 'opacity-80' : 'text-m-muted'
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
                  className="flex items-center gap-2 border-t border-m-line bg-m-panel p-3"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message ${selectedPartner.name}...`}
                    className="m-input h-9 flex-1 text-xs"
                  />
                  <Button type="submit" size="sm" disabled={sending}>
                    <Send className="h-3.5 w-3.5" aria-hidden />
                    <span>Send</span>
                  </Button>
                </form>
              </>
            )}
          </div>
        </Panel>
      )}
    </div>
  );
}
