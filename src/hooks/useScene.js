import { useEffect, useState } from "react";
import { prefersStill } from "./useScrub";

/**
 * Starts a WebGL scene on a canvas once it is close to the screen. Returns true when it is drawing;
 * until then (or for good, without WebGL or with reduced motion) the page shows plain images.
 */
export default function useScene(canvas, name, items, state) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!canvas.current || !items.length || prefersStill()) return undefined;
    let stop;
    let gone = false;
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        try {
          const scenes = await import("../lib/scenes");
          if (!gone) stop = scenes[name](canvas.current, items, state, () => !gone && setReady(true));
        } catch (error) {
          console.warn("3D scene unavailable, showing images instead.", error);
        }
      },
      { rootMargin: "150% 0px" },
    );
    near.observe(canvas.current);
    return () => {
      gone = true;
      near.disconnect();
      stop?.();
      setReady(false);
    };
  }, [canvas, name, items, state]);

  return ready;
}
