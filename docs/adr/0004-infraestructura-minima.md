# ADR-0004: infraestructura mínima durante el MVP

- Estado: aceptado
- Fecha: 2026-08-20

## Contexto

El producto todavía no tiene tráfico ni operación que justifique una plataforma distribuida. Cada componente adicional aumenta instalación, despliegue, monitoreo y conocimientos necesarios para mantenerlo.

## Decisión

Ejecutar y desplegar la aplicación directamente desde sus scripts de pnpm, sin Docker por ahora. Mantener un solo backend, un frontend web y, cuando corresponda, una base PostgreSQL administrada.

Las operaciones son síncronas. No se incorporan microservicios, colas, CQRS, Redis, Kubernetes ni integración de pagos. Las versiones de Node y pnpm se fijan en el repositorio y el build se valida en integración continua.

## Consecuencias

Positivas:

- puesta en marcha y diagnóstico sencillos;
- menor costo y superficie operativa;
- menos diferencias entre desarrollo conceptual y producción.

Negativas:

- el entorno local depende más de herramientas instaladas;
- las tareas lentas comparten recursos con las solicitudes HTTP;
- no existe aislamiento de fallos por componente.

## Alternativas descartadas

- **Docker desde el inicio:** es portable, pero añade otra herramienta y archivos antes de necesitarlos.
- **Colas/workers:** no hay tareas lentas o volumen demostrado que compensen su operación.
- **Servicios separados:** no existen requisitos distintos de escala, seguridad o despliegue.

## Cuándo revisar

Revisar Docker si aparecen diferencias repetidas entre entornos o el proveedor de despliegue lo requiere. Evaluar workers o colas cuando una tarea supere de forma sostenida el tiempo razonable de una petición, necesite reintentos durables o afecte la disponibilidad de la API.
