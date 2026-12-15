import React from "react";

// Small moving drawings, one per service, keyed by its title. Movement lives in site.css (.art-*).
const ART = {
  "web development": (
    <g className="art-layers">
      <g>
        <path className="fill-b" d="M200 178 340 233 200 288 60 233Z" />
        <path d="M130 233h70M165 247h70M200 219h70" />
      </g>
      <g>
        <path className="fill-c" d="M200 108 340 163 200 218 60 163Z" />
        <path d="m172 150-24 13 24 13M228 150l24 13-24 13" />
      </g>
      <g>
        <path className="fill-a" d="M200 22 340 77 200 132 60 77Z" />
        <path d="M95 63 235 118M170 72l60 24M206 58l60 24" />
      </g>
    </g>
  ),
  "backend development": (
    <>
      <path d="M110 92h70v58h110M110 208h70v-58" />
      <path className="art-packet" pathLength="1" d="M110 92h70v58h110" strokeWidth="13" />
      <path className="art-packet art-packet-2" pathLength="1" d="M110 208h70v-58h110" strokeWidth="13" />
      <rect className="fill-c" x="20" y="56" width="90" height="72" />
      <path d="M40 80h50M40 102h30" />
      <rect className="fill-b" x="20" y="172" width="90" height="72" />
      <path d="M40 196h50M40 218h30" />
      <path className="fill-a" d="M270 78v144c0 14 24 25 55 25s55-11 55-25V78" />
      <path d="M270 126c0 14 24 25 55 25s55-11 55-25M270 174c0 14 24 25 55 25s55-11 55-25" />
      <ellipse className="fill-b" cx="325" cy="78" rx="55" ry="25" />
    </>
  ),
  "ui/ux design": (
    <>
      <rect className="fill-b" x="40" y="30" width="320" height="240" />
      <path d="M40 72h320" />
      <rect x="64" y="96" width="118" height="150" strokeDasharray="10 9" />
      <rect className="fill-b" x="206" y="96" width="130" height="64" />
      <rect className="fill-b" x="206" y="182" width="130" height="64" />
      <g className="art-drag">
        <rect className="fill-a" x="64" y="96" width="118" height="150" />
        <path d="M84 214h60M84 194h78" />
        <path className="fill-ink" d="m150 206 12 58 14-20 24-4Z" />
      </g>
    </>
  ),
  "mobile first": (
    <>
      <rect className="fill-b art-widen" x="140" y="30" width="120" height="240" vectorEffect="non-scaling-stroke" />
      <rect className="fill-a art-block-1" x="162" y="56" width="76" height="52" />
      <rect className="fill-c art-block-2" x="162" y="124" width="76" height="52" />
      <rect className="fill-ink art-block-3" x="162" y="192" width="76" height="52" />
    </>
  ),
  "performance optimization": (
    <>
      <path className="fill-b" d="M50 230a150 150 0 0 1 300 0Z" />
      <path className="fill-a" d="M200 230 306 124a150 150 0 0 1 44 106Z" />
      <path d="M50 230H24M94 124 76 106M200 80V54M306 124l18-18M350 230h26" />
      <path className="art-needle" d="M200 230V108" strokeWidth="12" />
      <circle className="fill-ink" cx="200" cy="230" r="20" />
    </>
  ),
  "seo services": (
    <>
      <rect className="fill-b" x="50" y="20" width="300" height="46" />
      <circle cx="80" cy="42" r="9" />
      <path d="m87 49 10 9M116 43h120" />
      <g className="art-sink"><rect className="fill-b" x="50" y="88" width="300" height="50" /><path d="M72 106h110M72 122h190" /></g>
      <g className="art-sink"><rect className="fill-b" x="50" y="154" width="300" height="50" /><path d="M72 172h80M72 188h210" /></g>
      <g className="art-climb"><rect className="fill-a" x="50" y="220" width="300" height="50" /><path d="M72 238h140M72 254h220" strokeWidth="8" /></g>
    </>
  ),
  "technical consultation": (
    <>
      <path d="M40 150h90M130 150C190 150 180 50 250 50h70M130 150c60 0 50 100 120 100h70" strokeDasharray="10 9" />
      <path d="M130 150h190" strokeDasharray="10 9" />
      <path className="art-route" pathLength="1" d="M40 150h90C190 150 180 50 250 50h70" strokeWidth="13" />
      <circle className="fill-ink" cx="40" cy="150" r="18" />
      <circle className="fill-a" cx="340" cy="50" r="26" />
      <path d="m328 50 9 10 16-20" />
      <circle className="fill-b" cx="340" cy="150" r="20" />
      <circle className="fill-b" cx="340" cy="250" r="20" />
    </>
  ),
};

export default function ServiceArt({ title }) {
  const art = ART[title.trim().toLowerCase()];
  return art ? <svg viewBox="0 0 400 300" aria-hidden="true" className="art">{art}</svg> : null;
}
