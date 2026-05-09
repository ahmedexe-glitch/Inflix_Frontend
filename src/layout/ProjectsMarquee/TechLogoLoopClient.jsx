"use client";

import LogoLoop from "./LogoLoop";

export default function TechLogoLoopClient({ logos }) {
  return (
    <LogoLoop
      logos={logos}
      speed={80}
      direction="left"
      logoHeight={60}
      gap={100}
      hoverSpeed={20}
      scaleOnHover
      fadeOut
      fadeOutColor="#ffffff"
      ariaLabel="Technology stack and tools"
      className="h-full"
    />
  );
}

