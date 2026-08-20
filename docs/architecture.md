# Arquitectura del MVP

## Objetivo

Vuelvo Vacío conecta capacidad disponible de un camión con una necesidad de carga. El primer producto debe validar este flujo con el menor costo operativo posible:

`publicar → encontrar compatibilidad → cotizar → aceptar → contactar → confirmar resultado`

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
  ├─ identidad
  ├─ flota
  ├─ marketplace
  ├─ suscripciones
  ├─ notificaciones
  └─ administración
      │
      ▼
PostgreSQL (cuando se incorpore persistencia real)
```

Al comienzo no hay Docker ni servicios separados. La aplicación se instala, ejecuta y prueba con pnpm. PostgreSQL se agrega cuando el primer flujo vertical requiera conservar datos; ese cambio debe entrar detrás de los adaptadores de persistencia, sin alterar las reglas del dominio.

## Límites de módulos

Los módulos representan áreas del negocio, no tablas ni pantallas.

| Módulo | Responsabilidad propia | No debe hacer |
| --- | --- | --- |
| `identity` | cuentas, organizaciones, sesión y roles | decidir si una suscripción habilita un camión |
| `fleet` | camiones, capacidad y estado activo | cobrar, cotizar cargas o aceptar operaciones |
| `marketplace` | viajes, cargas, compatibilidad, propuestas y estado de una operación | autenticar usuarios o modificar períodos de suscripción |
| `subscriptions` | período mensual y habilitación de cada camión activo | integrar pagos durante el MVP |
| `notifications` | registrar y presentar avisos dentro de la aplicación | contener decisiones del marketplace |
| `backoffice` | casos de uso administrativos y auditoría básica | escribir directamente en tablas de otros módulos |

Para el MVP, `marketplace` mantiene juntos viajes, cargas, propuestas y operaciones porque cambian como parte del mismo flujo. Se dividirá únicamente si el código o el equipo demuestran un límite estable, no por cantidad de archivos.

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
7. Autenticación y autorización se verifican en el borde, pero la propiedad de un recurso también se protege en el caso de uso.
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

- PostgreSQL será la única fuente persistente cuando se incorpore.
- Los cambios de esquema se harán mediante migraciones versionadas.
- Fechas se almacenan en UTC; la interfaz muestra la zona horaria correspondiente.
- Dinero se representa como entero en la unidad mínima más un código de moneda, nunca como `float`.
- Estados como `published`, `accepted`, `completed` o `cancelled` cambian mediante casos de uso, no mediante actualizaciones genéricas.
- Aceptar una propuesta y reservar la capacidad deben ocurrir en una misma transacción.

Durante el prototipo se permiten adaptadores en memoria, siempre que no se presenten como persistencia de producción ni obliguen al dominio a conocerlos.

## Suscripción y acceso

El modelo inicial cobra una mensualidad por cada camión activo. No hay cobro por viaje ni pasarela de pagos.

Una suscripción conserva al menos:

- camión;
- estado;
- comienzo y fin del período;
- origen del cambio (`manual` inicialmente);
- administrador responsable y fecha del cambio.

Una suscripción vigente habilita nuevas publicaciones para ese camión. Su vencimiento no cancela operaciones ya aceptadas. El administrador activa o renueva el período manualmente. Una futura integración de pagos deberá invocar el mismo caso de uso de activación, sin insertar reglas del proveedor en `fleet` o `marketplace`.

## Escenarios de calidad iniciales

Son objetivos verificables, no garantías de escala futura.

| Atributo | Escenario | Respuesta esperada / medida |
| --- | --- | --- |
| Modificabilidad | Cambia una regla de compatibilidad entre viaje y carga. | El cambio queda en `marketplace/domain`, sus pruebas y, si corresponde, un DTO; no requiere tocar autenticación, flota ni persistencia. |
| Modificabilidad | Se reemplaza la activación manual por un proveedor de pagos. | Se agrega un adaptador y un punto de entrada en `subscriptions`; el caso de uso de habilitación y los consumidores conservan su contrato. |
| Seguridad | Un usuario intenta leer o modificar una publicación de otra organización mediante un id válido. | La API responde `403` o `404`, no modifica datos y registra el intento relevante; existe una prueba de integración. |
| Consistencia | Dos solicitudes intentan aceptar al mismo tiempo propuestas incompatibles para la misma capacidad. | Como máximo una se confirma; la otra recibe un conflicto y no queda ningún estado parcial. |
| Desplegabilidad | Una versión aprobada se publica desde el repositorio. | Un build reproducible de pnpm genera frontend y backend; se despliega una aplicación y las migraciones fallan de forma visible antes de servir tráfico incompatible. |
| Usabilidad móvil | Una persona publica un viaje desde una pantalla de 360 px de ancho. | No hay desplazamiento horizontal; campos y errores son legibles; la acción principal es alcanzable y el flujo puede completarse solo con teclado táctil. |
| Rendimiento | El piloto consulta oportunidades con filtros y paginación. | La API devuelve una página sin cargar todas las filas ni ejecutar una consulta por resultado; el objetivo inicial es p95 menor a 500 ms del lado servidor bajo carga de piloto. |

Los números se revisarán con mediciones reales. No se agrega caché o infraestructura distribuida antes de demostrar una necesidad.

## Tradeoffs aceptados

- **Monolito modular:** reduce despliegues, fallos de red y operación, a cambio de no escalar o desplegar módulos por separado.
- **Capas livianas:** hacen visibles las reglas y dependencias, a cambio de algunos archivos adicionales. No se replicará una plantilla ceremonial en módulos triviales.
- **NestJS:** aporta convenciones, validación e inyección de dependencias, a cambio de dependencia del framework en los bordes.
- **TypeScript en toda la aplicación:** reduce cambios de contexto y facilita compartir contratos, a cambio de no elegir lenguajes especializados por componente.
- **React web mobile-first:** permite compartir por enlace y desplegar rápido, a cambio de menos integración nativa y capacidades offline que una aplicación móvil.
- **Una base PostgreSQL:** simplifica transacciones y respaldo, a cambio de límites físicos más débiles entre módulos.
- **Suscripción manual:** valida el modelo sin integrar pagos, a cambio de trabajo administrativo y riesgo de desactualización; se mitiga con auditoría y fechas explícitas.
- **Sin Docker:** baja la barrera de desarrollo inicial, a cambio de depender más de versiones locales; se mitiga fijando Node y pnpm en el repositorio y validando en CI.
- **Procesamiento síncrono:** hace el flujo observable y sencillo, a cambio de no aislar tareas lentas. Notificaciones externas, colas y reintentos se evaluarán cuando exista esa carga.

## Fuera de alcance arquitectónico actual

No se incorporan por ahora:

- microservicios;
- CQRS o event sourcing;
- colas, event bus o workers;
- Redis o caché distribuida;
- Kubernetes o Docker;
- GraphQL;
- integración con una pasarela de pagos;
- chat, GPS en segundo plano u operación offline completa.

Agregar alguno requiere una necesidad observada, una medida que la respalde y un ADR.
