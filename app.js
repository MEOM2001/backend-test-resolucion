const express = require('express');
const cors = require('cors');
const db = require('./models');

// Importar rutas
const authRoutes = require('./routes/auth');
const preguntasRoutes = require('./routes/preguntas');
const testRoutes = require('./routes/test');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sincronizar base de datos
db.sequelize.sync({ alter: true })
  .then(() => console.log('Base de datos sincronizada'))
  .catch(err => console.error('Error al sincronizar BD:', err));

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/preguntas', preguntasRoutes);
app.use('/api/test', testRoutes);

// Ruta de bienvenida
app.get('/api', (req, res) => {
  res.json({
    mensaje: 'Bienvenido a la API de Test de Resolución de Problemas',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      preguntas: '/api/preguntas',
      test: '/api/test'
    }
  });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    ruta: req.path
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Error interno del servidor',
    detalles: err.message
  });
});

module.exports = app;
