# Guía de Implementación a Producción

## 🚀 Pasos Previos a Producción

### 1. Cambiar a PostgreSQL

#### Instalar PostgreSQL
```bash
npm install pg pg-hstore
```

#### Actualizar config/database.js

```javascript
require('dotenv').config();

const env = process.env.NODE_ENV || 'development';

const config = {
  development: {
    dialect: 'sqlite',
    storage: './database.sqlite',
    logging: console.log
  },
  production: {
    dialect: 'postgres',
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
};

module.exports = config[env];
```

### 2. Configurar Variables de Entorno para Producción

Crear `.env` (no commitar este archivo):

```env
PORT=5000
NODE_ENV=production

# Database
DB_HOST=tu-db-server.postgres.database.azure.com
DB_PORT=5432
DB_USER=admin
DB_PASSWORD=tu_contraseña_muy_segura
DB_NAME=problema_solving_test

# JWT
JWT_SECRET=una_cadena_aleatoria_muy_larga_y_segura_minimo_32_caracteres
JWT_EXPIRE=7d

# API
API_URL=https://api.tudominio.com
```

### 3. Actualizar package.json

```json
{
  "scripts": {
    "start": "node index.js",
    "dev": "nodemon index.js",
    "db:sync": "NODE_ENV=production node scripts/syncDb.js",
    "db:seed": "NODE_ENV=production node scripts/seedDatabase.js"
  }
}
```

### 4. Seguridad

#### Validar todas las variables de entorno
```bash
npm install joi  # Para validar env vars
```

Crear `config/env.js`:

```javascript
const Joi = require('joi');

const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(3000),
  JWT_SECRET: Joi.string().required().min(32),
  JWT_EXPIRE: Joi.string().default('7d'),
  DB_HOST: Joi.string().when('NODE_ENV', {
    is: 'production',
    then: Joi.required()
  }),
  DB_PORT: Joi.number().default(5432),
  DB_USER: Joi.string().when('NODE_ENV', {
    is: 'production',
    then: Joi.required()
  }),
  DB_PASSWORD: Joi.string().when('NODE_ENV', {
    is: 'production',
    then: Joi.required()
  }),
  DB_NAME: Joi.string().when('NODE_ENV', {
    is: 'production',
    then: Joi.required()
  })
}).unknown();

const { value, error } = envSchema.prefs({ errors: { label: 'key' } }).validate(process.env);

if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

module.exports = value;
```

### 5. Logging en Producción

Añadir Winston para logging:

```bash
npm install winston
```

