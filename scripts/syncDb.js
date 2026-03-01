require('dotenv').config();
const db = require('../models');

const sincronizarDB = async () => {
  try {
    console.log('Sincronizando base de datos...');
    await db.sequelize.sync({ alter: true });
    console.log('✓ Base de datos sincronizada exitosamente');
    process.exit(0);
  } catch (error) {
    console.error('✗ Error al sincronizar base de datos:', error);
    process.exit(1);
  }
};

sincronizarDB();
