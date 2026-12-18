import React, { useCallback, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import { ClipboardPaste, Crop, ImagePlus, RefreshCw, RotateCcw, RotateCw, Trash2, ZoomIn, ZoomOut } from "lucide-react";
import { Badge, Button, Modal, useToast } from "./adminUI";
import { cn } from "../../lib/utils";

/* ---------- canvas helpers ---------- */

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Supabase public URLs allow CORS; without this the canvas would be tainted.
    if (!src.startsWith("blob:") && !src.startsWith("data:")) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load the image for cropping."));
    img.src = src;
  });
}

const rad = (deg) => (deg * Math.PI) / 180;

/** Crops (and rotates) `src` to `area` and scales the result to at most `maxWidth`. */
async function cropToBlob(src, area, rotation, maxWidth) {
  const img = await loadImage(src);
  const sin = Math.abs(Math.sin(rad(rotation)));
  const cos = Math.abs(Math.cos(rad(rotation)));
  const bw = img.width * cos + img.height * sin;
  const bh = img.width * sin + img.height * cos;

  const rotated = document.createElement("canvas");
  rotated.width = bw;
  rotated.height = bh;
  const rc = rotated.getContext("2d");
  rc.translate(bw / 2, bh / 2);
  rc.rotate(rad(rotation));
  rc.drawImage(img, -img.width / 2, -img.height / 2);

  const scale = Math.min(1, maxWidth / area.width);
  const out = document.createElement("canvas");
  out.width = Math.round(area.width * scale);
  out.height = Math.round(area.height * scale);
  const oc = out.getContext("2d");
  oc.imageSmoothingQuality = "high";
  oc.drawImage(rotated, area.x, area.y, area.width, area.height, 0, 0, out.width, out.height);

  const toBlob = (type, q) => new Promise((r) => out.toBlob(r, type, q));
  let blob = await toBlob("image/webp", 0.88);
  // Older Safari can't encode WebP and quietly returns PNG; JPEG is far smaller then.
  if (!blob || blob.type !== "image/webp") blob = await toBlob("image/jpeg", 0.9);
  return blob;
}

/* ---------- crop dialog ---------- */

function CropDialog({ open, src, aspect, round, maxWidth, onCancel, onDone }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [area, setArea] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const previewTimer = useRef(null);

  useEffect(() => {
    if (open) { setCrop({ x: 0, y: 0 }); setZoom(1); setRotation(0); setPreview(null); }
  }, [open, src]);

  const onComplete = useCallback((_, pixels) => {
    setArea(pixels);
    clearTimeout(previewTimer.current);
    previewTimer.current = setTimeout(async () => {
      try {
        const blob = await cropToBlob(src, pixels, rotation, 480);
        setPreview((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(blob); });
      } catch { /* preview is optional */ }
    }, 120);
  }, [src, rotation]);

  useEffect(() => () => clearTimeout(previewTimer.current), []);

  const apply = async () => {
    if (!area) return;
    setBusy(true);
    try {
      const blob = await cropToBlob(src, area, rotation, maxWidth);
      onDone(blob);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onCancel}
      size="lg"
      icon={Crop}
      title="Crop image"
      description="Drag to position, scroll or use the slider to zoom."
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button onClick={apply} loading={busy} data-autofocus>Apply crop</Button>
        </>
      }
    >
      <div className="grid gap-5 md:grid-cols-[1fr_200px]">
        <div className="space-y-4">
          <div className="relative h-[320px] sm:h-[380px] overflow-hidden rounded-xl bg-[#0b0d12]">
            {src && (
              <Cropper
                image={src}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={aspect}
                cropShape={round ? "round" : "rect"}
                showGrid={!round}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onComplete}
                minZoom={1}
                maxZoom={4}
                zoomSpeed={0.15}
                objectFit="contain"
                mediaProps={src.startsWith("blob:") ? {} : { crossOrigin: "anonymous" }}
              />
            )}
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.2))} aria-label="Zoom out" className="text-muted-foreground hover:text-foreground"><ZoomOut className="w-4 h-4" /></button>
            <input
              type="range"
              min={1}
              max={4}
              step={0.01}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              aria-label="Zoom"
              className="flex-1 accent-[hsl(var(--primary))] cursor-pointer"
            />
            <button type="button" onClick={() => setZoom((z) => Math.min(4, z + 0.2))} aria-label="Zoom in" className="text-muted-foreground hover:text-foreground"><ZoomIn className="w-4 h-4" /></button>
            <div className="mx-1 h-5 w-px bg-border" />
            <button type="button" onClick={() => setRotation((r) => (r - 90 + 360) % 360)} aria-label="Rotate left" title="Rotate left" className="text-muted-foreground hover:text-foreground"><RotateCcw className="w-4 h-4" /></button>
            <button type="button" onClick={() => setRotation((r) => (r + 90) % 360)} aria-label="Rotate right" title="Rotate right" className="text-muted-foreground hover:text-foreground"><RotateCw className="w-4 h-4" /></button>
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Result</p>
          <div className={cn("overflow-hidden border border-border bg-muted", round ? "rounded-full aspect-square w-40 mx-auto md:w-full" : "rounded-lg")} style={round ? undefined : { aspectRatio: aspect }}>
            {preview && <img src={preview} alt="Cropped preview" className="h-full w-full object-cover" />}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Saved as an optimised image up to {maxWidth}px wide.
          </p>
        </div>
      </div>
    </Modal>
  );
}

