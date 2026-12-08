# Backend — Veterinaria San Marcos

API RESTful del **Grupo 2** para la gestión integral de la clínica **Veterinaria San Marcos**, desarrollada en Node.js con Express, conectada a PostgreSQL en AWS RDS y desplegada en AWS EC2.

## Enlaces del proyecto y despliegue
- **Repositorio Backend:** https://github.com/Matiasytorres/backend_vet_san_marcos
- **Repositorio Frontend:** https://github.com/ItaloCarmonaM/Ev2_vet_san_marcos
- **API Base URL (AWS EC2):** `http://3.229.45.167:3000/api/v1`
- **Health Check:** `http://3.229.45.167:3000/api/v1/health`
- **Documentación Interactiva (Swagger):** http://3.229.45.167:3000/api/docs/
- **Aplicación Frontend (AWS EC2):** http://3.90.107.107:5173

## Integrantes
- **Ítalo Carmona** (`it.carmona@duocuc.cl`) — GitHub: `ItaloCarmonaM`
- **Camilo Peña** (`ca.penag@duocuc.cl`) — GitHub: `lokiinsano` / `archivohtml`
- **Matías Yañez** (`mat.yanezt@duocuc.cl`) — GitHub: `Matiasytorres`

## Tecnologías
- **Node.js + Express** (arquitectura por capas: rutas, controladores, modelos y middlewares)
- **PostgreSQL** alojado en **AWS RDS** (`pg` con pool de conexiones)
- **Autenticación y Seguridad:** JWT (`jsonwebtoken`), hash de contraseñas con `bcryptjs` y control de acceso basado en roles (`dueno_mascota`, `recepcionista`, `administrador`)
- **Documentación API:** Swagger UI / OpenAPI 3.0
- **Despliegue:** AWS EC2 (Ubuntu)

## Diagrama Entidad-Relación

```mermaid
erDiagram
    USUARIOS ||--o{ CITAS : solicita
    USUARIOS ||--o{ ATENCIONES : registra
    USUARIOS ||--o{ VACUNAS : posee
    CATEGORIAS ||--o{ SERVICIOS : agrupa
    SERVICIOS ||--o{ CITAS : incluye
    CITAS ||--o| ATENCIONES : genera

    USUARIOS {
        int id PK
        varchar nombre
        varchar email UK
        varchar telefono
        varchar password_hash
        varchar rol
        boolean activo
        timestamp creado_en
    }

    CATEGORIAS {
        int id PK
        varchar nombre UK
        text descripcion
        boolean activo
    }

    SERVICIOS {
        int id PK
        varchar codigo UK
        varchar nombre
        int categoria_id FK
        varchar especie
        varchar duracion
        int precio
        text observaciones
        boolean activo
    }

    CITAS {
        int id PK
        int usuario_id FK
        varchar mascota_nombre
        varchar especie
        int servicio_id FK
        date fecha
        varchar hora
        text motivo
        varchar estado
        int precio_final
        text observaciones_recepcion
        timestamp creado_en
    }

    ATENCIONES {
        int id PK
        int cita_id FK
        int usuario_id FK
        int veterinario_id FK
        varchar mascota_nombre
        text diagnostico
        text tratamiento
        text observaciones
        timestamp fecha_atencion
    }

    VACUNAS {
        int id PK
        int usuario_id FK
        varchar mascota_nombre
        varchar nombre_vacuna
        date fecha_aplicacion
        date proxima_dosis
        text observaciones
    }
```

### Reglas e integridad de datos
- **Unicidad:** `usuarios.email`, `categorias.nombre` y `servicios.codigo` (correlativo automático `SRV-XXX`) tienen restricción `UNIQUE`.
- **Integridad referencial:** las claves foráneas usan `ON DELETE RESTRICT` para impedir eliminar categorías con servicios asociados o servicios/usuarios con historial de citas.
- **Borrado lógico:** los usuarios no se eliminan físicamente; se desactivan mediante `activo = false`.
- **Conflictos horarios:** el sistema valida disponibilidad antes de confirmar o agendar bloques horarios, retornando HTTP `409 Conflict` si el horario ya está ocupado.

## Diagramas de Secuencia

### 1. Autenticación y emisión de JWT

```mermaid
sequenceDiagram
    actor Usuario
    participant Frontend as React (Vite)
    participant API as Express API
    participant DB as PostgreSQL (RDS)

    Usuario->>Frontend: Ingresa email y contraseña
    Frontend->>API: POST /api/v1/auth/login
    API->>DB: SELECT * FROM usuarios WHERE email = $1
    DB-->>API: Registro de usuario (password_hash, activo, rol)
    API->>API: Verifica bcrypt.compare() y estado activo
    API-->>Frontend: 200 OK { accessToken }
    Frontend->>API: GET /api/v1/auth/me (Bearer Token)
    API-->>Frontend: 200 OK { id, nombre, email, telefono, rol }
```

### 2. Solicitud y confirmación de cita

