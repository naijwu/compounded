import { useEffect, useRef, useState } from "react";

export function useInertialIndex(length: number) {
  const [value, setValue] = useState(0);
  const position = useRef(0);

  useEffect(() => {
    const maxIndex = Math.max(length - 1, 0);
    position.current = Math.min(Math.max(position.current, 0), maxIndex);
    setValue(position.current);
  }, [length]);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (length <= 0) return;
      const maxIndex = Math.max(length - 1, 0);
      const delta = e.deltaY / 100;
      position.current += delta;
      if (position.current < 0) position.current = 0;
      else if (position.current > maxIndex) position.current = maxIndex;
      setValue(position.current);
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
    };
  }, [length]);

  return value;
}
