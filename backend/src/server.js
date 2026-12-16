const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
  console.error('FATAL: JWT_SECRET environment variable is required. Set it in backend/.env before starting.');
  process.exit(1);
}
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const scholarshipsRoutes = require('./routes/scholarships');
const mentorsRoutes = require('./routes/mentors');
const bookingsRoutes = require('./routes/bookings');
const liveSessionsRoutes = require('./routes/liveSessions');
const paymentsRoutes = require('./routes/payments');
const notificationsRoutes = require('./routes/notifications');
const studentsRoutes = require('./routes/students');
const statsRoutes = require('./routes/stats');
const connectionsRoutes = require('./routes/connections');
const serviceRequestsRoutes = require('./routes/serviceRequests');
const postsRoutes = require('./routes/posts');
const queriesRoutes = require('./routes/queries');
const adminRoutes = require('./routes/admin');
const messagesRoutes = require('./routes/messages');
const chatRoutes = require('./routes/chat');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigin = process.env.FRONTEND_URL || '*';
app.use(
  cors({
    origin: allowedOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '5mb' }));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/scholarships', scholarshipsRoutes);
app.use('/api/mentors', mentorsRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/live-sessions', liveSessionsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/connections', connectionsRoutes);
app.use('/api/service-requests', serviceRequestsRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/queries', queriesRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/chat', chatRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ScholarSphere API',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

app.listen(PORT, () => {
  console.log(`ScholarSphere backend server running on http://localhost:${PORT}`);
});
