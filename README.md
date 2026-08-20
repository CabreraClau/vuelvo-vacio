# Vuelvo Vacío

Vuelvo Vacío conecta camiones con capacidad disponible en sus viajes de retorno con empresas que necesitan mover mercadería en una ruta compatible.

Este repositorio contiene un incremento funcional del MVP: una aplicación web mobile-first y una API organizada como monolito modular en capas.

## Estado actual

El flujo disponible permite explorar el problema hasta la consulta de oportunidades:

- navegación mobile-first por Inicio, Buscar/Oportunidades, Publicar, Actividad y Perfil;
- publicación de un viaje de retorno o de una carga;
- consulta y filtro en la web de oportunidades por origen y destino;
- detalle de una oportunidad desde el resultado seleccionado;
- actividad con los viajes y cargas publicados durante la ejecución actual, filtrable por tipo;
- perfil demostrativo del plan mensual por camión, sin cobro ni control de acceso;
- API REST para viajes, cargas, oportunidades y salud.

> **Persistencia transitoria:** los viajes y las cargas se guardan solamente en la memoria del proceso de la API. Al reiniciar la API, los datos creados se pierden y se restauran los datos iniciales. Este incremento sirve para validar navegación, formularios y contratos; no debe usarse todavía para operaciones reales.

## Tecnologías

- React, Vite y TypeScript para la interfaz.
- NestJS y TypeScript para la API.
- pnpm para gestionar el workspace.
- PostgreSQL y autenticación quedan para el próximo incremento técnico.

## Ejecutar localmente

Requisitos:

- Node.js 22 LTS o 24 LTS.
- pnpm 11.

```bash
pnpm install
pnpm dev
```

La interfaz queda disponible en `http://localhost:5173` y la API en `http://localhost:3000/api`.

## API disponible

| Método | Ruta | Uso |
| --- | --- | --- |
| `GET` | `/api/health` | comprobar que la API responde |
| `GET` | `/api/trips` | consultar viajes de la ejecución actual |
| `POST` | `/api/trips` | publicar un viaje de retorno |
| `GET` | `/api/shipments` | consultar cargas de la ejecución actual |
| `POST` | `/api/shipments` | publicar una carga |
| `GET` | `/api/opportunities` | consultar la lista de oportunidades |

Los `GET` devuelven colecciones envueltas en `trips`, `shipments` u `opportunities`. Los `POST` responden con la entidad creada y estado `201`; rechazan textos vacíos, rutas con origen y destino iguales, fechas inválidas o pasadas, kg menores o iguales a cero y cantidades de pallets que no sean enteros no negativos. El filtro y el detalle de oportunidades se resuelven en la web a partir de la lista; no hay query params ni endpoint `/:id` en este incremento.

## Comprobaciones

```bash
pnpm check
```

El comando verifica tipos, pruebas y build de todos los paquetes.

## Estructura

```text
apps/
  api/   Backend NestJS
  web/   Frontend React/Vite
docs/
  architecture.md Arquitectura y límites
  adr/            Decisiones y sus motivos
  product/        Alcance funcional
```

La documentación de arquitectura explica las reglas que deben mantenerse a medida que evolucione el producto.

## Documentación

- [Alcance del MVP](docs/product/mvp.md)
- [Arquitectura](docs/architecture.md)
- [Registro de decisiones](docs/README.md)
