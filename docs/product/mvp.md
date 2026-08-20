# MVP de Vuelvo Vacío

## Problema

Muchos camiones vuelven con capacidad disponible después de entregar una carga. El retorno mantiene costos de combustible, peajes, personal y desgaste aunque el vehículo vuelva vacío.

Vuelvo Vacío conecta esa capacidad con empresas que necesitan mover mercadería por una ruta compatible.

## Usuarios iniciales

- Transportistas independientes y pequeñas empresas con uno o más camiones.
- Empresas uruguayas que envían mercadería comercial.

Una organización podrá cumplir ambos roles, aunque la experiencia inicial priorice la tarea que quiere realizar en cada momento.

## Ciclo que debe validar el MVP

```text
Viaje publicado
  + carga compatible
  -> solicitud o cotización
  -> aceptación
  -> contacto habilitado
  -> operación completada o cancelada
```

## Alcance funcional

1. Registro e ingreso.
2. Perfil básico y datos de contacto.
3. Registro de camiones.
4. Publicación de viajes con capacidad disponible.
5. Publicación de cargas.
6. Búsqueda y matching básico por ruta, fecha y capacidad.
7. Solicitudes y cotizaciones.
8. Aceptación o rechazo.
9. Contacto por WhatsApp después de aceptar.
10. Confirmación de operación completada o cancelada.
11. Notificaciones dentro de la aplicación.
12. Backoffice básico para verificación y soporte manual.

## Modelo comercial inicial

- Las empresas pueden utilizar el marketplace sin cargo.
- Cada camión activo requiere una suscripción mensual.
- La habilitación se gestiona manualmente durante el piloto.
- No se cobra comisión por cada operación.

## Fuera del MVP

- Pagos integrados.
- GPS y mapas avanzados.
- Chat interno.
- Aplicaciones nativas.
- Optimización de rutas e inteligencia artificial.
- Seguros, facturación y documentación automatizada.
- Múltiples paradas o combinaciones complejas de cargas.

## Señales de validación

- Viajes de retorno publicados.
- Cargas publicadas y matches compatibles.
- Solicitudes aceptadas.
- Operaciones efectivamente completadas.
- Transportistas y empresas que vuelven a utilizar el producto.
