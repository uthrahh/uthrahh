"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaAsset } from "@/lib/types";

const ASPECT_CLASS: Record<NonNullable<MediaAsset["aspect"]>, string> = {
  "16/9": "aspect-[16/9]",
  "4/3": "aspect-[4/3]",
  "1/1": "aspect-square",
  "3/2": "aspect-[3/2]",
  "3/4": "aspect-[3/4]",
};

/** Shown when an asset has no image yet (or it fails to load): the alt text set
 * as a plain typographic tile, so it reads as a cover rather than a gap. */
function Placeholder({ asset }: { asset: MediaAsset }) {
  return (
    <div
      role="img"
      aria-label={asset.alt}
      className="absolute inset-0 flex items-end bg-[#16130f] p-5"
    >
      <p aria-hidden="true" className="line-clamp-3 text-[15px] font-semibold leading-snug text-[#f4f1ea]">
        {asset.alt}
      </p>
    </div>
  );
}

/**
 * Full-size lightbox for a single MediaAsset. Mirrors the accessible
 * <dialog> pattern already used by ProjectDetailModal: native showModal(),
 * Escape and backdrop-click close for free, focus restored to the trigger
 * on close. The image renders with object-contain so its true aspect ratio
 * is preserved instead of the cropped object-cover used in card/frame view.
 */
function Lightbox({
  asset,
  open,
  onClose,
}: {
  asset: MediaAsset;
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Mirrors ProjectDetailModal: the <dialog> stays mounted and is driven
  // imperatively via showModal()/close() rather than being mounted only
  // while open. Closing it this way (instead of unmounting the element)
  // is what makes the browser restore focus to the trigger button and
  // fire the native "close" event for Escape/backdrop-click.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onClose();
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // Explicit Escape handling alongside the native <dialog> behavior, since
  // native support for closing a modal dialog on Escape is inconsistent
  // enough across browsers/automation not to rely on alone.
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={asset.alt}
      className="m-0 h-full max-h-full w-full max-w-full border-0 bg-transparent p-0 backdrop:bg-ink/65 backdrop:backdrop-blur-md open:animate-none"
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {open ? (
        <div className="relative flex h-full w-full items-center justify-center p-4 sm:p-10">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white/85 backdrop-blur-md transition-colors hover:border-white/30 hover:bg-black/55 hover:text-white sm:right-5 sm:top-5"
          >
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset.src}
            alt={asset.alt}
            className="max-h-full max-w-full rounded-lg object-contain"
          />
        </div>
      ) : null}
    </dialog>
  );
}

/**
 * Renders `asset.src` when it loads successfully; falls back to a
 * typographic tile automatically if the file is missing (404) or not
 * yet provided. This means media paths can be filled in ahead of time
 * (see MEDIA_CHECKLIST.md) and start rendering the instant the real file
 * is dropped into /public, with no code changes.
 */
export function MediaFrame({
  asset,
  className = "",
  imgClassName = "",
  priority = false,
  fill = false,
  lightbox = true,
}: {
  asset: MediaAsset;
  className?: string;
  /** Extra classes on the rendered <img> itself, e.g. a hover scale transition. */
  imgClassName?: string;
  priority?: boolean;
  /** Render as an absolutely-positioned layer filling its parent, instead of
   * owning its own aspect-ratio box. Use when the parent element (e.g. a
   * product-style card) already defines the box and the image is a
   * background layer with content stacked on top of it. */
  fill?: boolean;
  /** Clicking the image opens it in a larger lightbox view. Defaults to
   * true; set false when the image already sits inside its own click
   * target (e.g. a card whose click opens a full detail view). Has no
   * effect in `fill` mode, which never gets a lightbox trigger. */
  lightbox?: boolean;
}) {
  const [errored, setErrored] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const aspectClass = ASPECT_CLASS[asset.aspect ?? "4/3"];
  const showImage = Boolean(asset.src) && !errored;
  const canEnlarge = showImage && !fill && lightbox;

  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset.src}
      alt={asset.alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setErrored(true)}
      className={`h-full w-full object-cover ${imgClassName}`}
    />
  );

  const frame = (
    <div
      className={
        fill
          ? "absolute inset-0 overflow-hidden bg-paper-sunken"
          : `relative overflow-hidden rounded-lg border border-border bg-paper-sunken ${aspectClass}`
      }
    >
      {showImage ? (
        canEnlarge ? (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`View larger image: ${asset.alt}`}
            className="block h-full w-full cursor-zoom-in"
          >
            {img}
          </button>
        ) : (
          img
        )
      ) : (
        <Placeholder asset={asset} />
      )}
    </div>
  );

  const wrapped = fill ? (
    <div className={className}>{frame}</div>
  ) : (
    <figure className={className}>
      {frame}
      {asset.caption ? (
        <figcaption className="mt-2 text-xs text-ink-faint">{asset.caption}</figcaption>
      ) : null}
    </figure>
  );

  return (
    <>
      {wrapped}
      {canEnlarge ? (
        <Lightbox asset={asset} open={lightboxOpen} onClose={() => setLightboxOpen(false)} />
      ) : null}
    </>
  );
}
