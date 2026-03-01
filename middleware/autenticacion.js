const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/auth');

const verificarToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ 
      error: 'Token no proporcionado' 
    });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.usuario = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ 
      error: 'Token inválido o expirado' 
    });
  }
};

module.exports = verificarToken;
