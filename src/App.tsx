import { useEffect, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Career, Contact, Hero, PartnerProducts, SoloProducts, TeamProducts } from './components/Sections';
import { ParticleScene, type Density, type Motion } from './scene/ParticleScene';

interface Props {
  density?: Density;
  motion?: Motion;
  trails?: boolean;
}

const WIDE_MIN = 900;

export default function App({ density = 'medium', motion = 'normal', trails = true }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<ParticleScene | null>(null);
  const [active, setActive] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [paused, setPaused] = useState(false);
  const [wide, setWide] = useState(() => innerWidth >= WIDE_MIN);

  useEffect(() => {
    const scene = new ParticleScene(canvasRef.current!, { density, motion, trails, onActiveChange: setActive });
    sceneRef.current = scene;
    const onResize = () => setWide(innerWidth >= WIDE_MIN);
    addEventListener('resize', onResize);
    return () => {
      removeEventListener('resize', onResize);
      scene.dispose();
      sceneRef.current = null;
      setSoundOn(false);
    };
    // Options are pushed in by the effect below; the scene is created once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.setOptions({ density, motion, trails });
  }, [density, motion, trails]);

  const toggleSound = () => {
    if (sceneRef.current) setSoundOn(sceneRef.current.toggleSound());
  };

  return (
    <div dir="rtl" className="page">
      <canvas ref={canvasRef} className="scene-canvas" aria-hidden="true" />
      <Header active={active} wide={wide} soundOn={soundOn} onToggleSound={toggleSound} />
      <main id="top">
        <Hero />
        <PartnerProducts />
        <TeamProducts onFocusProduct={n => sceneRef.current?.setFocus(n)} />
        <SoloProducts />
        <Career />
        <Contact paused={paused} />
      </main>
      <Footer paused={paused} onTogglePaused={() => setPaused(p => !p)} />
    </div>
  );
}
