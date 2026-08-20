# ADR-0005: almacenamiento transitorio en memoria

- Estado: aceptado y transitorio
- Fecha: 2026-08-20

## Contexto

El incremento actual busca validar navegación, formularios y contratos HTTP para viajes, cargas y oportunidades. Incorporar esquema, migraciones y operación de una base de datos antes de probar ese flujo demoraría la devolución sin resolver todavía un riesgo de producto.

## Decisión

Guardar viajes y cargas en colecciones privadas de `MarketplaceService`, dentro del único proceso de NestJS. Los `GET` y `POST` trabajan sobre ese estado mientras la API permanece encendida.

No se crea todavía una interfaz de repositorio con una única implementación transitoria. Este almacenamiento no es durable: al reiniciar la API se pierden las publicaciones creadas y se restauran las semillas; cada instancia mantiene datos distintos. No se usarán datos sensibles ni operaciones reales.

## Consecuencias

Positivas:

- el flujo se prueba sin infraestructura adicional;
- el estado es fácil de entender y depurar;
- los contratos se pueden ajustar antes de crear migraciones o abstracciones.

Negativas:

- se pierden datos al reiniciar;
- no se pueden ejecutar varias instancias coherentes;
- aplicación y almacenamiento quedan temporalmente en la misma clase;
- no existe aislamiento ni propiedad por usuario;
- no es apto para producción.

## Reemplazo previsto

El próximo incremento técnico incorpora PostgreSQL y autenticación. En ese momento se extraerá un puerto de persistencia a partir de las operaciones reales de `MarketplaceService`. Se considera completado cuando las publicaciones sobreviven un reinicio y quedan asociadas a una identidad autorizada.
