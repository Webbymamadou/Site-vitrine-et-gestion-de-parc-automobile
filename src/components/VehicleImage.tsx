import { useState } from 'react';
import { Car } from 'lucide-react';

interface VehicleImageProps {
  src?: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

const TONE_MAP: Record<string, { bg: string; body: string; accent: string; glass: string }> = {
  obsidian: { bg: '#E2E8F0', body: '#1E293B', accent: '#0F172A', glass: '#94A3B8' },
  slate: { bg: '#E5E7EB', body: '#334155', accent: '#1E293B', glass: '#CBD5E1' },
  cobalt: { bg: '#E2E8F0', body: '#1E3A8A', accent: '#172554', glass: '#BFDBFE' },
  silver: { bg: '#EEF2F6', body: '#64748B', accent: '#334155', glass: '#CBD5E1' },
};

function StudioCarRender({ descriptor, label }: { descriptor: string; label: string }) {
  const [, bodyType = 'berline', toneKey = 'slate'] = descriptor.split(':');
  const tone = TONE_MAP[toneKey] || TONE_MAP.slate;

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden select-none"
      style={{
        background: `linear-gradient(180deg, ${tone.bg} 0%, #F8FAFC 72%, #CBD5E1 100%)`,
      }}
      role="img"
      aria-label={label}
    >
      <svg
        viewBox="0 0 400 220"
        className="w-4/5 max-w-[320px] drop-shadow-sm"
        aria-hidden="true"
      >
        {/* Ombre au sol */}
        <ellipse cx="200" cy="176" rx="142" ry="12" fill="rgba(15, 23, 42, 0.14)" />

        {bodyType === '4x4' || bodyType === 'suv' ? (
          <g>
            {/* Carrosserie SUV / 4x4 */}
            <path
              d="M58 142 L64 106 L104 98 L142 66 L268 66 L312 96 L338 106 L342 142 Z"
              fill={tone.body}
            />
            {/* Vitres */}
            <path
              d="M116 96 L146 72 L202 72 L202 96 Z M210 72 L262 72 L298 96 L210 96 Z"
              fill={tone.glass}
            />
            {/* Phare avant & arrière */}
            <rect x="322" y="108" width="18" height="10" rx="2" fill="#F8FAFC" />
            <rect x="60" y="108" width="12" height="12" rx="2" fill="#DC2626" />
            {/* Bas de caisse */}
            <rect x="58" y="138" width="284" height="10" rx="3" fill={tone.accent} />
          </g>
        ) : bodyType === 'citadine' ? (
          <g>
            {/* Carrosserie Citadine */}
            <path
              d="M72 144 L78 112 L114 98 L148 70 L248 70 L292 102 L326 112 L330 144 Z"
              fill={tone.body}
            />
            <path
              d="M124 98 L152 76 L200 76 L200 98 Z M208 76 L244 76 L278 100 L208 100 Z"
              fill={tone.glass}
            />
            <rect x="310" y="114" width="16" height="9" rx="2" fill="#F8FAFC" />
            <rect x="74" y="114" width="10" height="10" rx="2" fill="#DC2626" />
            <rect x="72" y="140" width="258" height="8" rx="3" fill={tone.accent} />
          </g>
        ) : (
          <g>
            {/* Carrosserie Berline */}
            <path
              d="M54 144 L62 110 L108 102 L148 72 L252 72 L296 102 L342 112 L346 144 Z"
              fill={tone.body}
            />
            <path
              d="M120 100 L152 78 L202 78 L202 100 Z M210 78 L248 78 L284 100 L210 100 Z"
              fill={tone.glass}
            />
            <rect x="326" y="114" width="18" height="9" rx="2" fill="#F8FAFC" />
            <rect x="58" y="114" width="12" height="10" rx="2" fill="#DC2626" />
            <rect x="54" y="140" width="292" height="8" rx="3" fill={tone.accent} />
          </g>
        )}

        {/* Roues */}
        <g>
          <circle cx="118" cy="150" r="24" fill="#0F172A" />
          <circle cx="118" cy="150" r="13" fill="#CBD5E1" />
          <circle cx="118" cy="150" r="5" fill="#475569" />
          <circle cx="282" cy="150" r="24" fill="#0F172A" />
          <circle cx="282" cy="150" r="13" fill="#CBD5E1" />
          <circle cx="282" cy="150" r="5" fill="#475569" />
        </g>
      </svg>
      <span className="mt-1 text-xs font-medium text-slate-500">{label}</span>
    </div>
  );
}

export default function VehicleImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  eager = false,
}: VehicleImageProps) {
  const [hasError, setHasError] = useState(false);

  if (src && src.startsWith('studio:')) {
    return <StudioCarRender descriptor={src} label={alt} />;
  }

  if (!src || hasError) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center bg-slate-100 text-slate-400"
        role="img"
        aria-label={alt}
      >
        <Car className="h-10 w-10 stroke-[1.5]" />
        <span className="mt-2 px-4 text-center text-xs font-medium text-slate-500">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
