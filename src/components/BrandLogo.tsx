interface BrandLogoProps {
  brandName?: string;
  variant?: 'light' | 'dark';
}

export default function BrandLogo({
  brandName = 'Am business Automobile',
  variant = 'light',
}: BrandLogoProps) {
  const isDark = variant === 'dark';
  const crimson = isDark ? '#EF4444' : '#9E0B0F';
  const contrastInk = isDark ? '#F8FAFC' : '#0F172A';
  const secondaryText = isDark ? '#E2E8F0' : '#1E293B';

  const isDefaultName =
    brandName.trim().toLowerCase() === 'am business automobile';

  return (
    <span className="inline-flex min-w-0 items-center gap-2.5 select-none">
      {/* Silhouette fidèle au logo original AM. BUSINESS AUTOMOBILE */}
      <svg
        viewBox="0 0 180 54"
        className="h-7 w-auto shrink-0 sm:h-8"
        aria-hidden="true"
      >
        {/* Toit, aile arrière et bas de caisse (rouge carmin) */}
        <path
          d="M7 44 C11 33 14 27 12 22 C24 22 44 10 82 7 C104 6 119 14 127 22 L120 22 C110 15 95 13 76 14 C57 15 47 21 44 25 C50 28 53 33 55 36 C45 27 28 24 17 34 C12 39 9 43 7 44 Z"
          fill={crimson}
        />
        {/* Passage de roue arrière */}
        <path
          d="M19 43 C24 31 44 31 49 43 C42 36 26 36 19 43 Z"
          fill={crimson}
        />
        {/* Bas de caisse dynamique */}
        <path
          d="M52 33 C55 36 58 40 59 42 L120 40 L63 38 C59 37 56 35 52 33 Z"
          fill={crimson}
        />

        {/* Ligne de capot et aile avant (noir sur clair / blanc sur sombre) */}
        <path
          d="M66 26 C86 30 107 24 132 22 C153 21 168 29 173 45 C167 38 161 36 155 36 L163 33 C153 27 137 26 118 28 C98 31 80 31 66 26 Z"
          fill={contrastInk}
        />
        {/* Passage de roue avant */}
        <path
          d="M122 43 C127 29 148 29 153 43 C146 35 129 35 122 43 Z"
          fill={contrastInk}
        />
      </svg>

      {/* Nom de marque fidèle sur une seule ligne */}
      {isDefaultName ? (
        <span className="min-w-0 truncate font-display text-[1.1rem] leading-none tracking-tight sm:text-[1.28rem]">
          <span className="font-bold" style={{ color: crimson }}>
            AM.
          </span>{' '}
          <span className="font-semibold" style={{ color: secondaryText }}>
            BUSINESS AUTOMOBILE
          </span>
        </span>
      ) : (
        <span
          className="min-w-0 truncate font-display text-lg font-bold tracking-tight sm:text-xl"
          style={{ color: contrastInk }}
        >
          {brandName}
        </span>
      )}
    </span>
  );
}
