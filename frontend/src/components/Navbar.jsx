import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  Search,
  Home,
  Award,
  Users,
  Video,
  Bookmark,
  Bell,
  LogOut,
  User,
  Layers,
  ChevronDown,
  Menu,
  X,
  FlaskConical,
  Briefcase,
  Bot,
  MessageSquare,
  MessageSquarePlus,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAvatarUrl } from '../utils/avatar';
import api from '../services/api';

export default function Navbar() {
  const { user, logout, isStudent, isMentor, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMarketplaceMenu, setShowMarketplaceMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const marketplaceRef = useRef(null);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await api.get('/notifications/mine');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unread_count || 0);
    } catch (e) {
      console.error('Failed to fetch notifications:', e);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowMarketplaceMenu(false);
    setShowNotifications(false);
    setShowProfileMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
      if (marketplaceRef.current && !marketplaceRef.current.contains(event.target)) {
        setShowMarketplaceMenu(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setShowNotifications(false);
        setShowProfileMenu(false);
        setShowMarketplaceMenu(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/scholarships?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (e) {
      console.error('Failed to mark notifications read:', e);
    }
  };

  const markSingleAsRead = async (id) => {
    try {
      await api.post(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (e) {
      console.error('Failed to mark read:', e);
    }
  };

  const isActive = (path) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard' || location.pathname === '/recommendations';
    }
    return location.pathname.startsWith(path);
  };

  const navLinkClass = (active) =>
    `flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
      active
        ? 'border-forest-900 text-forest-900'
        : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
    }`;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-campus-border h-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-3">
        {/* Left: Logo + Search */}
        <div className="flex items-center gap-3 md:gap-5 flex-1 max-w-md">
          <Link
            to={user ? (isAdmin ? '/admin' : isStudent ? '/dashboard' : '/mentor-dashboard') : '/'}
            className="flex items-center gap-2.5 group flex-shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-forest-900 flex items-center justify-center text-white group-hover:bg-forest-950 transition-colors">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div className="hidden sm:block">
              <span className="font-serif font-bold text-base tracking-tight text-slate-900 leading-none block">
                Scholar<span className="text-forest-800">Sphere</span>
              </span>
              <span className="text-[10px] text-slate-500 font-medium tracking-wide uppercase block mt-0.5">
                Academic Discovery & Mentorship
              </span>
            </div>
          </Link>

          <form onSubmit={handleSearchSubmit} className="relative flex-1 hidden lg:block">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search scholarships, countries, mentors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-campus-subtle hover:bg-white focus:bg-white text-xs text-slate-800 rounded-lg border border-campus-border focus:border-forest-800 focus:outline-none focus:ring-1 focus:ring-forest-800 transition-colors"
            />
          </form>
        </div>

        {/* Center/Right: Desktop Navigation */}
        {user ? (
          <div className="flex items-center gap-2 sm:gap-3">
            <nav className="hidden md:flex items-center gap-0.5">
              <Link
                to={isAdmin ? '/admin' : isStudent ? '/dashboard' : '/mentor-dashboard'}
                className={navLinkClass(
                  isActive(isAdmin ? '/admin' : isStudent ? '/dashboard' : '/mentor-dashboard')
                )}
              >
                {isAdmin ? <ShieldCheck className="w-3.5 h-3.5" /> : <Home className="w-3.5 h-3.5" />}
                <span>{isAdmin ? 'Admin' : 'Home'}</span>
              </Link>

              <Link to="/scholarships" className={navLinkClass(isActive('/scholarships'))}>
                <Award className="w-3.5 h-3.5" />
                <span>Scholarships</span>
              </Link>

              <Link to="/mentors" className={navLinkClass(isActive('/mentors'))}>
                <Users className="w-3.5 h-3.5" />
                <span>Mentors</span>
              </Link>

              <Link to="/community" className={navLinkClass(isActive('/community'))}>
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>Community</span>
              </Link>

              <Link to="/assistant" className={navLinkClass(isActive('/assistant'))}>
                <Bot className="w-3.5 h-3.5" />
                <span>Advisor</span>
              </Link>

              {!isAdmin && (
                <Link to="/live-sessions" className={navLinkClass(isActive('/live-sessions'))}>
                  <Video className="w-3.5 h-3.5" />
                  <span>Calls</span>
                </Link>
              )}

              {!isAdmin && (
                <Link to="/messages" className={navLinkClass(isActive('/messages'))}>
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Messages</span>
                </Link>
              )}

              {isStudent && (
                <Link to="/connections" className={navLinkClass(isActive('/connections'))}>
                  <Users className="w-3.5 h-3.5" />
                  <span>Network</span>
                </Link>
              )}

              {/* Click-accessible Marketplace Dropdown */}
              {!isAdmin && (
                <div className="relative" ref={marketplaceRef}>
                  <button
                    type="button"
                    onClick={() => setShowMarketplaceMenu((v) => !v)}
                    aria-expanded={showMarketplaceMenu}
                    className={navLinkClass(
                      isActive('/bookings') ||
                        isActive('/post-request') ||
                        isActive('/my-requests') ||
                        isActive('/browse-requests') ||
                        isActive('/my-applications')
                    )}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Services</span>
                    <ChevronDown
                      className={`w-3 h-3 transition-transform ${showMarketplaceMenu ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {showMarketplaceMenu && (
                    <div className="absolute right-0 mt-1.5 w-52 bg-white border border-campus-border shadow-xs rounded-xl py-1.5 z-50 animate-page-enter motion-reduce:animate-none">
                      {isStudent ? (
                        <>
                          <Link
                            to="/bookings"
                            className="block px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-campus-subtle hover:text-forest-900"
                          >
                            My Service Bookings
                          </Link>
                          <Link
                            to="/post-request"
                            className="block px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-campus-subtle hover:text-forest-900"
                          >
                            Post a Custom Request
                          </Link>
                          <Link
                            to="/my-requests"
                            className="block px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-campus-subtle hover:text-forest-900"
                          >
                            My Custom Requests
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link
                            to="/browse-requests"
                            className="block px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-campus-subtle hover:text-forest-900"
                          >
                            Browse Student Requests
                          </Link>
                          <Link
                            to="/my-applications"
                            className="block px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-campus-subtle hover:text-forest-900"
                          >
                            My Submitted Proposals
                          </Link>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </nav>

            <div className="h-5 w-px bg-campus-border hidden md:block"></div>

            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Notifications"
                className={`p-2 rounded-lg border border-transparent hover:border-campus-border hover:bg-campus-subtle relative transition-colors ${
                  showNotifications ? 'bg-campus-subtle border-campus-border text-forest-900' : 'text-slate-600'
                }`}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-forest-900 text-white rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xs border border-campus-border py-2 z-50 animate-page-enter motion-reduce:animate-none">
                  <div className="px-4 py-2 border-b border-campus-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-serif font-semibold text-slate-900 text-sm">Notifications</span>
                      {unreadCount > 0 && (
                        <span className="text-[10px] bg-forest-50 text-forest-900 border border-forest-200 px-1.5 py-0.5 rounded font-semibold tabular-nums">
                          {unreadCount} unread
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllAsRead}
                          className="text-[11px] text-forest-800 hover:text-forest-950 font-semibold"
                        >
                          Mark all read
                        </button>
                      )}
                      <Link
                        to="/notifications"
                        className="text-[11px] text-slate-500 hover:text-slate-900 font-medium"
                      >
                        View all
                      </Link>
                    </div>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-campus-border">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 text-xs">
                        No notifications yet
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => markSingleAsRead(notif.id)}
                          className={`p-3 text-xs flex gap-2.5 items-start cursor-pointer hover:bg-campus-subtle/60 transition-colors ${
                            !notif.is_read ? 'bg-forest-50/50' : ''
                          }`}
                        >
                          <div
                            className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${
                              !notif.is_read ? 'bg-forest-800' : 'bg-transparent'
                            }`}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-slate-700 leading-relaxed">{notif.message}</p>
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              {new Date(notif.created_at).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                aria-label="Account menu"
                className="flex items-center gap-1.5 p-1 rounded-full border border-campus-border hover:border-slate-300 transition-colors"
              >
                <img
                  src={getAvatarUrl(user)}
                  alt={user.name}
                  className="w-7 h-7 rounded-full object-cover bg-campus-subtle"
                />
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 hidden sm:block pr-0.5" />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xs border border-campus-border py-2 z-50 animate-page-enter motion-reduce:animate-none">
                  <div className="px-4 py-3 border-b border-campus-border flex items-center gap-3">
                    <img
                      src={getAvatarUrl(user)}
                      alt={user.name}
                      className="w-10 h-10 rounded-full border border-campus-border object-cover bg-campus-subtle"
                    />
                    <div className="overflow-hidden">
                      <p className="font-serif font-semibold text-slate-900 text-sm truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.headline || user.email}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-forest-50 text-forest-900 border border-forest-200">
                          {user.role}
                        </span>
                        {user.email?.endsWith('@demo.com') && (
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                            Demo
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="py-1">
                    {isStudent && (
                      <>
                        <Link
                          to="/profile"
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-campus-subtle transition-colors"
                        >
                          <User className="w-3.5 h-3.5 text-slate-500" />
                          <span>Academic Profile</span>
                        </Link>
                        <Link
                          to="/saved"
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-campus-subtle transition-colors"
                        >
                          <Bookmark className="w-3.5 h-3.5 text-slate-500" />
                          <span>Saved Scholarships</span>
                        </Link>
                      </>
                    )}

                    {isMentor && (
                      <Link
                        to="/mentor-dashboard"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-campus-subtle transition-colors"
                      >
                        <Layers className="w-3.5 h-3.5 text-slate-500" />
                        <span>Mentor Portal</span>
                      </Link>
                    )}

                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-campus-subtle transition-colors"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-forest-800" />
                        <span>Admin Moderation Console</span>
                      </Link>
                    )}

                    {!isAdmin && (
                      <>
                        <Link
                          to="/messages"
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-campus-subtle transition-colors"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                          <span>Direct Messages</span>
                        </Link>
                        <Link
                          to="/queries"
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-campus-subtle transition-colors"
                        >
                          <ShieldAlert className="w-3.5 h-3.5 text-slate-500" />
                          <span>Raise a Query</span>
                        </Link>
                      </>
                    )}

                    <Link
                      to="/notifications"
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-campus-subtle transition-colors"
                    >
                      <Bell className="w-3.5 h-3.5 text-slate-500" />
                      <span>All Notifications</span>
                    </Link>
                  </div>

                  <div className="border-t border-campus-border pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        logout();
                        navigate('/login');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Subtle Demo Mode badge */}
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
              <FlaskConical className="w-3 h-3" />
              <span>Demo Environment</span>
            </div>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-lg border border-campus-border text-slate-700 hover:bg-campus-subtle"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <Link
              to="/scholarships"
              className="hidden sm:inline-block text-xs font-semibold text-slate-600 hover:text-slate-900 px-2.5 py-1.5"
            >
              Scholarships
            </Link>
            <Link
              to="/mentors"
              className="hidden sm:inline-block text-xs font-semibold text-slate-600 hover:text-slate-900 px-2.5 py-1.5"
            >
              Mentors
            </Link>
            <Link
              to="/login"
              className="text-xs font-semibold text-slate-700 hover:text-forest-900 px-3 py-1.5 rounded-lg border border-campus-border bg-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="text-xs font-semibold text-white bg-forest-900 hover:bg-forest-950 px-3.5 py-1.5 rounded-lg transition-colors"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {user && mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-campus-border px-4 py-3 space-y-3 shadow-xs">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search scholarships..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-campus-subtle text-xs text-slate-800 rounded-lg border border-campus-border focus:border-forest-800 focus:outline-none"
            />
          </form>

          <div className="grid grid-cols-2 gap-1.5 text-xs font-medium">
            <Link to={isAdmin ? '/admin' : isStudent ? '/dashboard' : '/mentor-dashboard'} className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
              {isAdmin ? 'Admin Console' : 'Home Feed'}
            </Link>
            <Link to="/scholarships" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
              Scholarships
            </Link>
            <Link to="/mentors" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
              Mentors
            </Link>
            <Link to="/community" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
              Community
            </Link>
            <Link to="/assistant" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
              AI Advisor
            </Link>
            {!isAdmin && (
              <>
                <Link to="/live-sessions" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
                  Live Calls
                </Link>
                <Link to="/messages" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
                  Direct Messages
                </Link>
                <Link to="/queries" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
                  Raise a Query
                </Link>
              </>
            )}
            {isStudent ? (
              <>
                <Link to="/saved" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
                  Application Tracker
                </Link>
                <Link to="/connections" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
                  Connections
                </Link>
                <Link to="/bookings" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
                  Service Bookings
                </Link>
                <Link to="/post-request" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
                  Post Request
                </Link>
                <Link to="/my-requests" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
                  My Requests
                </Link>
              </>
            ) : isMentor ? (
              <>
                <Link to="/browse-requests" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
                  Browse Requests
                </Link>
                <Link to="/my-applications" className="px-3 py-2 rounded-lg hover:bg-campus-subtle text-slate-800">
                  My Proposals
                </Link>
              </>
            ) : null}
          </div>
        </div>
      )}
    </header>
  );
}
