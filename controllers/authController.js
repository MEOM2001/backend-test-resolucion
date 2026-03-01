const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpire } = require('../config/auth');
const db = require('../models');

const authController = {
  // Registro de nuevo usuario
  register: async (req, res) => {
    try {
      const { nombre, correo, contrasena } = req.body;

      // Validar campos obligatorios
      if (!nombre || !correo || !contrasena) {
        return res.status(400).json({
          error: 'Nombre, correo y contraseña son obligatorios'
        });
      }

      // Buscar si el usuario ya existe
      const usuarioExistente = await db.Usuario.findOne({ 
        where: { correo } 
      });

      if (usuarioExistente) {
        return res.status(409).json({
          error: 'El correo ya está registrado'
        });
      }

      // Crear nuevo usuario (la contraseña se encripta automáticamente por el hook)
      const usuario = await db.Usuario.create({
        nombre,
        correo,
        contrasena
      });

      // Generar token JWT
      const token = jwt.sign(
        { id: usuario.id, correo: usuario.correo },
        jwtSecret,
        { expiresIn: jwtExpire }
      );

      return res.status(201).json({
        mensaje: 'Usuario registrado exitosamente',
        usuario: {
          id: usuario.id,
          nombre: usuario.nombre,
          correo: usuario.correo
        },
        token
      });
    } catch (error) {
      console.error('Error en registro:', error);
      return res.status(500).json({
        error: 'Error al registrar usuario',
        detalles: error.message
      });
    }
  },

  // Login de usuario
  login: async (req, res) => {
    try {
      const { correo, contrasena } = req.body;

      // Validar campos obligatorios
      if (!correo || !contrasena) {
        return res.status(400).json({
          error: 'Correo y contraseña son obligatorios'
        });
      }

      // Buscar usuario por correo
      const usuario = await db.Usuario.findOne({ 
        where: { correo } 
      });

      if (!usuario) {
        return res.status(401).json({
          error: 'Credenciales inválidas'
        });
      }

      // Validar contraseña
      const contrasenaValida = await usuario.validarContrasena(contrasena);

      if (!contrasenaValida) {
        return res.status(401).json({
          error: 'Credenciales inválidas'
        });
      }

      // Generar token JWT
      const token = jwt.sign(
        { id: usuario.id, correo: usuario.correo },
        jwtSecret,
        { expiresIn: jwtExpire }
      );

      return res.status(200).json({
        mensaje: 'Login exitoso',
        usuario: {
          id: usuario.id,
          nombre: usuario.nombre,
          correo: usuario.correo
        },
        token
      });
    } catch (error) {
      console.error('Error en login:', error);
      return res.status(500).json({
        error: 'Error al iniciar sesión',
        detalles: error.message
      });
    }
  }
};

module.exports = authController;
