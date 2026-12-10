import { retailerIconSrc, retailerLogoSrc, retailerLogoWidth } from '@/lib/retailer-logos';

interface Props {
  name: string;
  className?: string;
}

export default function RetailerLogo({ name, className = '' }: Props) {
  const cleanName = name.toLowerCase();

  if (cleanName.includes('jb hi-fi') || cleanName.includes('jb hifi')) {
    return (
      <div className={`inline-flex items-center justify-center bg-[#FFE500] px-2 py-1 rounded-sm text-black font-extrabold text-[11px] tracking-tighter leading-none font-sans uppercase ${className}`}>
        JB HI-FI
      </div>
    );
  }

  if (cleanName.includes('amazon')) {
    return (
      <div className={`inline-flex items-center justify-center font-bold text-xs text-slate-900 dark:text-white leading-none ${className}`}>
        <span>amazon</span>
        <span className="text-[9px] font-normal text-amber-500">.com.au</span>
      </div>
    );
  }

  if (cleanName.includes('good guys')) {
    return (
      <div className={`inline-flex items-center justify-center bg-[#002D62] text-white px-1.5 py-0.5 rounded-sm font-black text-[9px] tracking-tight leading-none uppercase ${className}`}>
        The Good Guys
      </div>
    );
  }

  if (cleanName.includes('harvey norman')) {
    return (
      <div className={`inline-flex items-center justify-center bg-[#0A2540] text-white px-1.5 py-0.5 rounded-sm font-bold text-[9px] tracking-tight leading-none ${className}`}>
        Harvey Norman
      </div>
    );
  }

  if (cleanName.includes('officeworks')) {
    return (
      <div className={`inline-flex items-center justify-center bg-[#00186B] text-white px-1.5 py-0.5 rounded-sm font-extrabold text-[9px] leading-none ${className}`}>
        Officeworks
      </div>
    );
  }

  if (cleanName.includes('bunnings')) {
    return (
      <div className={`inline-flex items-center justify-center bg-[#0D5233] text-white px-1.5 py-0.5 rounded-sm font-bold text-[9px] tracking-tight leading-none uppercase ${className}`}>
        Bunnings
      </div>
    );
  }

  // Marks added after the styled badges below were written come from the shared
  // logo list (lib/retailer-logos.ts), on white so they read in dark mode.
  if (['big w', 'dick smith', 'telstra', 'bing lee'].some((n) => cleanName.includes(n))) {
    const src = retailerLogoSrc(name);
    if (src) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} width={retailerLogoWidth(name, 16) as number} height={16} className={`h-4 w-auto rounded-sm bg-white px-1 py-0.5 ${className}`} />
      );
    }
  }

  if (cleanName.includes('kogan')) {
    return (
      <div className={`inline-flex items-center justify-center bg-[#E31B23] text-white px-1.5 py-0.5 rounded-sm font-black text-[10px] leading-none lowercase ${className}`}>
        kogan
      </div>
    );
  }

  if (cleanName.includes('ebay')) {
    return (
      <div className={`inline-flex items-center justify-center font-black text-xs leading-none ${className}`}>
        <span className="text-[#E53238]">e</span>
        <span className="text-[#0064D2]">b</span>
        <span className="text-[#F5AF02]">a</span>
        <span className="text-[#86B817]">y</span>
      </div>
    );
  }

  if (cleanName.includes('scorptec')) {
    return (
      <div className={`inline-flex items-center justify-center bg-slate-900 text-cyan-400 border border-cyan-500/30 px-1.5 py-0.5 rounded-sm font-bold text-[9px] leading-none ${className}`}>
        SCORPTEC
      </div>
    );
  }

  if (cleanName.includes('mwave')) {
    return (
      <div className={`inline-flex items-center justify-center bg-[#121E36] text-amber-400 px-1.5 py-0.5 rounded-sm font-bold text-[9px] leading-none ${className}`}>
        mwave
      </div>
    );
  }

  // Any other retailer with a mark on file (incl. AtroPIM's, via lib/retailer-logos.ts).
  const src = retailerLogoSrc(name);
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={name} width={retailerLogoWidth(name, 16) as number} height={16} className={`h-4 w-auto rounded-sm bg-white px-1 py-0.5 ${className}`} />
    );
  }

  const icon = retailerIconSrc(name);
  return (
    <div className={`inline-flex items-center justify-center gap-1 bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-white px-1.5 py-0.5 rounded-sm font-semibold text-[10px] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {icon && <img src={icon} alt="" width={12} height={12} className="h-3 w-3 rounded-[2px]" />}
      {name}
    </div>
  );
}
