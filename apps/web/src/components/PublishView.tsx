import type { FormEvent } from "react";
import type {
  CreateShipmentInput,
  CreateTripInput,
} from "../types/publication";

export type PublishKind = "shipment" | "trip" | null;

type PublishViewProps = {
  kind: PublishKind;
  isSubmitting: boolean;
  error: string | null;
  onSelectKind: (kind: PublishKind) => void;
  onCreateTrip: (input: CreateTripInput) => Promise<void>;
  onCreateShipment: (input: CreateShipmentInput) => Promise<void>;
};

const locations = [
  "Artigas",
  "Canelones",
  "Carmelo",
  "Colonia del Sacramento",
  "Durazno",
  "Florida",
  "Fray Bentos",
  "Las Piedras",
  "Maldonado",
  "Mercedes",
  "Minas",
  "Montevideo",
  "Paysandú",
  "Rivera",
  "Rocha",
  "Salto",
  "San José de Mayo",
  "Tacuarembó",
  "Treinta y Tres",
];

function localDateTimeMinimum() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

function toIsoDateTime(value: FormDataEntryValue | null) {
  return new Date(String(value)).toISOString();
}

function LocationOptions() {
  return (
    <datalist id="uruguay-locations">
      {locations.map((location) => (
        <option value={location} key={location} />
      ))}
    </datalist>
  );
}

function FieldHint({ children }: { children: string }) {
  return <small className="field-hint">{children}</small>;
}

