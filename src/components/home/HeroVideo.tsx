import { useEffect, useState } from 'react';

interface HeroVideoProps {
  src?: string;
  poster?: string;
  className?: string;
}

/**
 * Componente opcional de video de respaldo para escritorio.
 * Solo se renderiza si existe /video/hero.mp4 y el viewport es de escritorio.
 */
export function HeroVideo({
  src = '/video/hero.mp4',
  poster = '/img/hero/after.jpg',
  className,
}: HeroVideoProps) {
  const [isDesktop, setIsDesktop] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  if (!isDesktop || failed) {
    return null;
  }

  return (
    <video
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      autoPlay
      onError={() => setFailed(true)}
      className={className}
      aria-hidden="true"
    />
  );
}
