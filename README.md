# Segundo Parcial — Programación III

Aplicación cliente-servidor desarrollada con **Spring Boot** (backend) y **React Native + Expo** (frontend móvil), que implementa un CRUD completo para la entidad **Producto**.

---

## Tecnologías utilizadas

| Capa | Tecnología |
|---|---|
| Backend | Java 17, Spring Boot 3.2, Spring Data JPA, Hibernate |
| Base de datos | MySQL 8 |
| Frontend móvil | React Native 0.81, Expo SDK 54 |
| Navegación | React Navigation v7 (Stack Navigator) |
| HTTP Client | Axios |

---

## Entidad: Producto

La entidad principal del sistema es **Producto**, que representa un artículo de inventario con los siguientes atributos:

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | Long | Identificador único (autoincremental) |
| `nombre` | String | Nombre del producto (obligatorio) |
| `descripcion` | String | Descripción opcional del producto |
| `precio` | Double | Precio unitario en Quetzales (mayor a 0) |
| `stock` | Integer | Cantidad disponible en inventario (≥ 0) |

---

## Operaciones CRUD implementadas

| Operación | Método HTTP | Endpoint | Descripción |
|---|---|---|---|
| Listar todos | `GET` | `/api/productos` | Retorna todos los productos |
| Buscar por ID | `GET` | `/api/productos/{id}` | Retorna un producto específico |
| Buscar por nombre | `GET` | `/api/productos/buscar?nombre=X` | Búsqueda parcial por nombre |
| Crear | `POST` | `/api/productos` | Crea un nuevo producto |
| Actualizar | `PUT` | `/api/productos/{id}` | Actualiza un producto existente |
| Eliminar | `DELETE` | `/api/productos/{id}` | Elimina un producto por ID |

---

## Arquitectura del Backend

El backend sigue la arquitectura en capas estándar de Spring Boot:

```
Controller  →  Service  →  Repository  →  Base de datos (MySQL)
```

- **`Producto.java`** — Entidad JPA mapeada a la tabla `productos` en MySQL.
- **`ProductoRepository.java`** — Interfaz que extiende `JpaRepository`, provee operaciones CRUD sin implementación manual.
- **`ProductoService.java`** — Lógica de negocio: validaciones y orquestación de operaciones.
- **`ProductoController.java`** — Expone los endpoints REST con `@RestController`. Incluye `@CrossOrigin(origins = "*")` para permitir peticiones desde la app móvil.

---

## Arquitectura del Frontend

```
App.js (Navegación)
├── ListaProductos.js   →  Pantalla principal con lista, búsqueda y acciones
└── FormularioProducto.js  →  Pantalla de creación y edición
        ↓
services/api.js  →  Configuración de Axios apuntando al backend
```

---

## Cómo se conecta React Native con Spring Boot

La comunicación entre la app móvil y el backend ocurre mediante **peticiones HTTP REST** usando la librería **Axios**:

```
Celular (Expo Go)
      │
      │  HTTP Request (JSON)
      ▼
192.168.1.14:8080  ←  IP local de la computadora donde corre el backend
      │
      │  Spring Boot procesa la petición
      ▼
MySQL  ←  Base de datos productos_db
```

1. El archivo `services/api.js` configura la `baseURL` con la IP local del servidor.
2. Cada pantalla importa las funciones de `api.js` (`listarProductos`, `crearProducto`, etc.).
3. Las funciones realizan peticiones HTTP al backend Spring Boot.
4. Spring Boot procesa, consulta MySQL y devuelve la respuesta en formato **JSON**.
5. La app actualiza el estado de React Native con los datos recibidos y re-renderiza la UI.

```js
// services/api.js — Ejemplo de configuración
const api = axios.create({
  baseURL: 'http://192.168.1.14:8080/api/productos',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});
```

---

## Estructura del Proyecto

```
Segundo Parcial/
├── backend/                          ← Spring Boot
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/main/java/com/umg/productos/
│       ├── ProductosApplication.java
│       ├── controller/ProductoController.java
│       ├── model/Producto.java
│       ├── repository/ProductoRepository.java
│       └── service/ProductoService.java
│
└── frontend/                         ← React Native + Expo
    ├── App.js
    ├── app.json
    ├── index.js
    ├── services/api.js
    └── screens/
        ├── ListaProductos.js
        └── FormularioProducto.js
```

---

## Cómo ejecutar el proyecto

### Requisitos previos
- Java 17+
- Maven 3.9+
- MySQL 8 corriendo (usuario: `root`, contraseña: `M4t4m0r0s_`)
- Node.js 18+
- App **Expo Go** instalada en el celular
- Celular y computadora en la **misma red WiFi**

### 1. Iniciar el Backend

```bash
cd backend
java -jar target/productos-0.0.1-SNAPSHOT.jar
```

La base de datos `productos_db` y la tabla `productos` se crean automáticamente al iniciar.

### 2. Iniciar el Frontend

```bash
cd frontend
npm install
npx expo start --clear
```

Escanear el QR con Expo Go. Si el celular no se conecta a la API, actualizar la IP en `frontend/services/api.js`:

```js
const BASE_URL = 'http://TU_IP_LOCAL:8080/api/productos';
```

---

## Autor

**Marlon Matamoros**  
Universidad Mariano Gálvez de Guatemala — Programación III  
Segundo Parcial — 2026
