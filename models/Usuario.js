const bcryptjs = require('bcryptjs');

module.exports = (sequelize, Sequelize) => {
  const Usuario = sequelize.define('Usuario', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nombre: {
      type: Sequelize.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    correo: {
      type: Sequelize.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    contrasena: {
      type: Sequelize.STRING(255),
      allowNull: false,
      validate: {
        len: [6, 255]
      }
    },
    fecha_registro: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.NOW
    }
  }, {
    timestamps: false,
    tableName: 'usuarios'
  });

  // Hook para encriptar contraseña antes de guardar
  Usuario.beforeCreate(async (usuario) => {
    if (usuario.contrasena) {
      const salt = await bcryptjs.genSalt(10);
      usuario.contrasena = await bcryptjs.hash(usuario.contrasena, salt);
    }
  });

  // Hook para encriptar contraseña en actualizaciones
  Usuario.beforeUpdate(async (usuario) => {
    if (usuario.changed('contrasena')) {
      const salt = await bcryptjs.genSalt(10);
      usuario.contrasena = await bcryptjs.hash(usuario.contrasena, salt);
    }
  });

  // Método para comparar contraseñas
  Usuario.prototype.validarContrasena = async function(contrasena) {
    return await bcryptjs.compare(contrasena, this.contrasena);
  };

  return Usuario;
};
