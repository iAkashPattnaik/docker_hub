"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface TooltipProps {
  children: ReactNode;
  content: ReactNode;
  size?: "sm" | "lg";
}

export function Tooltip({ children, content, size = "sm" }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [flip, setFlip] = useState({ x: false, y: false });
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const hoverTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    hoverTimeout.current = setTimeout(() => {
      calculatePosition();
      setIsVisible(true);
    }, 150);
  };

  const handleMouseLeave = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setIsVisible(false);
  };

  const calculatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();

    let targetX = rect.left + rect.width / 2;
    let targetY = rect.top - 8; // default to top

    let flipX = false;
    let flipY = false;

    // We don't have tooltip rect until it renders, so we do a rough estimation
    // based on size or let it adjust after first render.
    const estimatedWidth = size === "lg" ? 400 : 250;
    const estimatedHeight = size === "lg" ? 200 : 50;

    // Check right edge
    if (targetX + estimatedWidth / 2 > window.innerWidth) {
      targetX = window.innerWidth - estimatedWidth / 2 - 16;
    }
    // Check left edge
    if (targetX - estimatedWidth / 2 < 0) {
      targetX = estimatedWidth / 2 + 16;
    }
    // Check top edge
    if (targetY - estimatedHeight < 0) {
      targetY = rect.bottom + 8; // flip to bottom
      flipY = true;
    }

    setCoords({ x: targetX, y: targetY });
    setFlip({ x: flipX, y: flipY });
  };

  useEffect(() => {
    if (isVisible && tooltipRef.current) {
      // Refine position
      const rect = triggerRef.current!.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();

      let newY = coords.y;
      let newFlipY = flip.y;

      if (!flip.y && rect.top - tooltipRect.height - 8 < 0) {
        newY = rect.bottom + 8;
        newFlipY = true;
      }

      let newX = rect.left + rect.width / 2;
      if (newX + tooltipRect.width / 2 > window.innerWidth) {
        newX = window.innerWidth - tooltipRect.width / 2 - 16;
      }
      if (newX - tooltipRect.width / 2 < 0) {
        newX = tooltipRect.width / 2 + 16;
      }

      setCoords({ x: newX, y: newY });
      setFlip({ ...flip, y: newFlipY });
    }
  }, [isVisible]);

  const tooltipWidthClass = size === "lg" ? "w-[400px]" : "max-w-[300px]";

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="inline-block"
      >
        {children}
      </div>
      {isVisible &&
        createPortal(
          <div
            ref={tooltipRef}
            className={`fixed z-50 pointer-events-none p-3 text-sm bg-popover text-popover-foreground border border-border rounded-md shadow-lg ${tooltipWidthClass}`}
            style={{
              left: coords.x,
              top: coords.y,
              transform: `translate(-50%, ${flip.y ? "0" : "-100%"})`,
            }}
          >
            {content}
          </div>,
          document.body,
        )}
    </>
  );
}
