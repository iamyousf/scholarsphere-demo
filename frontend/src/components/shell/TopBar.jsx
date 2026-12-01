import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Moon, PanelRight, Search, Sun, ChevronDown, CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import { getAvatarUrl } from '../../utils/avatar';
import { Avatar, Button, DemoTag, Wordmark } from '../meridian';
import Popover from './Popover';
import { useShell } from './ShellContext';
import { getSecondaryItems, homeFor } from './navItems';

const iconBtn =
  'm-focus relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-m-body transition-colors duration-150 hover:bg-m-raised hover:text-m-ink';

function timeAgo(date) {
  const s = Math.max(0, (Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function TopBar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { setPaletteOpen, setContextOpen } = useShell();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get('/notifications/mine');
      setNotifications(res.data.notifications || []);
      setUnread(res.data.unread_count || 0);
    } catch (e) {
      console.error('Failed to fetch notifications:', e);
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
    if (!user) return undefined;
    const t = setInterval(fetchNotifications, 20000);
    return () => clearInterval(t);
  }, [user, fetchNotifications]);

  const markAllAsRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setUnread(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (e) {
      console.error('Failed to mark notifications read:', e);
    }
  };

  const markSingleAsRead = async (id) => {
    try {
      await api.post(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      setUnread((p) => Math.max(0, p - 1));
    } catch (e) {
      console.error('Failed to mark read:', e);
    }
  };

  const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform);

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-[52px] border-b border-m-line bg-m-bg/95">
      <div className="flex h-full items-center gap-2 px-3 sm:px-4">
        <Wordmark to={homeFor(user)} className="shrink-0" />
        {user?.is_demo && <DemoTag className="ml-1 hidden sm:inline-flex" label="Demo account" />}

        {/* Search → command palette */}
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="m-focus ml-auto flex h-9 items-center gap-2 rounded-lg border border-m-line bg-m-panel px-2.5 text-xs text-m-muted transition-colors duration-150 hover:border-m-line-strong hover:text-m-ink md:ml-6 md:w-72 lg:w-96"
          aria-label="Search and commands"
        >
          <Search className="h-4 w-4" aria-hidden />
          <span className="hidden md:inline">Search scholarships, mentors, pages…</span>
          <kbd className="ml-auto hidden rounded border border-m-line px-1.5 font-data text-[10px] md:inline">
            {isMac ? '⌘' : 'Ctrl'} K
          </kbd>
        </button>

        <div className="flex items-center gap-0.5 md:ml-auto">
          <button
            type="button"
            onClick={toggleTheme}
            className={iconBtn}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme (for long reading)' : 'Dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button type="button" onClick={() => setContextOpen(true)} className={`${iconBtn} xl:hidden`} aria-label="Open context panel">
            <PanelRight className="h-4 w-4" />
          </button>

          {user ? (
            <>
              <Popover
                label="Notifications"
                width="w-[22rem]"
                trigger={({ ref, props }) => (
                  <button ref={ref} type="button" className={iconBtn} aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} {...props}>
                    <Bell className="h-4 w-4" />
                    {unread > 0 && (
                      <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-m-coral px-1 font-data text-[9px] font-semibold text-m-on-accent">
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </button>
                )}
              >
                {({ close }) => (
                  <div>
                    <div className="flex items-center justify-between border-b border-m-line px-4 py-3">
                      <p className="text-sm font-semibold text-m-ink">Notifications</p>
                      {unread > 0 && (
                        <button type="button" onClick={markAllAsRead} className="m-focus inline-flex items-center gap-1 rounded text-[11px] font-semibold text-m-teal hover:underline">
                          <CheckCheck className="h-3.5 w-3.5" aria-hidden /> Mark all read
                        </button>
                      )}
                    </div>
                    <ul className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 && (
                        <li className="px-4 py-8 text-center text-xs text-m-muted">You&apos;re all caught up.</li>
                      )}
                      {notifications.slice(0, 8).map((n) => (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => !n.is_read && markSingleAsRead(n.id)}
                            className="m-focus flex w-full gap-3 border-b border-m-line/60 px-4 py-3 text-left hover:bg-m-raised"
                          >
                            <span aria-hidden className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${n.is_read ? 'bg-transparent' : 'bg-m-teal'}`} />
                            <span className="min-w-0">
                              <span className={`block text-xs leading-relaxed ${n.is_read ? 'text-m-muted' : 'text-m-ink'}`}>{n.message}</span>
                              <span className="mt-0.5 block font-data text-[10px] text-m-muted">{timeAgo(n.created_at)}</span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <Link to="/notifications" onClick={close} className="m-focus block border-t border-m-line px-4 py-2.5 text-center text-xs font-semibold text-m-teal hover:bg-m-raised">
                      View all notifications
                    </Link>
                  </div>
                )}
              </Popover>

              <Popover
                label="Account"
                width="w-64"
                trigger={({ ref, props }) => (
                  <button ref={ref} type="button" aria-label="Account menu" className="m-focus ml-1 flex items-center gap-1 rounded-full p-0.5 hover:bg-m-raised" {...props}>
                    <Avatar src={getAvatarUrl(user)} name={user.name} size={30} />
                    <ChevronDown className="hidden h-3.5 w-3.5 text-m-muted sm:block" aria-hidden />
                  </button>
                )}
              >
                {({ close }) => (
                  <div>
                    <div className="flex items-center gap-3 border-b border-m-line px-4 py-3">
                      <Avatar src={getAvatarUrl(user)} name={user.name} size={36} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-m-ink">{user.name}</p>
                        <p className="truncate text-[11px] capitalize text-m-muted">{user.role}</p>
                      </div>
                    </div>
                    <ul className="py-1.5">
                      {getSecondaryItems(user).map((it) => (
                        <li key={it.to + it.label}>
                          <Link to={it.to} onClick={close} className="m-focus block px-4 py-2 text-xs text-m-body hover:bg-m-raised hover:text-m-ink">
                            {it.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        logout();
                        navigate('/login');
                      }}
                      className="m-focus flex w-full items-center gap-2 border-t border-m-line px-4 py-2.5 text-xs font-semibold text-m-coral hover:bg-m-raised"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden /> Sign out
                    </button>
                  </div>
                )}
              </Popover>
            </>
          ) : (
            <div className="ml-1 flex items-center gap-1.5">
              <Button to="/login" variant="ghost" size="sm">Sign in</Button>
              <Button to="/signup" size="sm" className="hidden sm:inline-flex">Create account</Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
