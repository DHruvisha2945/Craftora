import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
  ImageOff,
} from "lucide-react";

const ANGLE_LABELS = [
  "Main / Front View",
  "Alternate Angle",
  "Craftsmanship Close-up",
  "Detail View",
  "Lifestyle View",
];

function ProductGallery({ mainImage, images = [], productName = "Product" }) {
  const shouldReduceMotion = useReducedMotion();

  const gallery = useMemo(() => {
    const raw = [mainImage, ...(Array.isArray(images) ? images : [])].filter(
      Boolean
    );
    return Array.from(new Set(raw));
  }, [mainImage, images]);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [brokenUrls, setBrokenUrls] = useState({});
  const [isHovering, setIsHovering] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(1);

  const touchStartX = useRef(null);
  const touchStartY = useRef(null);

  const safeIndex =
    selectedIndex >= 0 && selectedIndex < gallery.length ? selectedIndex : 0;
  const currentImage = gallery[safeIndex] || "";
  const totalImages = gallery.length;

  const goPrev = useCallback(() => {
    if (totalImages <= 1) return;
    setSelectedIndex((prev) => (prev - 1 + totalImages) % totalImages);
    setLightboxZoom(1);
  }, [totalImages]);

  const goNext = useCallback(() => {
    if (totalImages <= 1) return;
    setSelectedIndex((prev) => (prev + 1) % totalImages);
    setLightboxZoom(1);
  }, [totalImages]);

  const openLightbox = () => {
    if (!currentImage || brokenUrls[currentImage]) return;
    setLightboxZoom(1);
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    setLightboxZoom(1);
  }, []);

  // Keyboard navigation inside lightbox (ArrowLeft, ArrowRight, Escape, +/-)
  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      } else if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        setLightboxZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))));
      } else if (event.key === "-") {
        event.preventDefault();
        setLightboxZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxOpen, closeLightbox, goPrev, goNext]);

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)
    );
    const y = Math.max(
      0,
      Math.min(100, ((event.clientY - rect.top) / rect.height) * 100)
    );
    setZoomOrigin({ x, y });
  };

  const handleTouchStart = (event) => {
    const touch = event.touches?.[0];
    if (!touch) return;
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return;
    const touch = event.changedTouches?.[0];
    if (!touch) return;

    const dx = touch.clientX - touchStartX.current;
    const dy = touch.clientY - (touchStartY.current ?? touch.clientY);

    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const markBroken = (url) => {
    setBrokenUrls((prev) => ({ ...prev, [url]: true }));
  };

  const angleLabel = ANGLE_LABELS[safeIndex] || `View ${safeIndex + 1}`;

  return (
    <div className="space-y-3">
      {/* DESKTOP: Vertical Thumbnails Left + Large Main Image Right; MOBILE: Main Image + Horizontal Thumbnails */}
      <div className="flex flex-col-reverse gap-3.5 md:flex-row">
        {totalImages > 1 && (
          <div
            className="flex flex-row gap-2.5 overflow-x-auto pb-1 md:w-20 md:shrink-0 md:flex-col md:overflow-visible md:pb-0"
            role="listbox"
            aria-label="Product gallery thumbnails"
          >
            {gallery.map((imgUrl, idx) => {
              const isSelected = idx === safeIndex;
              const isBroken = brokenUrls[imgUrl];
              return (
                <button
                  type="button"
                  key={`${imgUrl}-${idx}`}
                  onClick={() => setSelectedIndex(idx)}
                  aria-label={`View ${ANGLE_LABELS[idx] || `image ${idx + 1}`}`}
                  aria-selected={isSelected}
                  className={`relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-sm border-2 bg-[#EFE5D3] transition-all md:w-full ${
                    isSelected
                      ? "border-[#B85A3A] shadow-sm ring-1 ring-[#B85A3A]/35"
                      : "border-[#1E3557]/12 opacity-75 hover:border-[#C59B27] hover:opacity-100"
                  }`}
                >
                  {isBroken ? (
                    <div className="flex h-full items-center justify-center text-[#1E3557]/40">
                      <ImageOff className="h-4 w-4" />
                    </div>
                  ) : (
                    <img
                      src={imgUrl}
                      alt={`${productName} - ${ANGLE_LABELS[idx] || `view ${idx + 1}`}`}
                      onError={() => markBroken(imgUrl)}
                      className="h-full w-full object-cover"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* MAIN IMAGE VIEWPORT */}
        <div
          className="group relative aspect-[4/5] flex-1 overflow-hidden rounded-sm border border-[#1E3557]/15 bg-[#EFE5D3]"
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onMouseMove={handleMouseMove}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {currentImage && !brokenUrls[currentImage] ? (
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImage}
                src={currentImage}
                alt={`${productName} — ${angleLabel}`}
                onClick={openLightbox}
                onError={() => markBroken(currentImage)}
                initial={shouldReduceMotion ? false : { opacity: 0.35 }}
                animate={{ opacity: 1 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0.35 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                style={
                  isHovering && !shouldReduceMotion
                    ? {
                        transform: "scale(1.85)",
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                      }
                    : {
                        transform: "scale(1)",
                        transformOrigin: "center center",
                      }
                }
                className="h-full w-full cursor-zoom-in object-cover transition-transform duration-200 ease-out select-none"
              />
            </AnimatePresence>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-[#1E3557]/60">
              <ImageOff className="h-8 w-8" />
              <span className="text-sm">Product photograph unavailable</span>
            </div>
          )}

          {/* TOP-LEFT ANGLE BADGE */}
          <div className="pointer-events-none absolute left-3 top-3 rounded-sm bg-[#F7F1E5]/90 px-2.5 py-1 font-montserrat text-[9px] font-semibold uppercase tracking-[0.14em] text-[#1E3557] shadow-xs">
            {safeIndex + 1} / {Math.max(1, totalImages)} · {angleLabel}
          </div>

          {/* TOP-RIGHT EXPAND / LIGHTBOX TRIGGER */}
          {currentImage && !brokenUrls[currentImage] && (
            <button
              type="button"
              onClick={openLightbox}
              aria-label="Open full-screen gallery"
              className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-sm bg-[#F7F1E5]/92 px-2.5 py-1.5 font-montserrat text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1E3557] shadow-xs transition-colors hover:bg-[#1E3557] hover:text-[#F7F1E5]"
            >
              <Expand className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Expand</span>
            </button>
          )}

          {/* PREV / NEXT ARROWS */}
          {totalImages > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous product image"
                className="absolute left-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full border border-[#1E3557]/15 bg-[#F7F1E5]/90 text-[#1E3557] shadow-sm transition-colors hover:bg-[#B85A3A] hover:text-[#F7F1E5]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next product image"
                className="absolute right-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full border border-[#1E3557]/15 bg-[#F7F1E5]/90 text-[#1E3557] shadow-sm transition-colors hover:bg-[#B85A3A] hover:text-[#F7F1E5]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          {/* DESKTOP HOVER HINT */}
          {currentImage && !brokenUrls[currentImage] && (
            <div className="pointer-events-none absolute bottom-3 left-3 hidden rounded-sm bg-[#1E3557]/80 px-2.5 py-1 text-[10px] tracking-wide text-[#F7F1E5] opacity-0 transition-opacity group-hover:opacity-100 md:block">
              Hover to inspect · Click to zoom
            </div>
          )}
        </div>
      </div>

      {/* FULL-SCREEN LIGHTBOX GALLERY */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} image gallery`}
          className="fixed inset-0 z-50 flex flex-col bg-[#1E3557]/96 text-[#F7F1E5] backdrop-blur-sm"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* LIGHTBOX TOP BAR */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F7F1E5]/12 px-4 py-3 sm:px-6">
            <div>
              <p className="font-cormorant text-xl font-semibold text-[#F7F1E5]">
                {productName}
              </p>
              <p className="font-montserrat text-[10px] uppercase tracking-[0.16em] text-[#C59B27]">
                {safeIndex + 1} of {totalImages} · {angleLabel}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setLightboxZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))
                }
                disabled={lightboxZoom <= 1}
                aria-label="Zoom out"
                className="grid h-9 w-9 place-items-center rounded-sm border border-[#F7F1E5]/20 bg-[#F7F1E5]/10 text-[#F7F1E5] hover:bg-[#B85A3A] disabled:opacity-40"
              >
                <ZoomOut className="h-4 w-4" />
              </button>

              <span className="min-w-[44px] text-center font-montserrat text-xs font-semibold">
                {Math.round(lightboxZoom * 100)}%
              </span>

              <button
                type="button"
                onClick={() =>
                  setLightboxZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))))
                }
                disabled={lightboxZoom >= 3}
                aria-label="Zoom in"
                className="grid h-9 w-9 place-items-center rounded-sm border border-[#F7F1E5]/20 bg-[#F7F1E5]/10 text-[#F7F1E5] hover:bg-[#B85A3A] disabled:opacity-40"
              >
                <ZoomIn className="h-4 w-4" />
              </button>

              {lightboxZoom > 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxZoom(1)}
                  aria-label="Reset zoom"
                  className="grid h-9 w-9 place-items-center rounded-sm border border-[#F7F1E5]/20 bg-[#F7F1E5]/10 text-[#F7F1E5] hover:bg-[#B85A3A]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close gallery"
                className="ml-2 grid h-9 w-9 place-items-center rounded-sm border border-[#F7F1E5]/25 bg-[#B85A3A] text-[#F7F1E5] hover:bg-[#964428]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* LIGHTBOX MAIN STAGE (CONTAIN-STYLE TO AVOID CROPPING) */}
          <div className="relative flex flex-1 items-center justify-center overflow-auto p-4 sm:p-8">
            {totalImages > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous image"
                className="fixed left-4 top-1/2 z-10 -translate-y-1/2 grid h-11 w-11 place-items-center rounded-full border border-[#F7F1E5]/25 bg-[#1E3557]/80 text-[#F7F1E5] hover:bg-[#B85A3A]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={currentImage}
              alt={`${productName} — ${angleLabel}`}
              style={{
                transform: `scale(${lightboxZoom})`,
                transformOrigin: "center center",
              }}
              className="max-h-[72vh] max-w-full object-contain transition-transform duration-200 select-none"
            />

            {totalImages > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next image"
                className="fixed right-4 top-1/2 z-10 -translate-y-1/2 grid h-11 w-11 place-items-center rounded-full border border-[#F7F1E5]/25 bg-[#1E3557]/80 text-[#F7F1E5] hover:bg-[#B85A3A]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* LIGHTBOX BOTTOM THUMBNAIL RAIL */}
          {totalImages > 1 && (
            <div className="flex items-center justify-center gap-2.5 overflow-x-auto border-t border-[#F7F1E5]/12 px-4 py-3">
              {gallery.map((imgUrl, idx) => (
                <button
                  type="button"
                  key={`lb-${imgUrl}-${idx}`}
                  onClick={() => {
                    setSelectedIndex(idx);
                    setLightboxZoom(1);
                  }}
                  aria-label={`Select lightbox image ${idx + 1}`}
                  className={`h-14 w-12 shrink-0 overflow-hidden rounded-sm border-2 transition-all ${
                    idx === safeIndex
                      ? "border-[#C59B27] scale-105"
                      : "border-transparent opacity-55 hover:opacity-100"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${productName} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ProductGallery;
