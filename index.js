require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║   API de Test de Resolución de Problemas                   ║
║   Servidor ejecutándose en: http://localhost:${PORT}          ║
║   Ambiente: ${process.env.NODE_ENV || 'development'}                       ║
╚════════════════════════════════════════════════════════════╝
  `);
});

// Manejo de errores de conexión
process.on('unhandledRejection', (err) => {
  console.error('Error no manejado:', err);
  server.close(() => process.exit(1));
});
