"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { X } from "lucide-react";

interface VisionCard {
  num: string;
  title: string;
  image: string;
  description: string;
}

interface VisionModalProps {
  card: VisionCard;
  onClose: () => void;
}

export function VisionModal({ card, onClose }: VisionModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
      previous?.focus();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={card.title}
    >
      <div
        className="relative w-full max-w-sm rounded-sm overflow-hidden border border-white/10 shadow-2xl animate-vision-modal"
        style={{ maxHeight: "80vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative w-full aspect-[3/4]">
          <Image
            src={card.image}
            fill
            sizes="420px"
            className="object-cover"
            alt={card.title}
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />

          <button
            ref={closeRef}
            onClick={onClose}
            className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white/80 hover:text-white hover:bg-black/80 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-0 left-0 right-0 p-6">
            <p className="text-white/60 font-mono text-5xl font-bold leading-none mb-3">{card.num}</p>
            <h3 className="text-white font-bold text-2xl tracking-wide mb-2">{card.title}</h3>
            <p className="text-white/80 text-sm leading-relaxed">{card.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