```mermaid
sequenceDiagram
    actor Dueno as Dueño Mascota
    actor Recepcion as Recepcionista / Admin
    participant API as Express API
    participant DB as PostgreSQL (RDS)

    Dueno->>API: POST /api/v1/citas (Bearer Token)
    API->>DB: Verifica disponibilidad y calcula precio_final
    DB-->>API: Inserta cita con estado "Pendiente"
    API-->>Dueno: 201 Created { cita }

    Recepcion->>API: PATCH /api/v1/citas/:id/estado { estado: "Confirmada" }
    API->>DB: Verifica conflicto horario en fecha y hora
    alt Horario disponible
        DB-->>API: UPDATE citas SET estado = 'Confirmada'
        API-->>Recepcion: 200 OK { cita actualizada }
    else Bloque ocupado
        API-->>Recepcion: 409 Conflict { mensaje }
    end
```

## Endpoints de la API (`/api/v1`)

### Sistema y Autenticación
| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Público | Verifica estado del servidor y conexión a PostgreSQL. |
| `POST` | `/auth/register` | Público | Registra un nuevo usuario con rol `dueno_mascota`. |
| `POST` | `/auth/login` | Público | Autentica credenciales y retorna token JWT. |
| `GET` | `/auth/me` | Autenticado | Retorna el perfil del usuario en sesión. |
| `PATCH` | `/auth/me` | Autenticado | Actualiza nombre, correo o teléfono del usuario en sesión. |

### Categorías y Servicios
| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/categorias` | Público | Lista categorías activas y conteo de servicios asociados. |
| `POST` | `/categorias` | `administrador` | Crea una nueva categoría de servicios. |
| `PUT` | `/categorias/:id` | `administrador` | Actualiza nombre o descripción de una categoría. |
| `DELETE` | `/categorias/:id` | `administrador` | Elimina una categoría (retorna `409` si tiene servicios asociados). |
| `GET` | `/servicios` | Público | Lista el catálogo completo de servicios con su categoría. |
| `GET` | `/servicios/:id` | Público | Obtiene el detalle de un servicio por ID o código. |
| `POST` | `/servicios` | `administrador` | Crea un servicio asociado a `categoria_id` y genera su código. |
| `PUT` | `/servicios/:id` | `administrador` | Modifica los datos de un servicio existente. |
| `DELETE` | `/servicios/:id` | `administrador` | Elimina un servicio del catálogo. |

### Citas, Atenciones y Vacunas
| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/citas` | Autenticado | Lista citas propias (`dueno_mascota`) o todas (`personal`). |
| `GET` | `/citas/ocupadas` | Público | Lista bloques de fecha y hora ya reservados. |
| `POST` | `/citas` | `dueno_mascota` | Solicita una nueva cita en estado `Pendiente`. |
| `PATCH` | `/citas/:id/estado` | `recepcionista`, `administrador` | Cambia estado (`Confirmada`, `Propuesta`, `Completada`, `Cancelada`). |
| `GET` | `/atenciones` | Autenticado | Lista historial de atenciones clínicas. |
| `POST` | `/atenciones` | `recepcionista`, `administrador` | Registra diagnóstico y tratamiento de una atención. |
| `GET` | `/vacunas` | Autenticado | Lista vacunas y estado de vigencia (*Al día*, *Próxima a vencer*, *Vencida*). |
| `POST` | `/vacunas` | `recepcionista`, `administrador` | Registra una nueva dosis aplicada a una mascota. |

### Usuarios, Panel y Reportes
| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/usuarios` | `administrador` | Lista todos los usuarios registrados. |
| `POST` | `/usuarios` | `administrador` | Crea un usuario asignando su rol. |
| `PATCH` | `/usuarios/:id` | `administrador` | Edita datos de un usuario específico. |
| `PATCH` | `/usuarios/:id/rol` | `administrador` | Cambia el rol de un usuario. |
| `PATCH` | `/usuarios/:id/estado` | `administrador` | Activa o desactiva una cuenta (`activo`). |
| `GET` | `/usuarios/:id/citas` | `recepcionista`, `administrador` | Obtiene historial de citas y resumen por estado de un usuario. |
| `GET` | `/panel/resumen` | `recepcionista`, `administrador` | Indicadores generales de citas, ingresos y pacientes. |
| `GET` | `/panel/items-criticos` | `recepcionista`, `administrador` | Alertas de citas pendientes y vacunas próximas a vencer o vencidas. |

## Configuración y ejecución local

1. Clonar el repositorio e instalar dependencias:
   ```bash
   git clone [https://github.com/Matiasytorres/backend_vet_san_marcos.git](https://github.com/Matiasytorres/backend_vet_san_marcos.git)
   cd backend_vet_san_marcos
   npm install
   ```
2. Crear el archivo `.env` en la raíz del proyecto:
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=vet_san_marcos
   DB_USER=postgres
   DB_PASSWORD=tu_password
   JWT_SECRET=clave_secreta_segura_de_al_menos_32_caracteres
   CORS_ORIGIN=http://localhost:5173
   ```
3. Ejecutar el script de base de datos y levantar el servidor:
   ```bash
   npm start
   ```