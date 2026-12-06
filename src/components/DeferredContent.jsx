import { useEffect, useRef, useState } from 'react';

// SVG <image> does not support native lazy loading. Mount the entire collage
// shortly before it enters the viewport, keeping its space reserved meanwhile.
export default function DeferredContent({ children, className, style }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) { setReady(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setReady(true); observer.disconnect(); }
    }, { rootMargin: '300px 0px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={className} style={style}>{ready ? children : null}</div>;
}
