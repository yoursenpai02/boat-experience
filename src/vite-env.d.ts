/// <reference types="vite/client" />

declare module 'virtual:hero-frames' {
  export const HERO_FRAMES: string[];
}

declare module 'virtual:exploded-frames' {
  export const EXPLODED_FRAMES: string[];
}

declare module 'lucide-react' {
  import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';
  export interface LucideProps extends SVGProps<SVGSVGElement> {
    size?: string | number;
    absoluteStrokeWidth?: boolean;
  }
  export type LucideIcon = ForwardRefExoticComponent<LucideProps & RefAttributes<SVGSVGElement>>;
  export const ArrowDown: LucideIcon;
  export const ArrowDownRight: LucideIcon;
  export const ArrowRight: LucideIcon;
  export const ArrowUp: LucideIcon;
  export const ArrowUpRight: LucideIcon;
  export const BatteryCharging: LucideIcon;
  export const Check: LucideIcon;
  export const CheckCircle2: LucideIcon;
  export const ChevronLeft: LucideIcon;
  export const ChevronRight: LucideIcon;
  export const Compass: LucideIcon;
  export const Cpu: LucideIcon;
  export const Droplets: LucideIcon;
  export const ExternalLink: LucideIcon;
  export const GitCompareArrows: LucideIcon;
  export const Headphones: LucideIcon;
  export const Info: LucideIcon;
  export const Layers: LucideIcon;
  export const Menu: LucideIcon;
  export const Mic: LucideIcon;
  export const Minus: LucideIcon;
  export const Play: LucideIcon;
  export const Plus: LucideIcon;
  export const Radio: LucideIcon;
  export const RotateCcw: LucideIcon;
  export const ShieldCheck: LucideIcon;
  export const ShoppingBag: LucideIcon;
  export const Sliders: LucideIcon;
  export const SlidersHorizontal: LucideIcon;
  export const Sparkles: LucideIcon;
  export const Square: LucideIcon;
  export const Trash2: LucideIcon;
  export const Volume2: LucideIcon;
  export const VolumeX: LucideIcon;
  export const Waves: LucideIcon;
  export const X: LucideIcon;
  export const Zap: LucideIcon;
}
