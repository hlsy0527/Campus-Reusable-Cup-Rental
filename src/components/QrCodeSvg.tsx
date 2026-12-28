import React from 'react';

interface QrCodeSvgProps {
  code: string;
  className?: string;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({ code, className = 'w-full h-full' }) => {
  // Deterministic seed from pickup code so new reservations render distinct inner blocks
  const hash = code.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 31, 7);
  const bit = (i: number) => ((hash >> (i % 16)) ^ (i * 7)) % 2 === 0;

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="currentColor"
      role="img"
      aria-label={`取杯憑證 QR Code ${code}`}
    >
      {/* Top-left finder */}
      <rect x="6" y="6" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
      <rect x="14" y="14" width="10" height="10" rx="1" />
      {/* Top-right finder */}
      <rect x="68" y="6" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
      <rect x="76" y="14" width="10" height="10" rx="1" />
      {/* Bottom-left finder */}
      <rect x="6" y="68" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
      <rect x="14" y="76" width="10" height="10" rx="1" />

      {/* Timing & data modules matching Stitch */}
      <rect x="40" y="8" width="6" height="6" />
      <rect x="52" y="8" width={bit(1) ? 8 : 6} height="6" />
      <rect x="40" y="20" width="12" height="6" />
      <rect x="56" y="20" width="6" height="12" />
      <rect x="8" y="40" width="6" height="10" />
      <rect x="20" y="40" width="12" height="6" />
      <rect x="40" y="40" width="10" height="10" rx="2" />
      <rect x="56" y="40" width="8" height="6" />
      <rect x="70" y="40" width="12" height="6" />
      <rect x="86" y="40" width="8" height={bit(2) ? 12 : 8} />
      <rect x="8" y="56" width="12" height="6" />
      <rect x="26" y="52" width="8" height="10" />
      <rect x="40" y="56" width="14" height="6" />
      <rect x="60" y="52" width="6" height="12" />
      <rect x="72" y="56" width="10" height="6" />
      <rect x="40" y="70" width="6" height="12" />
      <rect x="52" y="68" width="12" height="6" />
      <rect x="70" y="70" width="8" height="8" />
      <rect x="84" y="68" width="10" height="10" />
      <rect x="52" y="82" width={bit(3) ? 14 : 10} height="10" />
      <rect x="72" y="84" width="20" height="8" />
      {bit(4) && <rect x="40" y="88" width="6" height="6" />}
      {bit(5) && <rect x="86" y="56" width="6" height="6" />}
    </svg>
  );
};
