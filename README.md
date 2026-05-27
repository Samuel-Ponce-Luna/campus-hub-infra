# Campus Hub Infra

Repositorio de infraestructura para ejecutar la practica completa con una arquitectura realista: frontend, gateway, tres microservicios, una base de datos por microservicio y servicios de soporte.

## Servicios Docker

| Servicio | Puerto host | Responsabilidad |
| --- | --- | --- |
| `edge-proxy` | `8080` | Entrada unica Nginx para frontend y API |
| `frontend` | interno `80` | Interfaz React funcional |
| `gateway` | `3000` | API REST y autenticacion JWT |
| `students-ms` | interno `3011` | Microservicio TCP de estudiantes |
| `students-db` | `5433` | Postgres aislado para estudiantes |
| `courses-ms` | interno `3012` | Microservicio TCP de cursos |
| `courses-db` | `5434` | Postgres aislado para cursos |
| `enrollments-ms` | interno `3013` | Microservicio TCP de matriculas |
| `enrollments-db` | `5435` | Postgres aislado para matriculas |
| `adminer` | `8081` | Consola web para inspeccionar las bases |
| `redis` | `6379` | Servicio de cache/infra preparado para evolucionar |

## Arquitectura

```mermaid
flowchart LR
  C["Cliente HTTP"] --> P["Nginx edge-proxy :8080"]
  P --> F["Frontend React"]
  P --> G["Gateway NestJS :3000"]
  G --> S["students-ms TCP :3011"]
  G --> K["courses-ms TCP :3012"]
  G --> E["enrollments-ms TCP :3013"]
  S --> SDB["students-db Postgres"]
  K --> CDB["courses-db Postgres"]
  E --> EDB["enrollments-db Postgres"]
  A["Adminer :8081"] --> SDB
  A --> CDB
  A --> EDB
```

## Arranque

Desde este repositorio:

```bash
cp .env.example .env
docker compose up --build
```

La API queda disponible en:

```text
http://localhost:8080/api/v1
```

El frontend queda disponible en:

```text
http://localhost:8080
```

Adminer queda disponible en:

```text
http://localhost:8081
```

Para entrar en una base desde Adminer usa:

- Servidor: `students-db`, `courses-db` o `enrollments-db`
- Usuario y password: los valores de `.env`
- Base de datos: el nombre correspondiente de `.env`

## Smoke test

Con todos los contenedores levantados:

```bash
node scripts/smoke-test.mjs
```

El script hace login, crea un estudiante, crea un curso, crea una matricula y valida que la relacion se pueda listar.

## Coleccion Postman

Importa:

```text
postman/campus-hub.postman_collection.json
```

Primero ejecuta `Login`; la coleccion guarda el token para el resto de peticiones.

## Repositorios de la organizacion

La entrega esta pensada como cinco repositorios independientes:

1. `campus-hub-gateway`
2. `campus-hub-students-ms`
3. `campus-hub-courses-ms`
4. `campus-hub-enrollments-ms`
5. `campus-hub-infra`
6. `campus-hub-frontend`

Si tienes GitHub CLI autenticado y la organizacion creada, puedes publicar todos con:

```powershell
.\scripts\publish-repos.ps1 -Organization nombre-de-tu-organizacion -Visibility public
```

## Comandos utiles

```bash
docker compose ps
docker compose logs -f gateway
docker compose logs -f students-ms
docker compose down
docker compose down -v
```

## Criterios cubiertos

- README propio en cada repositorio.
- Gateway funcional adaptado a un CRUD academico, no a bookings.
- Tres microservicios adicionales con CRUD y contratos TCP.
- Autenticacion JWT.
- Relacion entre CRUDs mediante matriculas.
- Infraestructura Docker realista con bases de datos separadas, proxy, Adminer y servicio Redis preparado.

## Autor

Practica desarrollada para U.T.5 - Actividad 2, arquitectura de gateway con microservicios NestJS.
