import React, { useEffect, useRef, useState } from "react";
import { getFullPage, getProjectColors, getProjectImage } from "../../lib/assetFallbacks";
import { embedUrl, host } from "../../lib/sites";

/**
 * A project's site in a frame. Where the site allows it and it answers, this is the real thing;
 * otherwise a picture of it. Set live once it's worth loading. Click to use the site: until then the
 * mouse wheel keeps scrolling this page. A site in another domain can't be scrolled from here, so one
 * with a full-page picture scrolls that along with the page and swaps to the real site on click.
 * onPick replaces the click, for pictures and side panels.
 */
export default function LiveWindow({ project, live, onPick, pickLabel, className = "" }) {
  const view = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [answers, setAnswers] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [using, setUsing] = useState(false);
  const url = embedUrl(project);
  const full = getFullPage(project.title);
  const image = full || getProjectImage(project.title, project.image_url);
  const [background, color] = getProjectColors(project.title);

  useEffect(() => {
    const observer = new ResizeObserver(() => setSize({ w: view.current.clientWidth, h: view.current.clientHeight }));
    observer.observe(view.current);
    return () => observer.disconnect();
  }, []);

  // A dead domain rejects here, so its error page never replaces the picture.
  useEffect(() => {
    if (!live || !url || answers) return undefined;
    const stop = new AbortController();
    fetch(url, { mode: "no-cors", credentials: "omit", signal: stop.signal })
      .then(() => setAnswers(true))
      .catch(() => {});
    return () => stop.abort();
  }, [live, url, answers]);

  // Laid out at a real screen's width, then shrunk to fit.
  const base = size.w < 500 ? 390 : 1440;
  const scale = size.w / base;
  const showing = answers && loaded;

  return (
    <div className={`window ${className}`} onPointerLeave={() => setUsing(false)}>
      <div className="window-bar">
        <span className="truncate">{host(project.live_url) || project.title}</span>
        <span className="whitespace-nowrap">{!showing ? "Preview" : using ? "You’re using it" : "Live, click to use"}</span>
      </div>
      <div ref={view} className="window-view" style={{ background, color }}>
        {image ? (
          <img src={image} alt={`${project.title} website`} loading="lazy" />
        ) : (
          <span className="display absolute inset-0 grid place-items-center text-center text-[min(5vw,3.5rem)]">{project.title}</span>
        )}
        {answers && size.w > 0 && (
          <iframe
            src={url}
            title={`${project.title}, live`}
            tabIndex={using ? 0 : -1}
            sandbox="allow-scripts allow-same-origin allow-forms"
            referrerPolicy="no-referrer"
            onLoad={() => setTimeout(() => setLoaded(true), 900)}
            style={{
              width: base,
              height: size.h / scale,
              transform: `scale(${scale})`,
              opacity: showing && (using || !full) ? 1 : 0,
              pointerEvents: using ? "auto" : "none",
            }}
          />
        )}
        {!using && (showing || onPick) && (
          <button
            type="button"
            className="absolute inset-0 cursor-pointer"
            aria-label={onPick ? pickLabel : `Use ${project.title} here`}
            onClick={onPick || (() => setUsing(true))}
          />
        )}
      </div>
    </div>
  );
}
