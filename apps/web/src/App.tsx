import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityView } from "./components/ActivityView";
import { OpportunityCard } from "./components/OpportunityCard";
import { PublishView, type PublishKind } from "./components/PublishView";
import { fallbackOpportunities } from "./data/fallbackOpportunities";
import {
  createShipment,
  createTrip,
  getShipments,
  getTrips,
} from "./lib/marketplaceApi";
import { getOpportunities } from "./lib/opportunitiesApi";
import type { Opportunity } from "./types/opportunity";
import type {
  CreateShipmentInput,
  CreateTripInput,
  Shipment,
  Trip,
} from "./types/publication";

type View = "home" | "search" | "publish" | "activity" | "profile";
type DataSource = "loading" | "api" | "demo";

const navigationItems: Array<{
  label: string;
  view: View;
  icon: string;
  primary?: boolean;
}> = [
  { label: "Inicio", view: "home", icon: "⌂" },
  { label: "Buscar", view: "search", icon: "⌕" },
  { label: "Publicar", view: "publish", icon: "+", primary: true },
  { label: "Actividad", view: "activity", icon: "◷" },
  { label: "Perfil", view: "profile", icon: "○" },
];

const opportunityDateFormatter = new Intl.DateTimeFormat("es-UY", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

function formatOpportunityDate(opportunity: Opportunity) {
  if (opportunity.departureLabel) return opportunity.departureLabel;
  if (!opportunity.departureAt) return "Fecha a coordinar";
  const date = new Date(opportunity.departureAt);
  return Number.isNaN(date.getTime())
    ? opportunity.departureAt
    : opportunityDateFormatter.format(date);
}

export default function App() {
  const [view, setView] = useState<View>("home");
  const [publishKind, setPublishKind] = useState<PublishKind>(null);
  const [opportunities, setOpportunities] =
    useState<Opportunity[]>(fallbackOpportunities);
  const [dataSource, setDataSource] = useState<DataSource>("loading");
  const [trips, setTrips] = useState<Trip[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityError, setActivityError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selectedOpportunity, setSelectedOpportunity] =
    useState<Opportunity | null>(null);
  const [interestedIds, setInterestedIds] = useState<Set<string>>(new Set());
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const loadOpportunities = useCallback(async (signal?: AbortSignal) => {
    try {
      const items = await getOpportunities(signal);
      if (items.length > 0) {
        setOpportunities(items);
        setDataSource("api");
      } else {
        setDataSource("demo");
      }
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setDataSource("demo");
    }
  }, []);

  const loadActivity = useCallback(async (signal?: AbortSignal) => {
    setActivityLoading(true);
    setActivityError(null);
    try {
      const [nextTrips, nextShipments] = await Promise.all([
        getTrips(signal),
        getShipments(signal),
      ]);
      setTrips(nextTrips);
      setShipments(nextShipments);
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setActivityError(
        error instanceof Error ? error.message : "Ocurrió un error inesperado.",
      );
    } finally {
      if (!signal?.aborted) setActivityLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadOpportunities(controller.signal);
    void loadActivity(controller.signal);
    return () => controller.abort();
  }, [loadActivity, loadOpportunities]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 4_500);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (!selectedOpportunity) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedOpportunity(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedOpportunity]);

  const navigate = useCallback((nextView: View, kind?: PublishKind) => {
    setView(nextView);
    setNotificationsOpen(false);
    setSubmitError(null);
    if (nextView === "publish") setPublishKind(kind ?? null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const filteredOpportunities = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");
    if (!normalizedQuery) return opportunities;
    return opportunities.filter((opportunity) =>
      `${opportunity.origin} ${opportunity.destination}`
        .toLocaleLowerCase("es")
        .includes(normalizedQuery),
    );
  }, [opportunities, query]);

  async function handleCreateTrip(input: CreateTripInput) {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const created = await createTrip(input);
      setTrips((current) => [created, ...current.filter((trip) => trip.id !== created.id)]);
      setToast("Viaje publicado. Ya estamos buscando cargas compatibles.");
      navigate("activity");
      void Promise.allSettled([loadActivity(), loadOpportunities()]);
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error ? error.message : "No pudimos publicar el viaje.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCreateShipment(input: CreateShipmentInput) {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const created = await createShipment(input);
      setShipments((current) => [
        created,
        ...current.filter((shipment) => shipment.id !== created.id),
      ]);
      setToast("Carga publicada. Te avisaremos cuando aparezca un viaje compatible.");
      navigate("activity");
      void Promise.allSettled([loadActivity(), loadOpportunities()]);
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error ? error.message : "No pudimos publicar la carga.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function expressInterest() {
    if (!selectedOpportunity) return;
    setInterestedIds((current) => new Set(current).add(selectedOpportunity.id));
    setToast(
      `Interés marcado en esta sesión para ${selectedOpportunity.origin} → ${selectedOpportunity.destination}.`,
    );
    setSelectedOpportunity(null);
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <button
          className="brand"
          type="button"
          onClick={() => navigate("home")}
          aria-label="Vuelvo Vacío, ir al inicio"
        >
          <span className="brand-logo-wrap">
            <img src="/logo-vuelvo-vacio.jpg" alt="Logo de Vuelvo Vacío" />
          </span>
        </button>

        <nav className="desktop-nav" aria-label="Navegación principal">
          <button className={view === "home" ? "active" : ""} type="button" onClick={() => navigate("home")}>Inicio</button>
          <button className={view === "search" ? "active" : ""} type="button" onClick={() => navigate("search")}>Oportunidades</button>
          <button className={view === "publish" ? "active" : ""} type="button" onClick={() => navigate("publish")}>Publicar</button>
          <button className={view === "activity" ? "active" : ""} type="button" onClick={() => navigate("activity")}>Actividad</button>
          <button className={view === "profile" ? "active" : ""} type="button" onClick={() => navigate("profile")}>Perfil</button>
        </nav>

        <div className="notification-area">
          <button
            className="notification-button"
            type="button"
            aria-label="Ver notificaciones"
            aria-expanded={notificationsOpen}
            aria-controls="notifications-panel"
            onClick={() => setNotificationsOpen((open) => !open)}
          >
            <span aria-hidden="true">●</span>
            <span className="notification-dot" />
          </button>

          {notificationsOpen ? (
            <aside className="notifications-panel" id="notifications-panel" aria-label="Notificaciones">
              <div className="panel-heading">
                <strong>Notificaciones</strong>
                <button type="button" onClick={() => setNotificationsOpen(false)} aria-label="Cerrar notificaciones">×</button>
              </div>
              <div className="notification-item unread">
                <span aria-hidden="true">↗</span>
                <p><strong>Nueva oportunidad</strong>Hay un viaje Montevideo → Salto con espacio disponible.</p>
              </div>
              <div className="notification-item">
                <span aria-hidden="true">✓</span>
                <p><strong>Perfil listo</strong>Ya podés publicar tu primera carga o viaje.</p>
              </div>
              <button className="panel-action" type="button" onClick={() => { setNotificationsOpen(false); navigate("activity"); }}>
                Ver actividad
              </button>
            </aside>
          ) : null}
        </div>
      </header>

      <main>
        {view === "home" ? (
          <>
            <section className="hero" aria-labelledby="hero-title">
              <div className="hero-copy">
                <span className="eyebrow">
                  <span aria-hidden="true">↗</span> Logística más inteligente
                </span>
                <h1 id="hero-title">
                  Tu camión ya vuelve.<br />
                  <em>Que no vuelva vacío.</em>
                </h1>
                <p>
                  Conectamos cargas con transportistas que ya tienen esa ruta. Menos
                  kilómetros vacíos, más oportunidades para todos.
                </p>

                <div className="hero-actions" aria-label="Elegí qué necesitás hacer">
                  <button className="primary-action" type="button" onClick={() => navigate("publish", "shipment")}>
                    <span className="action-icon" aria-hidden="true">▣</span>
                    <span><small>Soy empresa</small>Necesito enviar</span>
                    <span className="button-arrow" aria-hidden="true">→</span>
                  </button>
                  <button className="secondary-action" type="button" onClick={() => navigate("publish", "trip")}>
                    <span className="action-icon" aria-hidden="true">▰</span>
                    <span><small>Soy transportista</small>Tengo espacio</span>
                    <span className="button-arrow" aria-hidden="true">→</span>
                  </button>
                </div>
              </div>

              <aside className="route-preview" aria-label="Ejemplo de ruta disponible">
                <div className="preview-header">
                  <span>Ruta disponible ahora</span>
                  <span className="live-pill"><i /> En línea</span>
                </div>
                <div className="map-lines" aria-hidden="true">
                  <span className="map-road map-road-one" />
                  <span className="map-road map-road-two" />
                  <span className="map-point map-point-start" />
                  <span className="map-point map-point-end" />
                </div>
                <div className="preview-route">
                  <div><small>SALE DE</small><strong>Montevideo</strong><span>Hoy, 16:30</span></div>
                  <span className="route-arrow" aria-hidden="true">→</span>
                  <div><small>LLEGA A</small><strong>Salto</strong><span>Ruta 3 · 496 km</span></div>
                </div>
                <div className="preview-capacity">
                  <span aria-hidden="true">▦</span>
                  <div><small>ESPACIO DISPONIBLE</small><strong>10 pallets · 8.500 kg</strong></div>
                  <b>Disponible</b>
                </div>
              </aside>
            </section>

            <section className="trust-strip" aria-label="Beneficios de Vuelvo Vacío">
              <div><strong>Mensual</strong><span>Sin comisión por flete</span></div>
              <div><strong>Directo</strong><span>Contacto al aceptar</span></div>
              <div><strong>Mobile</strong><span>Pensado para celular</span></div>
            </section>

            <section className="opportunities-section" aria-labelledby="opportunities-title">
              <div className="section-heading">
                <div><span className="section-kicker">VIAJES PUBLICADOS</span><h2 id="opportunities-title">Espacio disponible</h2></div>
                <div className="heading-actions">
                  {dataSource === "demo" ? <span className="demo-label" title="La API no está disponible; se muestran datos de ejemplo">Vista demo</span> : null}
                  <button className="inline-link" type="button" onClick={() => navigate("search")}>Ver todas <span aria-hidden="true">→</span></button>
                </div>
              </div>
              <div className="opportunities-grid" aria-live="polite" aria-busy={dataSource === "loading"}>
                {opportunities.slice(0, 3).map((opportunity) => (
                  <OpportunityCard key={opportunity.id} opportunity={opportunity} onOpen={setSelectedOpportunity} />
                ))}
              </div>
            </section>

            <section className="publish-banner">
              <div><span className="publish-icon" aria-hidden="true">+</span><div><span>¿Tenés un viaje programado?</span><strong>Publicá el espacio que te queda libre</strong></div></div>
              <button type="button" onClick={() => navigate("publish", "trip")}>Publicar viaje</button>
            </section>
          </>
        ) : null}

        {view === "search" ? (
          <section className="page-view search-page" aria-labelledby="search-title">
            <div className="page-intro search-heading">
              <div><span className="section-kicker">ENCONTRÁ TU RUTA</span><h1 id="search-title">Oportunidades</h1><p>Buscá por origen o destino entre los viajes disponibles.</p></div>
              {dataSource === "demo" ? <span className="demo-label">Vista demo</span> : null}
            </div>
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <span className="sr-only">Buscar por origen o destino</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ej. Montevideo, Salto..." type="search" autoFocus />
              {query ? <button type="button" aria-label="Limpiar búsqueda" onClick={() => setQuery("")}>×</button> : null}
            </label>
            <div className="result-summary" aria-live="polite">
              <strong>{filteredOpportunities.length}</strong> {filteredOpportunities.length === 1 ? "oportunidad encontrada" : "oportunidades encontradas"}
            </div>
            {filteredOpportunities.length > 0 ? (
              <div className="opportunities-grid">
                {filteredOpportunities.map((opportunity) => (
                  <OpportunityCard key={opportunity.id} opportunity={opportunity} onOpen={setSelectedOpportunity} />
                ))}
              </div>
            ) : (
              <div className="state-card empty-state"><span aria-hidden="true">⌕</span><strong>No encontramos esa ruta</strong><p>Probá con otra ciudad o revisá la escritura.</p><button type="button" onClick={() => setQuery("")}>Limpiar búsqueda</button></div>
            )}
          </section>
        ) : null}

        {view === "publish" ? (
          <PublishView
            kind={publishKind}
            isSubmitting={isSubmitting}
            error={submitError}
            onSelectKind={setPublishKind}
            onCreateTrip={handleCreateTrip}
            onCreateShipment={handleCreateShipment}
          />
        ) : null}

        {view === "activity" ? (
          <ActivityView
            trips={trips}
            shipments={shipments}
            loading={activityLoading}
            error={activityError}
            onRetry={() => void loadActivity()}
            onPublish={() => navigate("publish")}
          />
        ) : null}

        {view === "profile" ? (
          <section className="page-view profile-page" aria-labelledby="profile-title">
            <div className="page-intro"><span className="section-kicker">TU CUENTA</span><h1 id="profile-title">Perfil</h1><p>Información visible para tus futuras operaciones.</p></div>
            <div className="profile-grid">
              <article className="profile-card identity-card">
                <div className="large-avatar" aria-hidden="true">MS</div>
                <div><span>CUENTA DEMO</span><h2>Martín Silva</h2><p>Transportista · Montevideo</p></div>
                <button type="button" onClick={() => setToast("La edición del perfil se habilitará en el próximo incremento.")}>Editar datos</button>
              </article>
              <article className="profile-card plan-card">
                <div className="plan-heading"><span className="plan-icon" aria-hidden="true">✓</span><div><small>PLAN MENSUAL</small><h2>Camión activo</h2></div><b>Al día</b></div>
                <dl><div><dt>Vehículos incluidos</dt><dd>1 camión</dd></div><div><dt>Próxima renovación</dt><dd>20 set. 2026</dd></div><div><dt>Comisión por viaje</dt><dd>$ 0</dd></div></dl>
                <button type="button" onClick={() => setToast("Gestión de suscripción: disponible próximamente.")}>Administrar plan</button>
              </article>
            </div>
            <div className="profile-disclaimer"><strong>Modo demostración</strong><p>Los datos de esta cuenta son de ejemplo. El alta, la verificación y el cobro mensual se incorporarán más adelante.</p></div>
          </section>
        ) : null}
      </main>

      <nav className="bottom-nav" aria-label="Navegación principal móvil">
        {navigationItems.map((item) => (
          <button
            className={`${view === item.view ? "active" : ""} ${item.primary ? "primary" : ""}`}
            type="button"
            key={item.label}
            aria-label={item.label}
            aria-current={view === item.view ? "page" : undefined}
            onClick={() => navigate(item.view)}
          >
            <span aria-hidden="true">{item.icon}</span><small>{item.label}</small>
          </button>
        ))}
      </nav>

      {selectedOpportunity ? (
        <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedOpportunity(null); }}>
          <section className="opportunity-dialog" role="dialog" aria-modal="true" aria-labelledby="opportunity-dialog-title">
            <button className="dialog-close" type="button" aria-label="Cerrar detalle" autoFocus onClick={() => setSelectedOpportunity(null)}>×</button>
            <span className="section-kicker">OPORTUNIDAD DISPONIBLE</span>
            <h2 id="opportunity-dialog-title">{selectedOpportunity.origin} <span aria-hidden="true">→</span> {selectedOpportunity.destination}</h2>
            <p className="dialog-date">{formatOpportunityDate(selectedOpportunity)}</p>
            <div className="dialog-facts">
              <div><small>VEHÍCULO</small><strong>{selectedOpportunity.vehicleType}</strong></div>
              <div><small>CAPACIDAD</small><strong>{selectedOpportunity.availableKg?.toLocaleString("es-UY") ?? "—"} kg</strong></div>
              <div><small>PALLETS</small><strong>{selectedOpportunity.availablePallets ?? "—"}</strong></div>
              <div><small>DESVÍO</small><strong>{selectedOpportunity.detourKm ?? 0} km</strong></div>
            </div>
            <div className="dialog-carrier"><span className="carrier-avatar" aria-hidden="true">{selectedOpportunity.carrierName.charAt(0)}</span><div><small>TRANSPORTISTA</small><strong>{selectedOpportunity.carrierName} {selectedOpportunity.verified ? <span className="verified" aria-label="Cuenta verificada">✓</span> : null}</strong></div></div>
            <p className="dialog-note">Esta acción es demostrativa: marca el interés en esta sesión, pero todavía no notifica al transportista ni comparte datos de contacto.</p>
            <div className="dialog-actions">
              <button className="text-button" type="button" onClick={() => setSelectedOpportunity(null)}>Cerrar</button>
              <button className="submit-button" type="button" disabled={interestedIds.has(selectedOpportunity.id)} onClick={expressInterest}>
                {interestedIds.has(selectedOpportunity.id)
                  ? "Interés marcado"
                  : "Marcar interés (demo)"}
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {toast ? (
        <div className="toast" role="status">
          <span aria-hidden="true">✓</span><p>{toast}</p><button type="button" aria-label="Cerrar mensaje" onClick={() => setToast(null)}>×</button>
        </div>
      ) : null}
    </div>
  );
}