Crear `config/logger.js`:

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  defaultMeta: { service: 'api' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

module.exports = logger;
```

### 6. Rate Limiting

```bash
npm install express-rate-limit
```

Actualizar `app.js`:

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // límite de 100 requests por ventana
});

app.use(limiter);
```

### 7. Validación de Entrada (Helmet)

```bash
npm install helmet
```

Actualizar `app.js`:

```javascript
const helmet = require('helmet');

app.use(helmet()); // Añade headers de seguridad HTTP
```

### 8. Compresión de Respuestas

```bash
npm install compression
```

Actualizar `app.js`:

```javascript
const compression = require('compression');

app.use(compression()); // Comprime respuestas gzip
```

## 📋 Checklist de Deployment

- [ ] Cambiar a PostgreSQL
- [ ] Configurar variables de entorno seguras
- [ ] Cambiar JWT_SECRET a algo seguro (mínimo 32 caracteres)
- [ ] NODE_ENV=production
- [ ] Desactivar logging de SQL en producción
- [ ] Implementar rate limiting
- [ ] Añadir helmet para seguridad headers
- [ ] Configurar CORS solo para dominios permitidos
- [ ] Implementar logging centralizado
- [ ] Backup automático de BD
- [ ] Monitoreo y alertas
- [ ] SSL/TLS en todas las conexiones
- [ ] Testing en ambiente staging antes de production

## 🔒 CORS en Producción

Actualizar `app.js`:

```javascript
const cors = require('cors');

const corsOptions = {
  origin: process.env.FRONTEND_URL || 'https://tudominio.com',
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
```

## 📊 Monitoreo Recomendado

1. **Uptime**: Ping el endpoint `/api` cada 5 minutos
2. **Errores HTTP**: Alertar si >5% de respuestas son 5xx
3. **Performance**: Alertar si response time>500ms
4. **BD Connection**: Verificar pool de conexiones
5. **Logs**: Revisar errores a diario

## 🔄 Rollback Plan

```bash
# Si necesitas revertir a versión anterior:
git checkout <commit-hash>
npm install
npm run db:sync  # Sequelize hace migrations automáticas
npm start
```

## 🚀 Opciones de Hosting

### Opción 1: Heroku
```bash
# 1. Instalar Heroku CLI
npm install -g heroku

# 2. Login y crear app
heroku login
heroku create tu-app-nombre

# 3. Agregar PostgreSQL
heroku addons:create heroku-postgresql:hobby-dev

# 4. Deploy
git push heroku main
```

### Opción 2: Azure App Service
1. Crear App Service Plan
2. Crear Web App
3. Configurar Application Settings con env vars
4. Conectar repositorio GitHub para CI/CD

### Opción 3: AWS EC2
```bash
# 1. SSH a instancia
ssh -i key.pem ec2-user@instance-ip

# 2. Instalar Node.js y npm
curl -fsSL https://rpm.nodesource.com/setup_16.x | sudo bash -
sudo yum install nodejs

# 3. Clonar repo y instalar
git clone tu-repo
cd Backend
npm install

# 4. Instalar PM2 para mantener app viva
npm install -g pm2
pm2 start index.js --name "api"
pm2 startup
pm2 save

# 5. Configurar Nginx como reverse proxy
```

### Opción 4: Docker

Crear `Dockerfile`:

```dockerfile
FROM node:16-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "index.js"]
```

Crear `.dockerignore`:

```
node_modules
npm-debug.log
.env
.git
.gitignore
database.sqlite*
```

Construir y ejecutar:

```bash
docker build -t problema-solving-api .
docker run -p 3000:3000 problema-solving-api
```

## 📈 Escabilidad Futura

Si necesitas escalar:

1. **Caché**: Redis para cachear preguntas y resultados
2. **Queue**: Bull/RabbitMQ para procesamiento asincrónico de resultados
3. **BD**: Replicación de PostgreSQL
4. **API**: Load balancing con Nginx
5. **CDN**: Cloudflare para assets estáticos
6. **Monitoring**: Datadog o New Relic

Ejemplo con Redis:

```bash
npm install redis
```

```javascript
const redis = require('redis');
const client = redis.createClient({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT
});

// En preguntasController.js:
router.get('/', async (req, res) => {
  const cached = client.get('preguntas');
  if (cached) {
    return res.json(JSON.parse(cached));
  }
  
  const preguntas = await db.Pregunta.findAll();
  client.setex('preguntas', 3600, JSON.stringify(preguntas)); // 1 hora
  res.json(preguntas);
});
```

## 🔄 CI/CD con GitHub Actions

Crear `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '16'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm test
      
      - name: Deploy to Heroku
        run: git push heroku main
        env:
          HEROKU_API_KEY: ${{ secrets.HEROKU_API_KEY }}
```

## 📞 Soporte en Producción

- **Logs centralizados**: Cloudwatch, LogRocket, o similar
- **Error tracking**: Sentry, Rollbar
- **Performance monitoring**: New Relic, Datadog
- **Uptime monitoring**: UptimeRobot, Pingdom

## ✅ Validación Pre-Deployment

```bash
# 1. Verificar que no hay logs sensibles
grep -r "password\|secret\|token" . --include="*.js" | grep -v node_modules

# 2. Verificar dependencias vulnerables
npm audit

# 3. Compilar y verificar
npm run db:sync

# 4. Prueba local en modo producción
NODE_ENV=production npm start
```

---

**Guía de Deploy versión 1.0** | Febrero 2026
