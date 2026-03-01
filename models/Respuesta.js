module.exports = (sequelize, Sequelize) => {
  const Respuesta = sequelize.define('Respuesta', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    id_usuario: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'usuarios',
        key: 'id'
      }
    },
    id_pregunta: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'preguntas',
        key: 'id'
      }
    },
    valor: {
      type: Sequelize.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 5
      }
    }
  }, {
    timestamps: false,
    tableName: 'respuestas'
  });

  return Respuesta;
};
