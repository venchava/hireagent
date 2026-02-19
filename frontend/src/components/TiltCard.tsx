"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";

export function TiltCard({
  children,
  className = "",
  glowColor = "rgba(59, 130, 246, 0.08)",
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState({ rotateX: 0, rotateY: 0 });
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });

  const handleMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setStyle({ rotateX: (y - 0.5) * -8, rotateY: (x - 0.5) * 8 });
    setGlowPos({ x: x * 100, y: y * 100 });
  };

  const handleLeave = () => {
    setStyle({ rotateX: 0, rotateY: 0 });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      animate={style}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={className}
      style={{
        perspective: 1000,
        transformStyle: "preserve-3d",
        background: `radial-gradient(circle at ${glowPos.x}% ${glowPos.y}%, ${glowColor}, transparent 60%)`,
      }}
    >
      {children}
    </motion.div>
  );
}
