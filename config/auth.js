module.exports = {
  jwtSecret: process.env.JWT_SECRET || 'tu_secreto_muy_seguro_cambiar_en_produccion',
  jwtExpire: '7d',
  bcryptRounds: 10
};
