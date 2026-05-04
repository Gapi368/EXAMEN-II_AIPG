# 🔐 API REST Segura - Gestión de Usuarios

API REST construida con **NestJS** que implementa autenticación JWT, autorización basada en roles (RBAC) y persistencia en PostgreSQL (Aiven).

## 🚀 Stack Tecnológico

- **Framework**: NestJS 10
- **Base de datos**: PostgreSQL (Aiven) con TypeORM
- **Autenticación**: JWT + Passport
- **Encriptación**: bcrypt
- **Documentación**: Swagger/OpenAPI
- **Despliegue**: Render (backend) + Aiven (DB)

---

## 📋 Requisitos previos

- Node.js >= 18
- npm
- Cuenta en [Aiven](https://aiven.io) (base de datos PostgreSQL)
- Cuenta en [Render](https://render.com) (despliegue del backend)

---

## ⚙️ Instalación local

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/tu-repo.git
cd tu-repo

# Instalar dependencias
npm install

# Copiar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales reales

# Iniciar en modo desarrollo
npm run start:dev
```

La API estará disponible en `http://localhost:3000`
La documentación Swagger en `http://localhost:3000/api`

---

## 🌐 Variables de entorno

Crea un archivo `.env` basado en `.env.example`:

```env
# Base de datos PostgreSQL (Aiven)
DB_HOST=your-host.aivencloud.com
DB_PORT=12345
DB_USERNAME=avnadmin
DB_PASSWORD=your-password
DB_NAME=defaultdb
DB_SSL=true

# JWT
JWT_SECRET=tu-clave-secreta-muy-segura
JWT_EXPIRES_IN=1d

# Puerto
PORT=3000

# Usuarios iniciales (se crean automáticamente al iniciar)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=Admin1234!
ADMIN_NOMBRE=Administrador
DEVELOPER_USERNAME=developer
DEVELOPER_PASSWORD=Dev1234!
DEVELOPER_NOMBRE=Developer
```

---

## 🗂️ Estructura del proyecto

```
src/
├── auth/
│   ├── dto/
│   │   ├── login.dto.ts
│   │   └── register.dto.ts
│   ├── strategies/
│   │   └── jwt.strategy.ts
│   ├── auth.controller.ts
│   ├── auth.module.ts
│   └── auth.service.ts
├── common/
│   ├── decorators/
│   │   ├── current-user.decorator.ts
│   │   └── roles.decorator.ts
│   ├── enums/
│   │   └── role.enum.ts
│   └── guards/
│       ├── jwt-auth.guard.ts
│       └── roles.guard.ts
├── users/
│   ├── dto/
│   │   ├── create-user.dto.ts
│   │   └── update-user.dto.ts
│   ├── entities/
│   │   └── user.entity.ts
│   ├── users.controller.ts
│   ├── users.module.ts
│   └── users.service.ts
├── app.module.ts
└── main.ts
```

---

## 🔑 Endpoints

### Auth (públicos)

| Método | Endpoint         | Descripción                  |
|--------|-----------------|------------------------------|
| POST   | /auth/register  | Registrar nuevo usuario (rol USER) |
| POST   | /auth/login     | Iniciar sesión → obtener JWT |

### Users (requieren JWT)

| Método | Endpoint              | Roles permitidos        | Descripción                        |
|--------|-----------------------|-------------------------|------------------------------------|
| GET    | /users                | ADMIN, DEVELOPER, USER  | Ver usuarios (USER solo ve el suyo)|
| GET    | /users/:id            | ADMIN, DEVELOPER, USER  | Ver usuario por ID                 |
| POST   | /users                | DEVELOPER               | Crear usuario                      |
| PATCH  | /users/:id            | DEVELOPER               | Actualizar usuario                 |
| DELETE | /users/:id            | ADMIN                   | Eliminar usuario                   |
| PATCH  | /users/:id/make-admin | ADMIN                   | Promover a ADMIN                   |

---

## 👥 Roles del sistema

| Rol       | Descripción                                                      |
|-----------|------------------------------------------------------------------|
| USER      | Rol por defecto. Solo ve su propio perfil.                       |
| DEVELOPER | Puede crear y actualizar usuarios. Ve todos los usuarios.        |
| ADMIN     | Acceso total. Elimina usuarios y promueve a ADMIN.               |

---

## 🧪 Credenciales de prueba

| Usuario   | Contraseña  | Rol       |
|-----------|-------------|-----------|
| admin     | Admin1234!  | ADMIN     |
| developer | Dev1234!    | DEVELOPER |

---

## 📖 Uso de la API

### 1. Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "Admin1234!"}'
```

Respuesta:
```json
{
  "message": "Login exitoso",
  "access_token": "eyJhbGci...",
  "token_type": "Bearer",
  "user": { "id": "...", "username": "admin", "role": "ADMIN" }
}
```

### 2. Usar token en requests protegidos
```bash
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer eyJhbGci..."
```

### 3. Registrar nuevo usuario
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "María López",
    "username": "marialopez",
    "password": "MiPass123!"
  }'
```

---

## ☁️ Despliegue

### Base de datos en Aiven

1. Crear cuenta en [console.aiven.io](https://console.aiven.io)
2. Crear un servicio **PostgreSQL**
3. Copiar las credenciales de conexión (host, port, user, password, dbname)
4. Asegurarse de activar SSL

### Backend en Render

1. Crear cuenta en [render.com](https://render.com)
2. Crear nuevo **Web Service** conectando tu repositorio de GitHub
3. Configurar:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start:prod`
4. Agregar todas las variables de entorno del `.env.example`
5. Hacer deploy

---

## 🛡️ Seguridad implementada

- ✅ Contraseñas encriptadas con **bcrypt** (salt rounds: 10)
- ✅ Autenticación con **JWT** (expiración configurable)
- ✅ Guards: `JwtAuthGuard` + `RolesGuard`
- ✅ Validación con **class-validator** (whitelist + forbidNonWhitelisted)
- ✅ El rol **nunca** se acepta en el registro (siempre USER)
- ✅ Contraseñas **nunca** se exponen en responses
- ✅ SSL en conexión a base de datos

---

## 📚 Documentación Swagger

Disponible en `/api` una vez iniciada la aplicación.

Incluye para cada endpoint:
- Descripción detallada
- Request body con ejemplos
- Responses: 200, 201, 400, 401, 403, 409
- Autenticación Bearer JWT integrada

---

## 📝 Licencia

MIT
