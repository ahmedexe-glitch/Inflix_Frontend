"use client";

import { useInView } from "react-intersection-observer";
import { useState, useEffect } from "react";

function Counter({ target, suffix = "" }) {
  const [count, setCount] = useState(0);
  const { ref, inView } = useInView({ threshold: 0.5, triggerOnce: true });

  useEffect(() => {
    if (!inView) return;

    const duration = 2;
    const steps = 60;
    const stepValue = target / steps;
    let currentStep = 0;

    const timer = setInterval(
      () => {
        currentStep++;
        setCount(Math.floor(stepValue * currentStep));

        if (currentStep >= steps) {
          setCount(target);
          clearInterval(timer);
        }
      },
      (duration * 1000) / steps,
    );

    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <div ref={ref} className="text-center">
      <div className="text-lg sm:text-3xl lg:text-5xl font-bold text-white mb-2">
        {count}
        <span>{suffix}</span>
      </div>
    </div>
  );
}

export default Counter;
