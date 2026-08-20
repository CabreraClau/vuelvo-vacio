# MVP de Vuelvo Vacío

## Problema

Muchos camiones vuelven con capacidad disponible después de entregar una carga. El retorno mantiene costos de combustible, peajes, personal y desgaste aunque el vehículo vuelva vacío.

Vuelvo Vacío conecta esa capacidad con empresas que necesitan mover mercadería por una ruta compatible.

## Usuarios iniciales

- Transportistas independientes y pequeñas empresas con uno o más camiones.
- Empresas uruguayas que envían mercadería comercial.

Una organización podrá cumplir ambos roles, aunque la experiencia inicial priorice la tarea que quiere realizar en cada momento.

## Flujo validado por este incremento

```text
publicar viaje de retorno o carga
  -> consultar y filtrar oportunidades
  -> ver el detalle de una oportunidad
  -> revisar las publicaciones en Actividad
```

## Funciones disponibles

1. Navegación mobile-first por Inicio, Buscar/Oportunidades, Publicar, Actividad y Perfil.
2. Publicación de viajes con capacidad disponible.
3. Publicación de cargas.
4. Consulta y filtro en la web de oportunidades por origen y destino.
5. Detalle de la oportunidad seleccionada.
6. Consulta de viajes y cargas publicados desde Actividad, con filtros Todo, Viajes y Cargas.
7. Perfil demostrativo que explica el plan mensual por camión.

La API expone `GET` y `POST` para `/api/trips` y `/api/shipments`, además de `GET /api/opportunities`. El filtro y el detalle se resuelven en el cliente sobre esa lista; no hay parámetros de consulta ni ruta de detalle.

## Límite de datos actual

Los viajes y cargas se almacenan en memoria dentro del proceso de NestJS:

- reiniciar la API elimina las publicaciones creadas y restaura las semillas;
- dos instancias de la API no comparten datos;
- no hay usuarios, sesiones ni propiedad de publicaciones;
- los datos actuales son solamente de demostración.

Esta decisión es deliberada y transitoria: permite validar el flujo antes de agregar infraestructura. El siguiente incremento técnico extrae la persistencia detrás de un puerto para usar PostgreSQL e incorpora autenticación. Hasta entonces, no se deben cargar datos sensibles ni usar la aplicación para coordinar operaciones reales.

## Modelo comercial inicial

- Las empresas pueden utilizar el marketplace sin cargo.
- Cada camión activo requiere una suscripción mensual.
- La habilitación se gestiona manualmente durante el piloto.
- No se cobra comisión por cada operación.

El Perfil comunica este modelo, pero la API todavía no registra ni hace cumplir suscripciones.

## No incluido en este incremento

- autenticación y autorización;
- persistencia después de reiniciar la API;
- solicitudes, cotizaciones o aceptación de operaciones;
- contacto entre las partes;
- pagos o aplicación efectiva del plan mensual;
- mapas, GPS, chat o notificaciones externas.

## Señales para validar este incremento

- una persona completa ambos formularios desde un celular;
- la publicación aparece en Actividad sin recargar manualmente;
- los filtros permiten reducir las oportunidades por ruta;
- el contrato entre la web y la API permanece claro antes de agregar persistencia.
