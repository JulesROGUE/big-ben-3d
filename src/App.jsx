import { useCallback, useEffect, useRef, useState } from 'react';
import { createWorld } from './scene/world.js';
import { VIEWPOINTS, DEFAULT_VIEW, viewFromHash } from './viewpoints.js';
import Overlay from './ui/Overlay.jsx';
import './ui/overlay.css';

const isDark = () => document.documentElement.dataset.theme === 'dark';

/** Monte la scène 3D (canvas plein écran) et la petite surcouche HTML. */
export default function App() {
  const canvasRef = useRef(null);
  const worldRef = useRef(null);
  const [view, setView] = useState(() => (viewFromHash() || { id: DEFAULT_VIEW }).id);
  const [night, setNight] = useState(isDark);
  const [touring, setTouring] = useState(false);
  const [time, setTime] = useState(null);

  useEffect(() => {
    const world = createWorld(canvasRef.current, {
      initialView: view,
      night,
      onTime: setTime,
      onTourEnd: () => setTouring(false),
    });
    worldRef.current = world;
    return () => {
      world.dispose();
      worldRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (worldRef.current) worldRef.current.setNight(night);
  }, [night]);

  // thème du système / ?theme=dark → ambiance de nuit
  useEffect(() => {
    const obs = new MutationObserver(() => setNight(isDark()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  const goTo = useCallback((id) => {
    setView(id);
    if (window.location.hash === `#${id}`) worldRef.current?.setView(id, true);
    else window.location.hash = id;
  }, []);

  useEffect(() => {
    const onHash = () => {
      const vp = viewFromHash();
      if (!vp) return;
      setView(vp.id);
      worldRef.current?.setView(vp.id, true);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const toggleTour = useCallback(() => {
    const w = worldRef.current;
    if (!w) return;
    if (w.isTouring()) {
      w.stopTour();
      setTouring(false);
    } else {
      w.startTour();
      setTouring(true);
    }
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const i = Number(e.key) - 1;
      if (i >= 0 && i < VIEWPOINTS.length) goTo(VIEWPOINTS[i].id);
      else if (e.key === 'n' || e.key === 'N') setNight((n) => !n);
      else if (e.key === 'v' || e.key === 'V') toggleTour();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, toggleTour]);

  return (
    <>
      <canvas ref={canvasRef} className="bb-canvas" aria-label="Big Ben en 3D" />
      <Overlay
        view={view}
        night={night}
        touring={touring}
        time={time}
        onView={goTo}
        onNight={() => setNight((n) => !n)}
        onTour={toggleTour}
      />
    </>
  );
}
