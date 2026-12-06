import { FACTS } from '../model/dimensions.js';
import { VIEWPOINTS } from '../viewpoints.js';

const ICONS = {
  facade: 'M4 20h16v-2H4v2zm2-3h3V9H6v8zm4.5 0h3V9h-3v8zM15 17h3V9h-3v8zM12 2 3 7v1h18V7l-9-5z',
  pont: 'M2 15h2.2a8 8 0 0 1 15.6 0H22v2H2v-2zm4.3 0h11.4a6 6 0 0 0-11.4 0zM2 8h20v2H2V8z',
  aerien: 'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z',
  horloge: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z',
  sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v3h-2V1zm0 19h2v3h-2v-3zM1 11h3v2H1v-2zm19 0h3v2h-3v-2zM4.2 5.6l1.4-1.4 2.1 2.1-1.4 1.4-2.1-2.1zm12.1 12.1 1.4-1.4 2.1 2.1-1.4 1.4-2.1-2.1zM18.4 4.2l1.4 1.4-2.1 2.1-1.4-1.4 2.1-2.1zM6.3 16.3l1.4 1.4-2.1 2.1-1.4-1.4 2.1-2.1z',
  moon: 'M12.3 2a9.5 9.5 0 1 0 9.6 12.4A7.5 7.5 0 0 1 12.3 2z',
  play: 'M8 5v14l11-7z',
  stop: 'M6 6h12v12H6z',
};

function Svg({ name }) {
  return (
    <svg className="ov-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

export default function Overlay({ view, night, touring, time, onView, onNight, onTour }) {
  const hh = time ? `${String(time.h).padStart(2, '0')}:${String(time.m).padStart(2, '0')}` : '--:--';
  return (
    <div className={`ov ${night ? 'ov-night' : ''}`}>
      <section className="ov-card" aria-label="Informations">
        <div className="ov-kicker">Londres · Royaume-Uni</div>
        <h1>Big Ben</h1>
        <div className="ov-sub">Elizabeth Tower, palais de Westminster</div>
        <div className="ov-meta">1843–1859 · Charles Barry &amp; A. W. N. Pugin</div>
        <dl className="ov-facts">
          {FACTS.map((f) => (
            <div key={f.label}>
              <dt>{f.value}</dt>
              <dd>{f.label}</dd>
            </div>
          ))}
        </dl>
        <div className="ov-time" title="Les aiguilles des quatre cadrans suivent l'heure de Londres">
          <Svg name="horloge" />
          <span>Heure de Londres</span>
          <strong>{hh}</strong>
        </div>
      </section>

      <div className="ov-help">Glisser : tourner · Molette : zoomer · Clic droit : déplacer</div>

      <nav className="ov-bar" aria-label="Commandes">
        {VIEWPOINTS.map((v, i) => (
          <button
            key={v.id}
            type="button"
            className={`ov-btn ${view === v.id ? 'is-on' : ''}`}
            onClick={() => onView(v.id)}
            title={`${v.label} (touche ${i + 1})`}
          >
            <Svg name={v.id} />
            <span>{v.label}</span>
            <kbd>{i + 1}</kbd>
          </button>
        ))}
        <span className="ov-sep" />
        <button type="button" className="ov-btn" onClick={onNight} title="Jour / nuit (touche N)">
          <Svg name={night ? 'sun' : 'moon'} />
          <span>{night ? 'Jour' : 'Nuit'}</span>
        </button>
        <button type="button" className={`ov-btn ${touring ? 'is-on' : ''}`} onClick={onTour} title="Visite (touche V)">
          <Svg name={touring ? 'stop' : 'play'} />
          <span>Visite</span>
        </button>
      </nav>
    </div>
  );
}
