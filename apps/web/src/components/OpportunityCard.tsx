import type { Opportunity } from "../types/opportunity";

type OpportunityCardProps = {
  opportunity: Opportunity;
  onOpen: (opportunity: Opportunity) => void;
};

const numberFormatter = new Intl.NumberFormat("es-UY");

function formatDeparture(opportunity: Opportunity) {
  if (opportunity.departureLabel) return opportunity.departureLabel;
  if (!opportunity.departureAt) return "Fecha a coordinar";

  const date = new Date(opportunity.departureAt);
  if (Number.isNaN(date.getTime())) return opportunity.departureAt;

  return new Intl.DateTimeFormat("es-UY", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function OpportunityCard({ opportunity, onOpen }: OpportunityCardProps) {
  const capacity = [
    opportunity.availableKg
      ? `${numberFormatter.format(opportunity.availableKg)} kg`
      : null,
    opportunity.availablePallets
      ? `${opportunity.availablePallets} pallets`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="opportunity-card">
      <div className="card-topline">
        <span className="departure-pill">
          <span aria-hidden="true">◷</span> {formatDeparture(opportunity)}
        </span>
        <span className="compatibility-pill">Viaje disponible</span>
      </div>

      <div className="route" aria-label={`${opportunity.origin} a ${opportunity.destination}`}>
        <div className="route-rail" aria-hidden="true">
          <span className="route-dot route-dot-origin" />
          <span className="route-line" />
          <span className="route-dot route-dot-destination" />
        </div>
        <div className="route-cities">
          <div>
            <span>Origen</span>
            <strong>{opportunity.origin}</strong>
          </div>
          <div>
            <span>Destino</span>
            <strong>{opportunity.destination}</strong>
          </div>
        </div>
      </div>

      <div className="opportunity-details">
        <span>{opportunity.vehicleType}</span>
        <span>{opportunity.cargoType}</span>
        {capacity ? <span>{capacity}</span> : null}
      </div>

      <div className="carrier-row">
        <div className="carrier-avatar" aria-hidden="true">
          {opportunity.carrierName.charAt(0)}
        </div>
        <div className="carrier-copy">
          <span>Transportista</span>
          <strong>
            {opportunity.carrierName}
            {opportunity.verified ? (
              <span className="verified" aria-label="Cuenta verificada">
                ✓
              </span>
            ) : null}
          </strong>
        </div>
        {opportunity.detourKm !== undefined ? (
          <span className="detour">+{opportunity.detourKm} km</span>
        ) : null}
      </div>

      <button
        className="card-action"
        type="button"
        onClick={() => onOpen(opportunity)}
        aria-label={`Ver oportunidad de ${opportunity.origin} a ${opportunity.destination}`}
      >
        Ver oportunidad <span aria-hidden="true">→</span>
      </button>
    </article>
  );
}
