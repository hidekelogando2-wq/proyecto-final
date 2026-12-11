# PideTech - Tienda de Tecnología

## Descripción del proyecto

PideTech es una tienda virtual de productos tecnológicos donde los usuarios pueden consultar productos, registrarse, iniciar sesión, agregar artículos al carrito y realizar pedidos.

El sistema cuenta con un área administrativa para gestionar los productos y los pedidos de la tienda.

## Tecnologías utilizadas

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

### Frontend
- HTML5
- CSS3
- JavaScript

## Funcionalidades principales

- Registro e inicio de sesión de usuarios.
- Autenticación mediante JWT.
- Visualización del catálogo de productos.
- Consulta de detalles de cada producto.
- Carrito de compras.
- Realización de pedidos.
- Consulta del historial de pedidos.
- Administración de productos.
- Gestión de pedidos y sus estados.
- Control de acceso según el rol del usuario.

## Estructura del proyecto

```text
proyecto-final/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── .gitignore
│   ├── app.js
│   └── package.json
│
├── frontend/
│   ├── css/
│   ├── js/
│   ├── index.html
│   ├── login.html
│   ├── registro.html
│   ├── producto.html
│   ├── carrito.html
│   ├── mis-pedidos.html
│   └── admin.html
│
└── README.md
```

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/hidekelogando2-wq/proyecto-final.git
```

### 2. Entrar en la carpeta del backend

```bash
cd proyecto-final/backend
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Configurar las variables de entorno

Crear un archivo `.env` dentro de `backend` y configurar:

MONGODB_URI=mongodb+srv://pidetech_equipo:PTSZyacEAcQALYQC@cluster0.r03mi26.mongodb.net/
PORT=3000
JWT_SECRET=1234567Tecnologia7654321


### 5. Ejecutar el servidor

```bash
npm run dev
```

El servidor estará disponible en:

```text
http://localhost:3000
```

### 6. Abrir el frontend

Abrir el archivo `frontend/index.html` en el navegador o utilizar Live Server desde Visual Studio Code.

## Seguridad

- Las contraseñas se almacenan cifradas mediante bcryptjs.
- Las rutas privadas requieren autenticación mediante JWT.
- Las funciones administrativas están protegidas por roles.
- El archivo `.env` no debe subirse al repositorio.

## Autores

Diego Estrella 2024-0628
Hidekel Ogando Lorenzo 2024-1426
Luis David Cabrera Reinoso 2025-1960
Christian Mariñez 2024-2383
