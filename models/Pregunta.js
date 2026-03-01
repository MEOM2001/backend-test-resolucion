module.exports = (sequelize, Sequelize) => {
  const Pregunta = sequelize.define('Pregunta', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    enunciado: {
      type: Sequelize.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    categoria: {
      type: Sequelize.ENUM('A', 'B', 'C', 'D'),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    }
  }, {
    timestamps: false,
    tableName: 'preguntas'
  });

  return Pregunta;
};
