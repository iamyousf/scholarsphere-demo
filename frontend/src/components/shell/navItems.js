import {
  Briefcase,
  GraduationCap,
  LayoutDashboard,
  MessageCircle,
  MessagesSquare,
  Share2,
  Sparkles,
  UserCheck,
  Video,
} from 'lucide-react';

export const homeFor = (user) =>
  !user ? '/' : user.role === 'admin' ? '/admin' : user.role === 'mentor' ? '/mentor-dashboard' : '/dashboard';

/**
 * Primary destinations for the rail / tab bar, adapted by role.
 * `match` lists path prefixes that mark the item active.
 * `auth` items send guests to /login.
 */
export function getNavItems(user) {
  const role = user?.role;
  const items = [
    { key: 'home', label: 'Home', icon: LayoutDashboard, to: homeFor(user), match: ['/dashboard', '/recommendations', '/mentor-dashboard', '/admin'] },
    { key: 'scholarships', label: 'Scholarships', icon: GraduationCap, to: '/scholarships', match: ['/scholarships', '/saved'] },
    { key: 'mentors', label: 'Mentors', icon: UserCheck, to: '/mentors', match: ['/mentors'] },
    { key: 'community', label: 'Community', icon: MessagesSquare, to: '/community', match: ['/community', '/students/'] },
    { key: 'advisor', label: 'Advisor', icon: Sparkles, to: '/assistant', match: ['/assistant'] },
    { key: 'messages', label: 'Messages', icon: MessageCircle, to: '/messages', match: ['/messages'], auth: true },
    { key: 'calls', label: 'Calls', icon: Video, to: '/live-sessions', match: ['/live-sessions'], auth: true },
  ];
  if (role !== 'admin') {
    items.push({
      key: 'network',
      label: 'Network',
      icon: Share2,
      to: role === 'mentor' ? '/mentor-dashboard' : '/connections',
      match: ['/connections'],
      auth: true,
    });
    items.push({
      key: 'services',
      label: 'Services',
      icon: Briefcase,
      to: role === 'mentor' ? '/browse-requests' : '/my-requests',
      match: ['/my-requests', '/post-request', '/browse-requests', '/my-applications', '/bookings'],
      auth: true,
    });
  }
  return items.map((it) => (it.auth && !user ? { ...it, to: '/login' } : it));
}

export const isActive = (item, pathname) =>
  pathname === item.to || (item.match || []).some((m) => pathname === m || pathname.startsWith(m.endsWith('/') ? m : `${m}/`));

/** Secondary destinations (avatar menu, command palette, mobile "More"). */
export function getSecondaryItems(user) {
  if (!user) return [];
  const role = user.role;
  const list = [];
  if (role === 'student') {
    list.push(
      { label: 'My profile', to: '/profile' },
      { label: 'Saved scholarships', to: '/saved' },
      { label: 'Bookings', to: '/bookings' },
      { label: 'Post a service request', to: '/post-request' },
      { label: 'My requests', to: '/my-requests' }
    );
  }
  if (role === 'mentor') {
    list.push(
      { label: 'Mentor portal', to: '/mentor-dashboard' },
      { label: 'Open requests', to: '/browse-requests' },
      { label: 'My proposals', to: '/my-applications' },
      { label: 'Bookings', to: '/bookings' }
    );
  }
  if (role === 'admin') list.push({ label: 'Admin console', to: '/admin' });
  list.push({ label: 'Notifications', to: '/notifications' }, { label: 'Raise a query', to: '/queries' });
  return list;
}