export function PublishView({
  kind,
  isSubmitting,
  error,
  onSelectKind,
  onCreateTrip,
  onCreateShipment,
}: PublishViewProps) {
  if (kind === null) {
    return (
      <section className="page-view publish-choice" aria-labelledby="publish-title">
        <div className="page-intro">
          <span className="section-kicker">NUEVA PUBLICACIÓN</span>
          <h1 id="publish-title">¿Qué querés publicar?</h1>
          <p>Elegí una opción. Te pediremos solamente los datos necesarios.</p>
        </div>

        <div className="publish-choice-grid">
          <button
            className="choice-card choice-shipment"
            type="button"
            onClick={() => onSelectKind("shipment")}
          >
            <span className="choice-icon" aria-hidden="true">▣</span>
            <span>
              <small>SOY EMPRESA</small>
              <strong>Publicar una carga</strong>
              <em>Busco un camión que ya haga mi ruta.</em>
            </span>
            <b aria-hidden="true">→</b>
          </button>

          <button
            className="choice-card choice-trip"
            type="button"
            onClick={() => onSelectKind("trip")}
          >
            <span className="choice-icon" aria-hidden="true">▰</span>
            <span>
              <small>SOY TRANSPORTISTA</small>
              <strong>Publicar un viaje</strong>
              <em>Tengo espacio libre en el camión.</em>
            </span>
            <b aria-hidden="true">→</b>
          </button>
        </div>

        <div className="publish-note">
          <span aria-hidden="true">✓</span>
          Publicar no tiene comisión por operación. El transportista accede con su plan mensual.
        </div>
      </section>
    );
  }

  const isTrip = kind === "trip";

  async function handleTripSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await onCreateTrip({
      origin: String(data.get("origin")),
      destination: String(data.get("destination")),
      departureAt: toIsoDateTime(data.get("departureAt")),
      vehicleType: String(data.get("vehicleType")),
      cargoType: String(data.get("cargoType")),
      availableKg: Number(data.get("availableKg")),
      availablePallets: Number(data.get("availablePallets")),
      carrierName: String(data.get("carrierName")),
      notes: String(data.get("notes") ?? "").trim(),
    });
  }

  async function handleShipmentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await onCreateShipment({
      origin: String(data.get("origin")),
      destination: String(data.get("destination")),
      pickupAt: toIsoDateTime(data.get("pickupAt")),
      cargoType: String(data.get("cargoType")),
      weightKg: Number(data.get("weightKg")),
      pallets: Number(data.get("pallets")),
      companyName: String(data.get("companyName")),
      notes: String(data.get("notes") ?? "").trim(),
    });
  }

  return (
    <section className="page-view form-page" aria-labelledby="form-title">
      <button className="back-button" type="button" onClick={() => onSelectKind(null)}>
        <span aria-hidden="true">←</span> Cambiar tipo
      </button>

      <div className="page-intro form-intro">
        <span className="section-kicker">{isTrip ? "ESPACIO DISPONIBLE" : "CARGA PARA ENVIAR"}</span>
        <h1 id="form-title">{isTrip ? "Publicá tu próximo viaje" : "Contanos qué necesitás enviar"}</h1>
        <p>
          {isTrip
            ? "Estos datos nos permiten encontrar cargas compatibles con tu regreso."
            : "Buscaremos transportistas con lugar disponible en esta ruta."}
        </p>
      </div>

      <form
        className="publication-form"
        onSubmit={isTrip ? handleTripSubmit : handleShipmentSubmit}
      >
        <LocationOptions />

        <fieldset>
          <legend>Ruta y fecha</legend>
          <div className="form-grid two-columns">
            <label>
              Origen
              <input
                name="origin"
                list="uruguay-locations"
                placeholder="Ej. Montevideo"
                autoComplete="address-level2"
                required
              />
            </label>
            <label>
              Destino
              <input
                name="destination"
                list="uruguay-locations"
                placeholder="Ej. Paysandú"
                autoComplete="address-level2"
                required
              />
            </label>
            <label className="full-field">
              {isTrip ? "Salida estimada" : "Retiro estimado"}
              <input
                name={isTrip ? "departureAt" : "pickupAt"}
                type="datetime-local"
                min={localDateTimeMinimum()}
                required
              />
              <FieldHint>Hora local de Uruguay.</FieldHint>
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>{isTrip ? "Camión y capacidad" : "Detalle de la carga"}</legend>
          <div className="form-grid two-columns">
            {isTrip ? (
              <label>
                Tipo de vehículo
                <select name="vehicleType" defaultValue="Semirremolque" required>
                  <option>Semirremolque</option>
                  <option>Camión con zorra</option>
                  <option>Furgón cerrado</option>
                  <option>Camión mediano</option>
                  <option>Refrigerado</option>
                </select>
              </label>
            ) : null}
            <label>
              Tipo de carga
              <select name="cargoType" defaultValue="Mercadería general" required>
                <option>Mercadería general</option>
                <option>Carga seca</option>
                <option>Carga palletizada</option>
                <option>Alimentos no refrigerados</option>
                <option>Materiales de construcción</option>
              </select>
            </label>
            <label>
              {isTrip ? "Kilos disponibles" : "Peso total (kg)"}
              <input
                name={isTrip ? "availableKg" : "weightKg"}
                type="number"
                inputMode="numeric"
                min="1"
                max="50000"
                step="1"
                placeholder="Ej. 8500"
                required
              />
            </label>
            <label>
              {isTrip ? "Pallets disponibles" : "Cantidad de pallets"}
              <input
                name={isTrip ? "availablePallets" : "pallets"}
                type="number"
                inputMode="numeric"
                min="0"
                max="40"
                step="1"
                placeholder="Ej. 10"
                required
              />
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Contacto y observaciones</legend>
          <div className="form-grid">
            <label>
              {isTrip ? "Transportista o empresa" : "Nombre de la empresa"}
              <input
                name={isTrip ? "carrierName" : "companyName"}
                placeholder={isTrip ? "Ej. Transportes del Litoral" : "Ej. Distribuidora Oriental"}
                autoComplete="organization"
                required
              />
            </label>
            <label>
              Observaciones <span className="optional-label">Opcional</span>
              <textarea
                name="notes"
                rows={4}
                maxLength={500}
                placeholder={
                  isTrip
                    ? "Horarios, limitaciones o información útil..."
                    : "Dimensiones, condiciones de retiro u otra información..."
                }
              />
            </label>
          </div>
        </fieldset>

        {error ? <p className="form-error" role="alert">{error}</p> : null}

        <div className="form-actions">
          <button type="button" className="text-button" onClick={() => onSelectKind(null)}>
            Cancelar
          </button>
          <button type="submit" className="submit-button" disabled={isSubmitting}>
            {isSubmitting
              ? "Publicando..."
              : isTrip
                ? "Publicar viaje"
                : "Publicar carga"}
          </button>
        </div>
      </form>
    </section>
  );
}