/* ---------- field ---------- */

/**
 * Image picker with drag & drop, paste and a crop step. Keeps the cropped file in `file`
 * until the form is saved; `value` is the image already stored (a URL).
 */
export default function ImageField({
  value, file, onFileChange, onRemove, aspect = 2, round = false, maxWidth = 1600,
  emptyTitle = "Drop an image, or paste one", emptyHint, fallback,
}) {
  const toast = useToast();
  const input = useRef(null);
  const [source, setSource] = useState(null); // what the cropper edits: the original pick
  const [cropOpen, setCropOpen] = useState(false);
  const [fileUrl, setFileUrl] = useState(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!file) return setFileUrl(null);
    const url = URL.createObjectURL(file);
    setFileUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (f) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast("Please choose an image file.", "warning");
    if (f.size > 15 * 1024 * 1024) return toast("That image is over 15 MB. Try a smaller one.", "warning");
    setSource((old) => { if (old?.startsWith("blob:")) URL.revokeObjectURL(old); return URL.createObjectURL(f); });
    setCropOpen(true);
  };

  const pasteFromClipboard = async () => {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const type = item.types.find((t) => t.startsWith("image/"));
        if (type) return pick(new File([await item.getType(type)], `pasted.${type.split("/")[1]}`, { type }));
      }
      toast("No image found in the clipboard.", "warning");
    } catch {
      toast("Click the image area and press Ctrl/⌘ + V to paste.", "info");
    }
  };

  const shown = fileUrl || value || fallback;
  const isFallback = !fileUrl && !value && !!fallback;

  return (
    <>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      <div
        tabIndex={0}
        onPaste={(e) => {
          const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith("image/"));
          if (item) { e.preventDefault(); pick(item.getAsFile()); }
        }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files?.[0]); }}
        className={cn(
          "group relative outline-none transition-colors focus-visible:ring-4 focus-visible:ring-primary/15",
          round ? "flex items-center gap-5 rounded-xl" : "overflow-hidden rounded-xl",
          !shown && !round && "border-2 border-dashed",
          dragging ? "border-primary bg-accent" : !shown && !round ? "border-border bg-muted/40 hover:border-muted-foreground/30" : "",
        )}
      >
        {round ? (
          <>
            <div className={cn("relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-full border-2 bg-muted", dragging ? "border-primary" : "border-border border-dashed")}>
              {shown ? <img src={shown} alt="" className="h-full w-full object-cover" /> : (
                <div className="flex h-full items-center justify-center text-muted-foreground"><ImagePlus className="w-6 h-6" /></div>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" icon={ImagePlus} onClick={() => input.current?.click()}>{shown && !isFallback ? "Replace" : "Upload photo"}</Button>
                {shown && !isFallback && (
                  <Button size="sm" variant="ghost" icon={Crop} onClick={() => { if (!source) setSource(shown); setCropOpen(true); }}>Adjust</Button>
                )}
                {(file || value) && <Button size="sm" variant="danger-ghost" icon={Trash2} onClick={() => { onFileChange(null); onRemove?.(); }}>Remove</Button>}
              </div>
              <p className="text-xs text-muted-foreground">
                {isFallback ? "Showing the built-in photo. Upload one to replace it." : emptyHint || "Square crop · drag & drop or paste works too."}
              </p>
              {file && <Badge tone="primary">New photo · saved when you save</Badge>}
            </div>
          </>
        ) : shown ? (
          <div className="relative bg-muted" style={{ aspectRatio: aspect }}>
            <img src={shown} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/55 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
              <Button size="sm" variant="secondary" icon={RefreshCw} onClick={() => input.current?.click()}>Replace</Button>
              {!isFallback && <Button size="sm" variant="secondary" icon={Crop} onClick={() => { if (!source) setSource(shown); setCropOpen(true); }}>Crop</Button>}
              {(file || value) && <Button size="sm" variant="secondary" icon={Trash2} onClick={() => { onFileChange(null); onRemove?.(); }}>Remove</Button>}
            </div>
            <div className="absolute left-3 top-3 flex gap-1.5">
              {file && <Badge tone="primary" className="bg-card/90 backdrop-blur">New · saved on save</Badge>}
              {isFallback && <Badge className="bg-card/90 backdrop-blur">Built-in image</Badge>}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-card text-muted-foreground shadow-soft">
              <ImagePlus className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{emptyTitle}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{emptyHint || "PNG, JPG or WebP · you'll crop it next"}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => input.current?.click()}>Browse</Button>
              <Button size="sm" variant="ghost" icon={ClipboardPaste} onClick={pasteFromClipboard}>Paste</Button>
            </div>
          </div>
        )}
      </div>

      <CropDialog
        open={cropOpen}
        src={source}
        aspect={aspect}
        round={round}
        maxWidth={maxWidth}
        onCancel={() => setCropOpen(false)}
        onDone={(blob) => {
          const ext = blob.type === "image/webp" ? "webp" : "jpg";
          onFileChange(new File([blob], `image-${Date.now()}.${ext}`, { type: blob.type }));
          setCropOpen(false);
        }}
      />
    </>
  );
}
