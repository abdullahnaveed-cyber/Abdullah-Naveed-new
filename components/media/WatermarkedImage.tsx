import type { CSSProperties } from 'react';

type Props = {
  src: string;
  alt: string;
  logo?: string;
  kind?: 'certificate' | 'portfolio';
  className?: string;
  imageClassName?: string;
  loading?: 'lazy' | 'eager';
  fillFrame?: boolean;
};

/** Display-only ownership overlay. Original uploads are not modified. */
export function WatermarkedImage({ src, alt, logo, kind = 'portfolio', className = '', imageClassName = '', loading = 'lazy', fillFrame = false }: Props) {
  const certificate = kind === 'certificate';
  const mark: CSSProperties = {
    position: 'absolute', pointerEvents: 'none', zIndex: 1,
    display: 'grid', placeItems: 'center', overflow: 'hidden',
    width: certificate ? '32%' : 'clamp(64px, 28%, 176px)',
    maxWidth: certificate ? '240px' : '176px',
    aspectRatio: logo ? '3 / 1' : 'auto',
    ...(certificate ? { top: '50%', left: '50%', transform: 'translate(-50%, -50%)', opacity: 0.19 } : {
      bottom: '4%', right: '4%', padding: '5px 8px', borderRadius: '6px', background: 'rgba(255,255,255,.74)', opacity: 0.82,
    }),
  };
  return <span className={`relative block min-w-0 overflow-hidden ${className}`} style={{ width: '100%', ...(fillFrame ? { height: '100%', minHeight: 0 } : {}) }}>
    <img src={src} alt={alt} loading={loading} decoding="async" draggable={false} className={imageClassName} />
    <span aria-hidden="true" style={mark}>
      {logo ? <span style={{display:'block',width:'100%',height:'100%',backgroundImage:`url(${JSON.stringify(logo)})`,backgroundPosition:'center',backgroundSize:'contain',backgroundRepeat:'no-repeat'}}/> : <span className="text-center text-[10px] font-semibold uppercase tracking-wide text-[#242424] sm:text-xs">Abdullah Naveed</span>}
    </span>
  </span>;
}
