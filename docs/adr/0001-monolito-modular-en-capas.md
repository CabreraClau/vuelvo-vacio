# ADR-0001: monolito modular en capas

- Estado: aceptado
- Fecha: 2026-08-20

## Contexto

El MVP será desarrollado y mantenido inicialmente por una persona. El dominio todavía está validándose y los límites pueden cambiar. La prioridad es entregar un flujo completo, mantener las reglas legibles y desplegar con poca operación.

## Decisión

Construir una sola aplicación backend desplegable, dividida por módulos de negocio. Dentro de cada módulo, las dependencias siguen la dirección `http → application → domain`; infraestructura implementa las dependencias externas requeridas por aplicación o dominio.

Los módulos iniciales son `identity`, `fleet`, `marketplace`, `subscriptions`, `notifications` y `backoffice`. Usan una base de datos compartida, pero cada dato tiene un módulo dueño y el acceso entre módulos ocurre mediante contratos públicos.

Las capas se aplican según la complejidad real. No se obliga a crear abstracciones o carpetas sin contenido.

Estado de implementación: en el incremento actual solo existe `marketplace`, con estado transitorio en memoria dentro de su servicio de aplicación. Los demás nombres fijan límites si esas responsabilidades se incorporan; no representan funciones disponibles ni una promesa de construirlas.

## Consecuencias

Positivas:

- un solo proceso para ejecutar, probar y desplegar;
- transacciones simples en el flujo principal;
- reglas de negocio aisladas del framework y la persistencia;
- posibilidad de cambiar límites internos sin coordinar servicios.

Negativas:

- no se despliegan ni escalan módulos de forma independiente;
- una mala disciplina puede convertir la base compartida en acoplamiento;
- el proceso completo comparte recursos y fallos.

## Alternativas descartadas

- **Microservicios:** agregan red, despliegues, observabilidad y consistencia distribuida sin una necesidad actual.
- **Backend organizado solo por capas globales:** facilita que una funcionalidad quede dispersa y que los módulos pierdan propiedad.
- **CQRS/event sourcing:** aumenta conceptos y almacenamiento antes de conocer los patrones de lectura o auditoría necesarios.

## Cuándo revisar

Revisar si un módulo necesita escalar o desplegarse de manera independiente de forma sostenida, si equipos distintos requieren autonomía real, o si el aislamiento de fallos aporta un beneficio medido mayor que el costo operativo.
