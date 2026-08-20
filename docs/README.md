# Documentación técnica

Este directorio registra las decisiones que condicionan el código de **Vuelvo Vacío**. La intención es que una persona pueda entender el sistema y modificarlo sin reconstruir las razones desde cero.

- [Alcance funcional del MVP](./product/mvp.md): problema, ciclo principal y funciones incluidas.
- [Arquitectura del MVP](./architecture.md): estructura, límites, dependencias y escenarios de calidad.
- [ADR-0001: monolito modular en capas](./adr/0001-monolito-modular-en-capas.md).
- [ADR-0002: TypeScript de extremo a extremo y pnpm](./adr/0002-typescript-y-pnpm.md).
- [ADR-0003: suscripción mensual manual por camión](./adr/0003-suscripcion-manual-por-camion.md).
- [ADR-0004: infraestructura mínima durante el MVP](./adr/0004-infraestructura-minima.md).
- [ADR-0005: almacenamiento transitorio en memoria](./adr/0005-almacenamiento-en-memoria.md).

## Cómo mantener estos documentos

- Actualizar `architecture.md` cuando cambia la forma actual del sistema.
- Agregar un ADR solamente para una decisión difícil de revertir o que afecte varias partes.
- No reescribir un ADR aceptado: si cambia una decisión, crear otro ADR que lo reemplace.
- Mantener ejemplos y nombres alineados con el código real.
