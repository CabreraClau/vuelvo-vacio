# ADR-0003: suscripción mensual manual por camión

- Estado: aceptado
- Fecha: 2026-08-20

## Contexto

El modelo comercial busca generar confianza y evitar una comisión por cada viaje. Integrar pagos ahora agrega casos de error, conciliación y dependencia de un proveedor antes de validar que los transportistas pagarán.

## Decisión

Cobrar una mensualidad por cada camión activo. Durante el MVP, un administrador registra manualmente el inicio y fin del período de suscripción.

Una suscripción vigente permite publicar viajes nuevos con ese camión. El vencimiento no cancela una operación ya aceptada. Todo cambio registra origen, fecha y responsable.

La activación se implementa como un caso de uso del módulo `subscriptions`. Una futura pasarela deberá llamar a ese mismo caso de uso y no insertar reglas de pago en `fleet` o `marketplace`.

Estado de implementación: el incremento actual muestra el plan mensual únicamente como demostración en Perfil. No existe todavía el módulo `subscriptions`, no se registran períodos y la API no restringe publicaciones.

## Consecuencias

Positivas:

- modelo fácil de explicar;
- no incentiva sacar la negociación de la plataforma para evitar una comisión;
- permite validar precio y demanda sin integración financiera.

Negativas:

- requiere operación administrativa;
- puede haber demoras o errores de actualización;
- todavía no existe renovación automática ni conciliación.

Se mitiga con períodos explícitos, historial de cambios y una vista administrativa simple.

## Alternativas descartadas

- **Comisión por viaje:** requiere comprobar y cobrar operaciones, y puede fomentar el contacto fuera de la plataforma.
- **Pago mensual integrado desde el inicio:** agrega complejidad y soporte antes de validar el modelo.
- **Campo booleano `paid`:** pierde historial, período, vencimiento y trazabilidad.

## Cuándo revisar

Revisar al crecer el esfuerzo administrativo, cuando existan suficientes renovaciones para justificar automatización o cuando el método manual cause pérdidas medibles.
