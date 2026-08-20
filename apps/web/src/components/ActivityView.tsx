import { useMemo, useState } from "react";
import type { Shipment, Trip } from "../types/publication";

type ActivityFilter = "all" | "trips" | "shipments";

type ActivityViewProps = {
  trips: Trip[];
  shipments: Shipment[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onPublish: () => void;
};

type ActivityItem = {
  id: string;
  kind: "trip" | "shipment";
  origin: string;
  destination: string;
  date: string;
  detail: string;
  owner: string;
  status: string;
};

const dateFormatter = new Intl.DateTimeFormat("es-UY", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

export function ActivityView({
  trips,
  shipments,
  loading,
  error,
  onRetry,
  onPublish,
}: ActivityViewProps) {
  const [filter, setFilter] = useState<ActivityFilter>("all");

  const items = useMemo<ActivityItem[]>(() => {
    const tripItems: ActivityItem[] = trips.map((trip) => ({
      id: trip.id,
      kind: "trip",
      origin: trip.origin,
      destination: trip.destination,
      date: trip.departureAt,
      detail: `${trip.vehicleType} · ${trip.availableKg.toLocaleString("es-UY")} kg libres`,
      owner: trip.carrierName,
      status: trip.status === "published" ? "Publicado" : (trip.status ?? "Publicado"),
    }));
    const shipmentItems: ActivityItem[] = shipments.map((shipment) => ({
      id: shipment.id,
      kind: "shipment",
      origin: shipment.origin,
      destination: shipment.destination,
      date: shipment.pickupAt,
      detail: `${shipment.cargoType} · ${shipment.weightKg.toLocaleString("es-UY")} kg`,
      owner: shipment.companyName,
      status:
        shipment.status === "published"
          ? "Publicada"
          : (shipment.status ?? "Publicada"),
    }));

    return [...tripItems, ...shipmentItems].sort(
      (first, second) => new Date(second.date).getTime() - new Date(first.date).getTime(),
    );
  }, [shipments, trips]);

  const filteredItems = items.filter((item) => {
    if (filter === "trips") return item.kind === "trip";
    if (filter === "shipments") return item.kind === "shipment";
    return true;
  });

  return (
    <section className="page-view activity-page" aria-labelledby="activity-title">
      <div className="page-intro activity-heading">
        <div>
          <span className="section-kicker">PUBLICACIONES DE LA DEMO</span>
          <h1 id="activity-title">Actividad</h1>
          <p>Revisá los viajes y cargas guardados durante esta ejecución.</p>
        </div>
        <button type="button" className="compact-primary" onClick={onPublish}>+ Publicar</button>
      </div>

      <div className="filter-tabs" aria-label="Filtrar actividad">
        <button className={filter === "all" ? "active" : ""} type="button" onClick={() => setFilter("all")}>Todo</button>
        <button className={filter === "trips" ? "active" : ""} type="button" onClick={() => setFilter("trips")}>Viajes</button>
        <button className={filter === "shipments" ? "active" : ""} type="button" onClick={() => setFilter("shipments")}>Cargas</button>
      </div>

      {loading ? (
        <div className="state-card" role="status">
          <span className="loading-ring" aria-hidden="true" />
          <strong>Cargando tu actividad...</strong>
        </div>
      ) : null}

      {!loading && error ? (
        <div className="state-card state-error" role="alert">
          <span aria-hidden="true">!</span>
          <strong>No pudimos cargar tu actividad</strong>
          <p>{error}</p>
          <button type="button" onClick={onRetry}>Reintentar</button>
        </div>
      ) : null}

      {!loading && !error && filteredItems.length === 0 ? (
        <div className="state-card empty-state">
          <span aria-hidden="true">↗</span>
          <strong>Todavía no hay publicaciones</strong>
          <p>Publicá una carga o un viaje y lo vas a ver acá.</p>
          <button type="button" onClick={onPublish}>Crear publicación</button>
        </div>
      ) : null}

      {!loading && !error && filteredItems.length > 0 ? (
        <div className="activity-list">
          {filteredItems.map((item) => (
            <article className="activity-card" key={`${item.kind}-${item.id}`}>
              <span className={`activity-kind ${item.kind}`}>
                {item.kind === "trip" ? "VIAJE" : "CARGA"}
              </span>
              <div className="activity-route">
                <strong>{item.origin}</strong>
                <span aria-hidden="true">→</span>
                <strong>{item.destination}</strong>
              </div>
              <p>{item.detail}</p>
              <div className="activity-footer">
                <span>{formatDate(item.date)}</span>
                <span>{item.owner}</span>
                <b>{item.status}</b>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
