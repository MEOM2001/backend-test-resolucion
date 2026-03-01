const { Sequelize } = require('sequelize');
const dbConfig = require('../config/database');

const sequelize = new Sequelize(dbConfig);

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Importar modelos
db.Usuario = require('./Usuario')(sequelize, Sequelize);
db.Pregunta = require('./Pregunta')(sequelize, Sequelize);
db.Respuesta = require('./Respuesta')(sequelize, Sequelize);
db.Resultado = require('./Resultado')(sequelize, Sequelize);

// Definir asociaciones
db.Usuario.hasMany(db.Respuesta, { foreignKey: 'id_usuario', as: 'respuestas' });
db.Respuesta.belongsTo(db.Usuario, { foreignKey: 'id_usuario' });

db.Pregunta.hasMany(db.Respuesta, { foreignKey: 'id_pregunta', as: 'respuestas' });
db.Respuesta.belongsTo(db.Pregunta, { foreignKey: 'id_pregunta' });

db.Usuario.hasMany(db.Resultado, { foreignKey: 'id_usuario', as: 'resultados' });
db.Resultado.belongsTo(db.Usuario, { foreignKey: 'id_usuario' });

module.exports = db;
