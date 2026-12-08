import { useReveal } from '@/lib/hooks';
import type { ReactNode } from 'react';

export function SectionHeading({
  eyebrow,
  title,
  blurb,
}: {
  eyebrow: string;
  title: string;
  blurb: string;
}) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`text-center max-w-2xl mx-auto mb-12 transition-all duration-700 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`}
    >
      <span className="inline-block font-doodle text-2xl text-terra-500 mb-1">
        {eyebrow}
      </span>
      <h2 className="font-display font-semibold text-4xl sm:text-5xl text-ink-900 mb-4 leading-tight">
        {title}
      </h2>
      <p className="text-ink-600 text-lg">{blurb}</p>
    </div>
  );
}

export function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}
