import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { FooterScene } from '../scene/FooterScene';

/** The closing picture. The page's particle spark lands on its sun (see [data-stage] below). */
export function Sunrise({ paused }: { paused: boolean }) {
  const reduced = useReducedMotion();
  const stopped = paused || reduced;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<FooterScene | null>(null);
  const initial = useRef({ stopped, reduced });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scene = new FooterScene(canvas, initial.current.stopped, !initial.current.reduced);
    sceneRef.current = scene;
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => { sceneRef.current?.setPaused(stopped); }, [stopped]);
  // With reduced motion the sun stays where it ends up instead of following the scroll.
  useEffect(() => { sceneRef.current?.setFollowScroll(!reduced); }, [reduced]);

  return (
    <div className="sunrise" aria-hidden="true">
      <canvas ref={canvasRef} />
      <div data-stage className="sun-stage" />
    </div>
  );
}
