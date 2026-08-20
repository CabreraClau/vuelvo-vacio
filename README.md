# Vuelvo Vacío

Vuelvo Vacío conecta camiones con capacidad disponible en sus viajes de retorno con empresas que necesitan mover mercadería en una ruta compatible.

Este repositorio contiene el comienzo del MVP: una aplicación web mobile-first y un backend organizado como monolito modular en capas.

## Estado actual

- Inicio mobile-first con oportunidades de retorno representativas.
- API de oportunidades destacadas.
- Endpoint de salud.
- Primera documentación de arquitectura y decisiones técnicas.
- Sin pagos, mapas, GPS, chat ni matching avanzado.

## Tecnologías

- React, Vite y TypeScript para la interfaz.
- NestJS y TypeScript para la API.
- pnpm para gestionar el workspace.
- PostgreSQL y Drizzle están previstos para el siguiente incremento, cuando incorporemos persistencia real.

## Ejecutar localmente

Requisitos:

- Node.js 22 LTS o 24 LTS.
- pnpm 11.

```bash
pnpm install
pnpm dev
```

La interfaz queda disponible en `http://localhost:5173` y la API en `http://localhost:3000/api`.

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
  architecture/   Arquitectura y límites
  adr/            Decisiones y sus motivos
```

La documentación de arquitectura explica las reglas que deben mantenerse a medida que evolucione el producto.

## Documentación

- [Alcance del MVP](docs/product/mvp.md)
- [Arquitectura](docs/architecture.md)
- [Registro de decisiones](docs/README.md)
