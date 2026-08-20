# Arquitectura del MVP

## Objetivo

Vuelvo Vacío conecta capacidad disponible de un camión con una necesidad de carga. Este incremento valida el primer tramo del flujo con el menor costo operativo posible:

`publicar → consultar y filtrar → ver detalle → revisar actividad`

La arquitectura prioriza, en este orden:

1. código fácil de leer y cambiar por una sola persona;
2. reglas de negocio correctas y probables de probar;
3. despliegue simple;
4. seguridad entre usuarios y organizaciones;
5. rendimiento suficiente para un piloto.

No se diseña por anticipado para una escala que todavía no existe.

## Vista general

El sistema es un **monolito modular en capas**. React entrega la interfaz mobile-first y consume una API REST de NestJS. Backend y frontend usan TypeScript y viven en el mismo repositorio administrado con pnpm.

```text
Navegador móvil
      │ HTTPS / JSON
      ▼
React + Vite
      │ /api
      ▼
NestJS (un proceso y un despliegue)
  └─ marketplace
       ├─ viajes
       ├─ cargas
       ├─ oportunidades
       └─ estado en memoria de MarketplaceService
      │
      ▼
Memoria del proceso (transitoria)
```

No hay Docker ni servicios separados. La aplicación se instala, ejecuta y prueba con pnpm. `MarketplaceService` conserva viajes y cargas en memoria para validar el flujo: reiniciar la API elimina lo publicado y restaura las semillas. PostgreSQL y autenticación corresponden al próximo incremento técnico; al sumar una segunda implementación se extraerá un puerto de persistencia, sin alterar controladores ni reglas del dominio.

## Límites de módulos

Los módulos representan áreas del negocio, no tablas ni pantallas. En el código actual solo `marketplace` está activo. Los demás nombres conservan límites de decisiones ya tomadas, pero no describen funciones implementadas ni comprometen su construcción.

| Módulo | Estado | Responsabilidad propia |
| --- | --- | --- |
| `marketplace` | implementado | viajes, cargas, consulta de oportunidades y actividad |
| `identity` | próximo incremento | cuentas, organizaciones, sesión y roles |
| `fleet` | límite conceptual | camiones, capacidad y estado activo |
| `subscriptions` | decisión de negocio, sin implementación | período mensual y habilitación de cada camión activo |

Por ahora, `marketplace` mantiene juntos viajes, cargas y oportunidades porque forman el flujo que se está validando. Solo se dividirá si el código demuestra un límite estable, no por cantidad de archivos.

Cada tabla o colección tiene un módulo dueño. Compartir una base de datos no autoriza consultas cruzadas arbitrarias.

## Capas dentro de un módulo

```text
http ───────► application ───────► domain
                    │                 ▲
                    ▼                 │
              infrastructure ─────────┘
```

- **`domain`**: entidades, valores, estados y reglas puras. No importa NestJS, HTTP ni una biblioteca de base de datos.
- **`application`**: casos de uso que coordinan el dominio, permisos y transacciones.
- **`infrastructure`**: implementaciones de persistencia y servicios externos requeridos por los casos de uso.
- **`http`**: controladores, validación de entrada, serialización y traducción de errores a respuestas REST.

Estas son direcciones de dependencia, no una obligación de crear cuatro carpetas vacías. Un módulo pequeño puede empezar con pocos archivos y separarse cuando exista lógica real.

### Reglas de dependencia

1. Un controlador llama a un caso de uso; no contiene reglas ni consulta la base directamente.
2. Un caso de uso puede usar dominio y puertos explícitos. No depende de controladores.
3. El dominio no conoce frameworks, transporte, persistencia ni variables de entorno.
4. Infraestructura depende hacia adentro e implementa los puertos que realmente se necesiten.
5. Un módulo consume casos de uso o contratos públicos de otro módulo; nunca sus controladores, tablas o repositorios internos.
6. Una transacción pertenece al caso de uso que mantiene la invariante.
7. Cuando se incorpore `identity`, autenticación y autorización se verificarán en el borde, pero la propiedad de un recurso también se protegerá en el caso de uso.
8. No se crean repositorios genéricos, factories, interfaces o eventos si solo tienen una implementación y no aíslan una dependencia real.

## Organización del repositorio

La estructura objetivo puede crecer de esta forma:

```text
apps/
  api/src/modules/<modulo>/
  web/src/features/<funcionalidad>/
packages/
  contracts/        # solo contratos realmente compartidos
docs/
```

En el frontend se agrupa por funcionalidad (`trips`, `shipments`, `proposals`, `profile`) y no en grandes carpetas globales de componentes. Un componente se vuelve compartido después de su segundo uso claro. Los contratos compartidos contienen tipos de la API, no entidades internas del backend.

## Datos y consistencia

El estado actual vive en colecciones privadas de `MarketplaceService`, dentro del módulo `marketplace`:

- los `POST` de viajes y cargas modifican únicamente el proceso de API en ejecución;
- los `GET` y la pantalla Actividad leen ese mismo estado;
- al reiniciar la API se pierden las publicaciones y se recuperan los datos iniciales;
- instancias distintas no comparten información;
- no existe todavía identidad, propiedad de datos ni aislamiento entre usuarios.

