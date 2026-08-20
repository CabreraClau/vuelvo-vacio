import { useEffect, useState } from "react";
import { OpportunityCard } from "./components/OpportunityCard";
import { fallbackOpportunities } from "./data/fallbackOpportunities";
import { getOpportunities } from "./lib/opportunitiesApi";
import type { Opportunity } from "./types/opportunity";

type DataSource = "loading" | "api" | "demo";

const navigationItems = [
  { label: "Inicio", icon: "⌂", active: true },
  { label: "Buscar", icon: "⌕" },
  { label: "Publicar", icon: "+", primary: true },
  { label: "Actividad", icon: "◷" },
  { label: "Perfil", icon: "○" },
];

export default function App() {
  const [opportunities, setOpportunities] =
    useState<Opportunity[]>(fallbackOpportunities);
  const [dataSource, setDataSource] = useState<DataSource>("loading");

  useEffect(() => {
    const controller = new AbortController();

    getOpportunities(controller.signal)
      .then((items) => {
        if (items.length > 0) {
          setOpportunities(items);
          setDataSource("api");
          return;
        }
        setDataSource("demo");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setDataSource("demo");
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Vuelvo Vacío, inicio">
          <span className="brand-mark" aria-hidden="true">
            VV
          </span>
          <span className="brand-name">
            Vuelvo <strong>Vacío</strong>
          </span>
        </a>

        <nav className="desktop-nav" aria-label="Navegación principal">
          <a className="active" href="#inicio">Inicio</a>
          <a href="#oportunidades">Oportunidades</a>
          <a href="#como-funciona">Cómo funciona</a>
        </nav>

        <button className="notification-button" type="button" aria-label="Ver notificaciones">
          <span aria-hidden="true">●</span>
          <span className="notification-dot" />
        </button>
      </header>

      <main id="inicio">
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
              <button className="primary-action" type="button">
                <span className="action-icon" aria-hidden="true">▣</span>
                <span>
                  <small>Soy empresa</small>
                  Necesito enviar
                </span>
                <span className="button-arrow" aria-hidden="true">→</span>
              </button>
              <button className="secondary-action" type="button">
                <span className="action-icon" aria-hidden="true">▰</span>
                <span>
                  <small>Soy transportista</small>
                  Tengo espacio
                </span>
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
              <div>
                <small>SALE DE</small>
                <strong>Montevideo</strong>
                <span>Hoy, 16:30</span>
              </div>
              <span className="route-arrow" aria-hidden="true">→</span>
              <div>
                <small>LLEGA A</small>
                <strong>Salto</strong>
                <span>Ruta 3 · 496 km</span>
              </div>
            </div>
            <div className="preview-capacity">
              <span aria-hidden="true">▦</span>
              <div>
                <small>ESPACIO DISPONIBLE</small>
                <strong>10 pallets · 8.500 kg</strong>
              </div>
              <b>Disponible</b>
            </div>
          </aside>
        </section>

        <section className="trust-strip" aria-label="Beneficios de Vuelvo Vacío">
          <div><strong>Mensual</strong><span>Sin comisión por flete</span></div>
          <div><strong>Directo</strong><span>Contacto al aceptar</span></div>
          <div><strong>Mobile</strong><span>Pensado para celular</span></div>
        </section>

        <section className="opportunities-section" id="oportunidades" aria-labelledby="opportunities-title">
          <div className="section-heading">
            <div>
              <span className="section-kicker">CERCA DE TU RUTA</span>
              <h2 id="opportunities-title">Oportunidades para vos</h2>
            </div>
            <div className="heading-actions">
              {dataSource === "demo" ? (
                <span className="demo-label" title="La API no está disponible; se muestran datos de ejemplo">
                  Vista demo
                </span>
              ) : null}
              <a href="#todas">Ver todas <span aria-hidden="true">→</span></a>
            </div>
          </div>

          <div className="opportunities-grid" aria-live="polite" aria-busy={dataSource === "loading"}>
            {opportunities.map((opportunity) => (
              <OpportunityCard key={opportunity.id} opportunity={opportunity} />
            ))}
          </div>
        </section>

        <section className="publish-banner" id="como-funciona">
          <div>
            <span className="publish-icon" aria-hidden="true">+</span>
            <div>
              <span>¿Tenés un viaje programado?</span>
              <strong>Publicá el espacio que te queda libre</strong>
            </div>
          </div>
          <button type="button">Publicar viaje</button>
        </section>
      </main>

      <nav className="bottom-nav" aria-label="Navegación principal móvil">
        {navigationItems.map((item) => (
          <button
            className={`${item.active ? "active" : ""} ${item.primary ? "primary" : ""}`}
            type="button"
            key={item.label}
            aria-label={item.label}
            aria-current={item.active ? "page" : undefined}
          >
            <span aria-hidden="true">{item.icon}</span>
            <small>{item.label}</small>
          </button>
        ))}
      </nav>
    </div>
  );
}
