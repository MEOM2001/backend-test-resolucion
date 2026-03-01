# Diagramas y Arquitectura

## Diagrama Entidad-Relación

```
┌─────────────────────────────┐
│        USUARIOS             │
├─────────────────────────────┤
│ id (PK)                     │
│ nombre (VARCHAR)            │
│ correo (VARCHAR, UNIQUE)    │
│ contrasena (VARCHAR)        │
│ fecha_registro (DATETIME)   │
└────────────────┬────────────┘
                 │
        ┌────────┴───────────┬──────────────┐
        │                    │              │
        ↓                    ↓              ↓
┌──────────────────┐  ┌─────────────┐  ┌──────────────────┐
│   RESPUESTAS     │  │ RESULTADOS  │  │   (otras tablas) │
├──────────────────┤  ├─────────────┤  └──────────────────┘
│ id (PK)          │  │ id (PK)     │
│ id_usuario (FK)  │  │ id_usuario  │
│ id_pregunta (FK)─┼─→│ (FK)        │
│ valor (INT 1-5)  │  │ total_a     │
└──────────────────┘  │ total_b     │
        ↑             │ total_c     │
        │             │ total_d     │
        │             │ puntaje_    │
    ┌───┴────┐        │ total       │
    │         │        │ perfil_    │
┌───────────────────┐  │ final       │
│   PREGUNTAS       │  │ fecha_test  │
├───────────────────┤  └─────────────┘
│ id (PK)           │
│ enunciado (TEXT)  │
│ categoria (ENUM)  │
│                   │
│ Categorías:       │
│ A = Clarificador  │
│ B = Ideador       │
│ C = Desarrollador │
│ D = Implementador │
└───────────────────┘
```

## Flujo de Autenticación

```
┌──────────────┐
│   Frontend   │
└──────┬───────┘
       │
       │ 1. POST /auth/register
       │ {nombre, correo, contrasena}
       ↓
   ┌─────────────────┐
   │     Backend     │
   │   (Validar)    │
   └────┬────────────┘
        │
        │ 2. Hash contraseña (bcrypt)
        │
        ↓
   ┌──────────────┐
   │   BD: INSERT │
   │   usuario    │
   └────┬─────────┘
        │
     ┌──┴────────────────────┐
     │ 3. Generar JWT token  │
     │    (válido 7 días)    │
     └──┬───────────────────┐
        │                  │
        │ 4. Response       │
        │ 201 Created       │
        │ {token, usuario}  │
        ↓                   │
┌──────────────┐    ┌──────────────────┐
│   Frontend   │←───┤  Backend         │
│ (Guardar     │    │  (JWT response)  │
│  token)      │    └──────────────────┘
└──────────────┘

Autenticación en Requests Posteriores:

Header: Authorization: Bearer {token}
                               ↓
                        ┌──────────────────┐
                        │ Middleware       │
                        │ Verificar Token  │
                        │ (Valido? No exp?)│
                        └────┬─────────────┘
                             │
                      ┌──────┴──────┐
                      │   Token     │
                      │   inválido? │
                      └──┬──────┬───┘
                    NO   │      │   SÍ
                         ↓      ↓
                    Continuar  401 Unauthorized
```

## Flujo de Procesamiento de Test

