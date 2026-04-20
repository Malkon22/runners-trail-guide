const express = require('express');
const path = require('path');

// Importar rutas
const userRoutes = require('./routes/userRoutes');
const routeRoutes = require('./routes/routeRoutes');
const activityRoutes = require('./routes/activityRoutes');
const commentRoutes = require('./routes/commentRoutes');

const app = express();

// ─── Middlewares globales ────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (imágenes subidas)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Rutas de la API ─────────────────────────────────────────────────────────
app.use('/api/users', userRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/comments', commentRoutes);

// ─── Ruta raíz ───────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🏃 Runners Trail Guide API funcionando correctamente',
    version: '1.0.0',
    endpoints: {
      users: '/api/users',
      routes: '/api/routes',
      activities: '/api/activities',
      comments: '/api/comments',
    },
  });
});

// ─── Manejo de rutas no encontradas (404) ────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Ruta no encontrada: ${req.originalUrl}` });
});

// ─── Manejo global de errores ────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('💥 Error:', err.stack);

  // Error de ID de Mongoose inválido
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'ID inválido.' });
  }

  // Error de campo duplicado en MongoDB
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({ success: false, message: `El campo '${field}' ya está en uso.` });
  }

  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join('. ') });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Error interno del servidor.',
  });
});

module.exports = app;
