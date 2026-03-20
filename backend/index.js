require('dotenv').config({ path: '../.env' });
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

// Routes
const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const projectsRoutes = require('./routes/projects');
const associationsRoutes = require('./routes/associations');
const messagesRoutes = require('./routes/messages');
const searchRoutes = require('./routes/search');
const aiRoutes = require('./routes/ai');
const adminRoutes = require('./routes/admin');
const contactRoutes = require('./routes/contact');
const accompagnementRoutes = require('./routes/accompagnement');
const pricingRoutes = require('./routes/pricing');
const blogRoutes = require('./routes/blog');
const sectorsRoutes = require('./routes/sectors');
const supportRoutes = require('./routes/support');
const visitsRoutes = require('./routes/visits');

const app = express();
const PORT = process.env.PORT || 5000;

// ========================
// Middleware de sécurité
// ========================
app.use(helmet({
    crossOriginResourcePolicy: false,
}));
app.use(cors({
    origin: process.env.NODE_ENV === 'production'
        ? ['https://assobis.be', 'https://www.assobis.be']
        : ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200,
    message: 'Trop de requêtes, réessayez dans 15 minutes.',
});
app.use(limiter);

// Body parsing et logs
// Webhook Stripe doit être avant express.json pour le raw body verification
app.use('/api/pricing/webhook', express.raw({ type: 'application/json' }));

app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));

// Servir les fichiers statiques (images uploadées)
app.use('/public', (req, res, next) => {
    console.log(`[Static] Request: ${req.url}`);
    next();
}, express.static(path.join(__dirname, 'public')));

// ========================
// Routes API
// ========================
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/associations', associationsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/accompagnement', accompagnementRoutes);
app.use('/api/pricing', pricingRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/sectors', sectorsRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/visits', visitsRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        service: 'Assobis API',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        env: process.env.NODE_ENV,
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ error: `Route ${req.originalUrl} non trouvée` });
});

// Error handler global
app.use((err, req, res, next) => {
    const errorLog = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl}\n${err.stack}\n\n`;
    fs.appendFileSync(path.join(__dirname, 'error_debug.log'), errorLog);
    console.error('❌ Erreur non gérée:', err.stack);
    res.status(500).json({ error: 'Erreur interne du serveur' });
});

// Démarrage avec Socket.io
const http = require('http');
const server = http.createServer(app);
const { initSocket } = require('./socket');

initSocket(server);

// Démarrage des workers
const { startBoostWorker } = require('./services/boostWorker');
startBoostWorker();

server.listen(PORT, '0.0.0.0', () => {
    console.log(`
  ╔══════════════════════════════════════╗
  ║       🇧🇪  ASSOBIS API v1.0.0         ║
  ║  Serveur démarré sur le port ${PORT}     ║
  ║  Mode: ${process.env.NODE_ENV || 'development'}             ║
  ╚══════════════════════════════════════╝
  `);
});

module.exports = app;