```
┌──────────────────────────────────┐
│  Usuario autenticado recibe      │
│        37 preguntas              │
└──────────┬───────────────────────┘
           │
           │ Usuario responde en Frontend
           │
           ↓
┌──────────────────────────────────┐
│  POST /test/submit               │
│  Headers: Authorization: Bearer  │
│  Body: {respuestas: [37]}        │
└──────────┬───────────────────────┘
           │
           ↓
    ┌──────────────────────┐
    │ Validar Respuestas   │
    │ ✓ 37 respuestas      │
    │ ✓ Valores 1-5        │
    │ ✓ IDs de preguntas   │
    └──────────┬───────────┘
               │
               ↓
    ┌──────────────────────┐
    │  Solicitar Categorías│
    │  de Preguntas a BD   │
    └──────────┬───────────┘
               │
               ↓
    ┌──────────────────────┐
    │  Mapear Respuestas   │
    │  a Categorías        │
    │                      │
    │  Preguntas 1-10 → A  │
    │  Preguntas 11-20 → B │
    │  Preguntas 21-30 → C │
    │  Preguntas 31-37 → D │
    └──────────┬───────────┘
               │
               ↓
    ┌──────────────────────┐
    │ Sumar Totales x Cat. │
    │                      │
    │ total_A = Σ(A)       │
    │ total_B = Σ(B)       │
    │ total_C = Σ(C)       │
    │ total_D = Σ(D)       │
    └──────────┬───────────┘
               │
               ↓
    ┌──────────────────────┐
    │ Calcular Puntaje     │
    │ Total                │
    │                      │
    │ puntaje_total =      │
    │ total_A + B + C + D  │
    └──────────┬───────────┘
               │
               ↓
    ┌──────────────────────┐
    │ Determinar Perfil    │
    │ (Max score wins)     │
    │                      │
    │ IF total_A > max:    │
    │   perfil = A         │
    │ ELSE IF total_B...   │
    └──────────┬───────────┘
               │
               ↓
    ┌──────────────────────┐
    │ Iniciar Transacción  │
    │ BD                   │
    └──────────┬───────────┘
               │
        ┌──────┴─┬──────────┐
        │         │          │
        ↓         ↓          ↓
  ┌─────────┐ ┌──────────┐ ┌─────────┐
  │ Guardar │ │ Guardar  │ │ Guardar │
  │ 37      │ │ Resultado│ │ Auditoría
  │ Respuestas
  │ en BD   │ │ en BD    │ │ (opcional)
  └────┬────┘ └────┬─────┘ └────┬────┘
       │           │            │
       └─────┬─────┴────┬───────┘
             │          │
             ↓          │
    ┌──────────────────┐│
    │ Confirmar Trans. ││
    │ (COMMIT)         │└─→ Todo exitoso COMMIT
    └────────┬─────────┘
             │
          ┌──┴────────────────────┐
          │  ERROR?                │
          │  Rollback Transacción  │
          └──┬───────────────────┐
             │                   │
        NO   │                   │ SÍ
             ↓                   ↓
    ┌──────────────────┐  ┌─────────────────┐
    │ Response 200 OK  │  │ Response 500    │
    │ {resultado,      │  │ Error Procesando│
    │  perfil_final,   │  │ Test            │
    │  totales, score} │  │ (Rollback hecho)│
    └────────┬─────────┘  └─────────────────┘
             │
             ↓
    ┌──────────────────┐
    │  Frontend        │
    │  Muestra Perfil  │
    │  y Score         │
    └──────────────────┘
```

## Arquitectura de la API

```
┌────────────────────────────────────────────────────────────┐
│                      FRONTEND (SPA)                        │
│         (React, Vue, Angular - Otra carpeta)              │
└────────────────┬─────────────────────────────────────────┘
                 │
    ┌────────────┴────────────┐
    │  HTTP/REST Requests     │
    └────────────┬────────────┘
                 │
         ┌───────↓──────────────────────────────────┐
         │       EXPRESS SERVER (Puerto 3000)       │
         │   ┌─────────────────────────────────┐   │
         │   │    CORS & Body Parser           │   │
         │   │    (Middleware)                 │   │
         │   └─────────────────────────────────┘   │
         ├───────────────────────────────────────┤
         │                ROUTES                  │
         │  ┌──────────┐  ┌─────────┐  ┌────────┐ │
         │  │ /auth    │  │/preguntas│  │ /test  │ │
         │  ├──────────┤  ├─────────┤  ├────────┤ │
         │  │register  │  │obtenerAll│ │submit  │ │
         │  │login     │  │obtenerById│ │resultados
         │  └──────────┘  └─────────┘  └────────┘ │
         │                                        │
         │            CONTROLLERS                │
         │  ┌─────────────────────────────────┐  │
         │  │ authController                  │  │
         │  │ preguntasController             │  │
         │  │ testController ← LÓGICA NEGOCIO│  │
         │  └─────────────────────────────────┘  │
         │                                        │
         │           MIDDLEWARE                  │
         │  ┌─────────────────────────────────┐  │
         │  │ autenticacion (JWT)             │  │
         │  │ Error Handling                  │  │
         │  └─────────────────────────────────┘  │
         └───────┬──────────────────────────────┘
                 │
        ┌────────↓─────────────────┐
        │  SEQUELIZE ORM           │
        │  (Data Abstraction)      │
        └────────┬─────────────────┘
                 │
        ┌────────↓─────────────────┐
        │   SQLITE3 (Desarrollo)   │
        │   Database               │
        │                          │
        │  ┌─────────────────────┐ │
        │  │ database.sqlite     │ │
        │  │ (Archivo binario)   │ │
        │  └─────────────────────┘ │
        └──────────────────────────┘

FLUJO DE DATOS:

Usuario → Frontend → HTTP Request → Express Server 
    ↓           ↓
Routes → Middleware (JWT) → Controllers → Models 
    ↓                            ↓
Sequelize ORM → SQL ↓ → SQLite Database 
    ↓
Resultado guardado + Query de datos 
    ↓ 
Response JSON → Frontend → Mostrar Resultado
```

