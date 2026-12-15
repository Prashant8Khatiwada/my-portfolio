import React, { useEffect, useRef, useState } from "react";
import { getProjectColors } from "../../lib/assetFallbacks";
import { embedUrl } from "../../lib/sites";

const MIN = 320;

/** The live site in a frame the visitor can drag from phone to desktop width. */
export default function StretchPreview({ project, onClose }) {
  const dialog = useRef(null);
  const [max, setMax] = useState(() => Math.max(MIN, window.innerWidth - 32));
  const [width, setWidth] = useState(() => Math.min(390, max));
  const [loaded, setLoaded] = useState(false);
  const [background, color] = getProjectColors(project.title);
  const shown = Math.min(width, max);

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    const onResize = () => setMax(Math.max(MIN, window.innerWidth - 32));
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      node.close();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-label={`${project.title}, live`}
      style={{ background, color }}
      className="w-screen h-[100dvh] max-w-none max-h-none m-0 p-0 overflow-hidden"
    >
      <div className="h-full flex flex-col">
        <div className="flex items-center gap-5 px-4 md:px-8 py-3 font-bold">
          <label className="flex-1 flex items-center gap-4">
            <span className="whitespace-nowrap tabular-nums w-[5.5ch]">{shown}px</span>
            <input
              type="range"
              min={MIN}
              max={max}
              value={shown}
              onChange={(e) => setWidth(Number(e.target.value))}
              aria-label="Width of the preview in pixels"
              className="w-full max-w-2xl h-8"
              style={{ accentColor: color }}
            />
          </label>
          <button type="button" onClick={onClose} className="link py-2">
            Close
          </button>
        </div>
        <div className="relative flex-1 flex justify-center px-4 pb-4 min-h-0">
          {!loaded && (
            <p role="status" className="absolute top-1/3 text-xl font-bold">
              Loading the live site…
            </p>
          )}
          <iframe
            src={embedUrl(project)}
            title={`${project.title} at ${shown} pixels wide`}
            sandbox="allow-scripts allow-same-origin allow-forms"
            style={{ width: shown }}
            onLoad={() => setLoaded(true)}
            className={`h-full border-0 ${loaded ? "bg-white" : ""}`}
          />
        </div>
      </div>
    </dialog>
  );
}
