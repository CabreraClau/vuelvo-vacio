# ADR-0002: TypeScript de extremo a extremo y pnpm

- Estado: aceptado
- Fecha: 2026-08-20

## Contexto

La aplicación necesita una interfaz mobile-first, una API HTTP y un entorno que un desarrollador pueda instalar y comprender con rapidez. Conviene reducir cambios de lenguaje y mantener versiones y comandos consistentes.

## Decisión

Usar:

- Node.js LTS y TypeScript estricto;
- NestJS para la API REST;
- React con Vite para la aplicación web mobile-first;
- pnpm para dependencias, scripts y workspace;
- PostgreSQL cuando se incorpore persistencia real.

El frontend y el backend permanecen en el mismo repositorio. Solo se crea un paquete de contratos compartidos cuando exista un contrato consumido por ambos; no se comparten entidades de dominio ni modelos de base de datos con la web.

## Consecuencias

Positivas:

- un solo ecosistema y sistema de tipos;
- instalación rápida y dependencias explícitas con pnpm;
- convenciones estables en la API;
- build estático simple para la web.

Negativas:

- NestJS añade conceptos y decoradores propios;
- React no ofrece por sí solo capacidades móviles nativas;
- compartir TypeScript puede tentar a acoplar la interfaz al modelo interno.

## Alternativas descartadas

- **Aplicación nativa/React Native:** no se necesitan publicación en tiendas, GPS en segundo plano ni APIs nativas para validar el MVP.
- **Dos repositorios:** añadirían coordinación y versionado sin equipos o ciclos de despliegue separados.
- **Java, .NET u otro backend:** son opciones válidas, pero aumentarían el cambio de contexto sin aportar una ventaja concreta al equipo actual.

## Cuándo revisar

Revisar la interfaz si aparecen necesidades nativas comprobadas. Revisar la separación de repositorios solo si frontend y backend desarrollan ciclos de vida realmente independientes.