Por estas limitaciones, el incremento es una demostración funcional y no un sistema de producción. No debe recibir datos sensibles ni operaciones reales.

No existe todavía una interfaz de repositorio: crearla con una sola implementación transitoria no aportaba valor. Al incorporar PostgreSQL y migraciones versionadas en el próximo incremento, se extraerá el puerto según las operaciones que los casos de uso ya necesitan. Autenticación se incorpora en ese mismo incremento para asociar los datos persistentes con su propietario. Estas sustituciones deben respetar los contratos HTTP actuales salvo que una validación de producto justifique cambiarlos.

Los contratos actuales son deliberadamente pequeños:

- `GET /api/trips` y `GET /api/shipments` devuelven las colecciones de actividad;
- `POST /api/trips` y `POST /api/shipments` validan y crean una publicación;
- `GET /api/opportunities` devuelve la lista completa;
- el filtro por origen/destino y el detalle se resuelven en React, sin query params ni ruta `/:id`.

Las reglas del dominio rechazan textos obligatorios vacíos, rutas con el mismo origen y destino, fechas inválidas o pasadas, peso/capacidad en kg menor o igual a cero y cantidades de pallets que no sean enteros no negativos. El borde HTTP traduce esas infracciones a respuestas `400`.

## Suscripción y acceso

El modelo comercial acordado cobra una mensualidad por cada camión activo. No hay cobro por viaje ni pasarela de pagos.

Una suscripción conserva al menos:

- camión;
- estado;
- comienzo y fin del período;
- origen del cambio (`manual` inicialmente);
- administrador responsable y fecha del cambio.

En este incremento, Perfil solo comunica el plan: la API no registra, cobra ni hace cumplir suscripciones. La estructura anterior expresa la regla de negocio acordada, no una capacidad disponible.

## Escenarios de calidad iniciales

Son objetivos verificables, no garantías de escala futura.

| Atributo | Escenario | Respuesta esperada / medida |
| --- | --- | --- |
| Modificabilidad | Cambia una regla de compatibilidad entre viaje y carga. | El cambio queda en `marketplace/domain`, sus pruebas y, si corresponde, un DTO; no requiere modificar módulos ajenos ni el adaptador de persistencia. |
| Contrato HTTP | Se envía una publicación inválida. | La API responde con un error de validación y no agrega un elemento parcial al repositorio. |
| Ciclo de datos | Se reinicia la API durante la demostración. | El estado vuelve de manera explícita a los datos iniciales; README y UI no presentan este almacenamiento como durable. |
| Desplegabilidad | Una versión aprobada se construye desde el repositorio. | `pnpm check` verifica tipos, pruebas y build de frontend y backend sin servicios distribuidos. |
| Usabilidad móvil | Una persona publica un viaje desde una pantalla de 360 px de ancho. | No hay desplazamiento horizontal; campos y errores son legibles; la acción principal es alcanzable y el flujo puede completarse solo con teclado táctil. |
| Navegación | Se publica correctamente un viaje o una carga. | La web confirma el resultado, actualiza datos y lleva a Actividad sin exigir una recarga manual. |

Para el próximo incremento, la aceptación mínima es que los datos sobrevivan un reinicio y que una publicación quede asociada a una identidad autenticada.

## Tradeoffs aceptados

- **Monolito modular:** reduce despliegues, fallos de red y operación, a cambio de no escalar o desplegar módulos por separado.
- **Capas livianas:** hacen visibles las reglas y dependencias, a cambio de algunos archivos adicionales. No se replicará una plantilla ceremonial en módulos triviales.
- **NestJS:** aporta convenciones, validación e inyección de dependencias, a cambio de dependencia del framework en los bordes.
- **TypeScript en toda la aplicación:** reduce cambios de contexto y facilita compartir contratos, a cambio de no elegir lenguajes especializados por componente.
- **React web mobile-first:** permite compartir por enlace y desplegar rápido, a cambio de menos integración nativa y capacidades offline que una aplicación móvil.
- **Memoria dentro del servicio durante la validación:** permite iterar sin esquema, interfaz prematura ni servicio externo, a cambio de perder datos al reiniciar y mezclar temporalmente caso de uso y almacenamiento.
- **PostgreSQL como próximo adaptador:** aportará durabilidad y transacciones, a cambio de migraciones y operación de base de datos.
- **Plan mensual solo demostrativo:** permite comunicar el modelo comercial, pero todavía no restringe publicaciones ni representa cobros reales.
- **Sin Docker:** baja la barrera de desarrollo inicial, a cambio de depender más de versiones locales; se mitiga fijando Node y pnpm en el repositorio y validando en CI.
- **Procesamiento síncrono:** hace el flujo observable y sencillo, a cambio de no aislar tareas lentas.

## Fuera de alcance del incremento actual

No se incorporan por ahora:

- microservicios;
- CQRS o event sourcing;
- colas, event bus o workers;
- Redis o caché distribuida;
- Kubernetes o Docker;
- GraphQL;
- integración con una pasarela de pagos;
- chat, GPS en segundo plano u operación offline completa.

La lista expresa límites actuales, no una promesa de implementación posterior.
