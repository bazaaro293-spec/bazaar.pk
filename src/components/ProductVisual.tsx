import { useState } from 'react';
import { Package } from 'lucide-react';
import { useMedia } from '../lib/MediaContext';

interface ProductVisualProps {
  src?: string;
  alt: string;
  visualKey?: string;
  className?: string;
}

function StudioIllustration({ visualKey, alt }: { visualKey?: string; alt: string }) {
  const key = visualKey || 'default';

  return (
    <div
      className="w-full h-full bg-stone flex items-center justify-center relative overflow-hidden"
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 320 240"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle pure monochrome studio plane */}
        <rect width="320" height="240" fill="#F4F4F4" />
        <rect y="176" width="320" height="64" fill="#E5E5E5" />
        <ellipse cx="160" cy="184" rx="72" ry="10" fill="#D4D4D4" />

        {key === 'lamp' && (
          <g>
            {/* Base */}
            <rect x="122" y="170" width="76" height="12" rx="3" fill="#2A2D30" />
            {/* Stem */}
            <rect x="155" y="96" width="8" height="76" fill="#3B3F44" />
            <rect x="158" y="96" width="2" height="76" fill="#52565B" />
            {/* Arm & Shade */}
            <path d="M159 98 L194 64 L112 72" stroke="#2A2D30" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M108 82 C110 68, 210 68, 212 82 L208 88 L112 88 Z" fill="#1F2225" />
            {/* Warm glow cone */}
            <path d="M118 88 L90 176 H230 L202 88 Z" fill="#F6E6C2" fillOpacity="0.32" />
            <rect x="124" y="86" width="72" height="4" rx="2" fill="#F4D896" />
          </g>
        )}

        {key === 'earbuds' && (
          <g>
            {/* Open charging case */}
            <rect x="108" y="114" width="104" height="68" rx="22" fill="#1E2124" />
            <rect x="108" y="110" width="104" height="24" rx="12" fill="#2E3236" />
            <path d="M118 118 H202" stroke="#474C52" strokeWidth="2" strokeLinecap="round" />
            {/* Lid open behind */}
            <path d="M112 114 C112 78, 208 78, 208 114" fill="#24282C" />
            {/* Left earbud */}
            <ellipse cx="140" cy="128" rx="12" ry="15" fill="#ECEAE4" />
            <rect x="137" y="136" width="6" height="22" rx="3" fill="#D5D2CA" />
            {/* Right earbud */}
            <ellipse cx="180" cy="128" rx="12" ry="15" fill="#ECEAE4" />
            <rect x="177" y="136" width="6" height="22" rx="3" fill="#D5D2CA" />
            {/* Subtle indicator */}
            <rect x="154" y="150" width="12" height="2.5" rx="1.25" fill="#0A0A0A" />
          </g>
        )}

        {key === 'press' && (
          <g>
            {/* Handle */}
            <path d="M198 92 H226 C234 92 238 98 238 106 V148 C238 156 234 162 226 162 H198" stroke="#24282C" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            {/* Spout */}
            <path d="M122 88 L104 96 L122 108 Z" fill="#4B5056" />
            {/* Steel cylinder */}
            <rect x="122" y="84" width="76" height="98" rx="6" fill="#5A6066" />
            <rect x="130" y="84" width="14" height="98" fill="#7D848B" fillOpacity="0.55" />
            <rect x="180" y="84" width="10" height="98" fill="#3D4247" fillOpacity="0.5" />
            {/* Lid & walnut knob */}
            <rect x="118" y="76" width="84" height="10" rx="3" fill="#2B2E32" />
            <rect x="157" y="54" width="6" height="24" fill="#2B2E32" />
            <rect x="148" y="46" width="24" height="12" rx="5" fill="#7C5234" />
          </g>
        )}

        {key === 'vase' && (
          <g>
            {/* Taller chalk vase */}
            <path d="M126 180 C114 148, 114 114, 130 92 L130 68 H150 V92 C166 114, 166 148, 154 180 Z" fill="#DEDAD1" />
            <path d="M130 68 H150 V92 C142 98, 138 98, 130 92 Z" fill="#CFCAC0" />
            <path d="M136 102 C126 122, 126 152, 135 176" stroke="#EAE6DE" strokeWidth="4" strokeLinecap="round" />
            {/* Smaller silt vase */}
            <path d="M174 182 C160 162, 162 132, 178 122 L178 106 H200 V122 C216 132, 218 162, 204 182 Z" fill="#9E978B" />
            <ellipse cx="189" cy="106" rx="11" ry="3" fill="#7D766B" />
            <path d="M180 128 C170 144, 171 164, 179 178" stroke="#B5AEA3" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}

        {key === 'tote' && (
          <g>
            {/* Straps */}
            <path d="M134 102 V68 C134 52, 186 52, 186 68 V102" stroke="#4D3321" strokeWidth="8" strokeLinecap="round" fill="none" />
            {/* Body */}
            <path d="M104 98 H216 L208 182 H112 Z" fill="#6D482E" />
            <path d="M104 98 H216 L212 114 H108 Z" fill="#5B3B25" />
            {/* Front pocket seam */}
            <rect x="132" y="122" width="56" height="44" rx="2" stroke="#855C3D" strokeWidth="1.5" strokeDasharray="3 3" />
            {/* Brass rivets */}
            <circle cx="134" cy="108" r="2.5" fill="#C9A86A" />
            <circle cx="186" cy="108" r="2.5" fill="#C9A86A" />
            <circle cx="114" cy="108" r="2.5" fill="#C9A86A" />
            <circle cx="206" cy="108" r="2.5" fill="#C9A86A" />
          </g>
        )}

        {key === 'default' && (
          <g>
            <rect x="116" y="78" width="88" height="104" rx="6" fill="#E3DFD6" stroke="#CCC6BA" strokeWidth="1.5" />
            <circle cx="160" cy="122" r="22" fill="#D5CFC3" />
          </g>
        )}
      </svg>

      {key === 'default' && (
        <Package className="w-8 h-8 text-ink-muted absolute" strokeWidth={1.5} />
      )}
    </div>
  );
}

export function ProductVisual({
  src,
  alt,
  visualKey,
  className = '',
}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);
  const { resolve } = useMedia();
  const resolvedSrc = resolve(src, '');

  if (!resolvedSrc || failed) {
    return (
      <div className={`w-full h-full overflow-hidden bg-stone ${className}`}>
        <StudioIllustration visualKey={visualKey} alt={alt} />
      </div>
    );
  }

  return (
    <div className={`w-full h-full overflow-hidden bg-stone ${className}`}>
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}
