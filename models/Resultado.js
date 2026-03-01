module.exports = (sequelize, Sequelize) => {
  const Resultado = sequelize.define('Resultado', {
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
    total_a: {
      type: Sequelize.INTEGER,
      defaultValue: 0
    },
    total_b: {
      type: Sequelize.INTEGER,
      defaultValue: 0
    },
    total_c: {
      type: Sequelize.INTEGER,
      defaultValue: 0
    },
    total_d: {
      type: Sequelize.INTEGER,
      defaultValue: 0
    },
    puntaje_total: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    perfil_final: {
      type: Sequelize.ENUM('Clarificador', 'Ideador', 'Desarrollador', 'Implementador'),
      allowNull: false
    },
    fecha_test: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.NOW
    }
  }, {
    timestamps: false,
    tableName: 'resultados'
  });

  return Resultado;
};