## Ciclo de Vida de un Test

```
Usuario         Frontend        Backend         Base de Datos
  │                │               │                    │
  │─ Registrarse ─→│               │                    │
  │                │ POST /register│                    │
  │                │──────────────→│                    │
  │                │               │ Hash password      │
  │                │               │                    │
  │                │               │ INSERT Usuario    │
  │                │               │───────────────────→│
  │                │               │ OK, generaToken    │
  │                │←──────────────│                    │
  │              [Token]           │                    │
  │                                                      │
  │ Continúa semanalmente o diariamente                │
  │                │               │                    │
  │─ Tomar Test ──→│               │                    │
  │  (contesta)    │ GET /preguntas│                    │
  │                │──────────────→│                    │
  │                │               │ SELECT * Preguntas │
  │                │               │───────────────────→│
  │                │               │ [37 preguntas]    │
  │                │←──────────────│                    │
  │            [37 Qs]             │                    │
  │                │               │                    │
  │ Contesta todas │               │                    │
  │   37 Qs (1-5)  │               │                    │
  │                │               │                    │
  │─ Enviar Resp ─→│               │                    │
  │                │POST /test    │                    │
  │                │/submit        │                    │
  │                │──────────────→│                    │
  │                │               │ Validar37 Respuesta
  │                │               │ Mapear a Categorías
  │                │               │ Calcular Totales   │
  │                │               │ Determinar Perfil  │
  │                │               │                    │
  │                │               │ BEGIN TRANSACTION  │
  │                │               │                    │
  │                │               │ INSERT 37 Respuesta│
  │                │               │───────────────────→│
  │                │               │ INSERT Resultado   │
  │                │               │───────────────────→│
  │                │               │ COMMIT             │
  │                │               │                    │
  │                │←──────────────│ Resultado OK       │
  │            [Perfil]            │                    │
  │ Ve su perfil y puntuación      │                    │
  │                │               │                    │
  │─ Ver Historial→│               │                    │
  │                │GET /test      │                    │
  │                │/resultados/:id│                    │
  │                │──────────────→│                    │
  │                │               │ SELECT * Resultados│
  │                │               │ WHERE usuario_id   │
  │                │               │───────────────────→│
  │                │               │ [histórico]        │
  │                │←──────────────│                    │
  │            [Historial]         │                    │
  │ Ve mejora en el tiempo         │                    │
```

## Capas de Aplicación

```
┌─────────────────────────┐
│    PRESENTATION LAYER   │
│  (Frontend - Separado)  │
│  Responsabilidad:       │
│  - UI/UX                │
│  - Formularios          │
│  - Visualización datos  │
└────────────┬────────────┘
             │
      REST API (HTTP)
             │
┌────────────↓────────────┐
│   APPLICATION LAYER     │
│    (Controllers)        │
│  Responsabilidad:       │
│  - Procesar requests    │
│  - Validar input        │
│  - Orquestar lógica     │
└────────────┬────────────┘
             │
┌────────────↓────────────────────┐
│   BUSINESS LOGIC LAYER          │
│   (testController.js)           │
│  Responsabilidad:               │
│  - Sumar valores                │
│  - Calcular perfiles            │
│  - Aplicar reglas de negocio    │
│  - Mantener transacciones       │
└────────────┬────────────────────┘
             │
┌────────────↓────────────┐
│   DATA ACCESS LAYER     │
│   (Sequelize Models)    │
│  Responsabilidad:       │
│  - Mapeo ORM            │
│  - Validaciones BD      │
│  - Queries              │
└────────────┬────────────┘
             │
┌────────────↓────────────┐
│   DATABASE LAYER        │
│   (SQLite)              │
│  Responsabilidad:       │
│  - Almacenar datos      │
│  - Mantener integridad  │
│  - Garantizar ACID      │
└─────────────────────────┘
```

---

**Diagramas versión 1.0** | Febrero 2026

