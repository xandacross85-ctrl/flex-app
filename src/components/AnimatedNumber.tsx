import React, { useEffect, useRef, useState } from 'react';
import type { CurrencyCode } from '../types';
import { formatMoney } from '../utils/currency';

interface AnimatedNumberProps {
  valueInr: number;
  currency: CurrencyCode;
  usdRate: number;
  compact?: boolean;
  className?: string;
}

/** Smoothly rolling tabular monospace currency readout */
export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  valueInr,
  currency,
  usdRate,
  compact = false,
  className = '',
}) => {
  const [display, setDisplay] = useState(valueInr);
  const currentRef = useRef(valueInr);

  useEffect(() => {
    const start = currentRef.current;
    const end = valueInr;
    if (Math.abs(end - start) < 1) {
      setDisplay(end);
      currentRef.current = end;
      return;
    }

    const duration = 420;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = start + (end - start) * eased;
      currentRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [valueInr]);

  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {formatMoney(display, currency, usdRate, compact)}
    </span>
  );
};
