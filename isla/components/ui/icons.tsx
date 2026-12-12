import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'pin' | 'bell' | 'search' | 'sliders' | 'home' | 'heart' | 'calendar' | 'chat'
  | 'arrowUpRight' | 'arrowRight' | 'chevronLeft' | 'chevronRight' | 'chevronsRight' | 'more' | 'star'
  | 'bed' | 'dinner' | 'tub' | 'ac' | 'wifi' | 'pool' | 'spa' | 'gym' | 'breakfast' | 'parking' | 'boat'
  | 'plane' | 'close' | 'send' | 'plus' | 'minus' | 'check' | 'share' | 'clock' | 'user' | 'shield' | 'card'
  | 'image' | 'trash' | 'flag' | 'compass';

type Props = { name: IconName; size?: number; color: string; strokeWidth?: number; fill?: string };

/** Line icons on a 24-unit grid. `color` has no default: the surface decides it. */
export function Icon({ name, size = 22, color, strokeWidth = 1.8, fill = 'none' }: Props) {
  const p = { stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const body = (() => {
    switch (name) {
      case 'pin':
        return (<><Path {...p} d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z" /><Circle {...p} cx={12} cy={9.5} r={2.5} /></>);
      case 'bell':
        return (<><Path {...p} d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z" /><Path {...p} d="M10.3 20a2 2 0 0 0 3.4 0" /></>);
      case 'search':
        return (<><Circle {...p} cx={11} cy={11} r={7} /><Path {...p} d="m20 20-4-4" /></>);
      case 'sliders':
        return (<><Path {...p} d="M4 8h9M17 8h3M4 16h3M11 16h9" /><Circle {...p} cx={15} cy={8} r={2} /><Circle {...p} cx={9} cy={16} r={2} /></>);
      case 'home':
        return (<><Path {...p} d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15V15h-6v5.5H5.5A1.5 1.5 0 0 1 4 19v-8.5Z" /></>);
      case 'heart':
        return <Path {...p} fill={fill} d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" />;
      case 'calendar':
        return (<><Rect {...p} x={4} y={5.5} width={16} height={15} rx={2.5} /><Path {...p} d="M8 3.5v4M16 3.5v4M4 10h16" /><Path {...p} d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" strokeWidth={strokeWidth + 0.8} /></>);
      case 'chat':
        return (<><Path {...p} d="M12 20.5a8.5 8.5 0 1 0-7.4-4.3L3.5 20.5l4.3-1.1A8.5 8.5 0 0 0 12 20.5Z" /><Path {...p} d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeWidth={strokeWidth + 0.9} /></>);
      case 'arrowUpRight':
        return <Path {...p} d="M7 17 17 7M9 7h8v8" />;
      case 'arrowRight':
        return <Path {...p} d="M5 12h14M13 6l6 6-6 6" />;
      case 'chevronLeft':
        return <Path {...p} d="m15 5-7 7 7 7" />;
      case 'chevronRight':
        return <Path {...p} d="m9 5 7 7-7 7" />;
      case 'chevronsRight':
        return <Path {...p} d="m5 6 6 6-6 6M12 6l6 6-6 6" />;
      case 'more':
        return (<><Circle cx={12} cy={5.5} r={1.4} fill={color} /><Circle cx={12} cy={12} r={1.4} fill={color} /><Circle cx={12} cy={18.5} r={1.4} fill={color} /></>);
      case 'star':
        return <Path {...p} fill={fill} d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z" />;
      case 'bed':
        return (<><Path {...p} d="M3 18v-6.5A1.5 1.5 0 0 1 4.5 10h15a1.5 1.5 0 0 1 1.5 1.5V18M3 15h18M3 18v1.5M21 18v1.5" /><Path {...p} d="M5.5 10V7.5A1.5 1.5 0 0 1 7 6h10a1.5 1.5 0 0 1 1.5 1.5V10" /></>);
      case 'dinner':
        return (<><Path {...p} d="M4 17h16M5.5 17a6.5 6.5 0 0 1 13 0M12 8.5V7M10.5 7h3" /></>);
      case 'tub':
        return (<><Path {...p} d="M3.5 12h17v2a5 5 0 0 1-5 5h-7a5 5 0 0 1-5-5v-2ZM7 19l-1 2M17 19l1 2M6 12V6a2 2 0 0 1 3.7-1" /></>);
      case 'ac':
        return (<><Rect {...p} x={3} y={5} width={18} height={8} rx={2} /><Path {...p} d="M7 10h10M8 16.5v2.5M12 16.5V20M16 16.5v2.5" /></>);
      case 'wifi':
        return (<><Path {...p} d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0" /><Path {...p} d="M12 19.5h.01" strokeWidth={strokeWidth + 1} /></>);
      case 'pool':
        return (<><Path {...p} d="M3 17c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0M8 14V5.5a2 2 0 0 1 4 0M16 14V5.5a2 2 0 0 0-4 0M8 9h8" /></>);
      case 'spa':
        return (<><Path {...p} d="M12 20c-4.5 0-8-3-8-7 3 0 6 1.5 8 4 2-2.5 5-4 8-4 0 4-3.5 7-8 7ZM12 17c-2-2.5-2-6.5 0-10 2 3.5 2 7.5 0 10Z" /></>);
      case 'gym':
        return (<><Path {...p} d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11" /></>);
      case 'breakfast':
        return (<><Path {...p} d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9ZM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1.5 1 1.5 1 3M12 3.5c0 1.5 1 1.5 1 3" /></>);
      case 'parking':
        return (<><Rect {...p} x={4} y={4} width={16} height={16} rx={3} /><Path {...p} d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3" /></>);
      case 'boat':
        return (<><Path {...p} d="M3 15.5h18l-2.5 4h-13L3 15.5ZM12 3.5v12M12 4.5l6 9H12" /></>);
      case 'plane':
        return <Path {...p} d="M10.5 13.5 4 11l1.5-1.5 7 .5 4-4a2 2 0 0 1 3 3l-4 4 .5 7L14.5 21 12 14.5l-3 3V20l-1.5 1-1-3-3-1 1-1.5h2.5l3.5-3Z" />;
      case 'close':
        return <Path {...p} d="M6 6l12 12M18 6 6 18" />;
      case 'send':
        return <Path {...p} d="M20.5 3.5 10 14M20.5 3.5l-6.5 17-4-6.5-6.5-4 17-6.5Z" />;
      case 'plus':
        return <Path {...p} d="M12 5v14M5 12h14" />;
      case 'minus':
        return <Path {...p} d="M5 12h14" />;
      case 'check':
        return <Path {...p} d="m5 12.5 4.5 4.5L19 7.5" />;
      case 'share':
        return (<><Path {...p} d="M12 15V3.5M7.5 8 12 3.5 16.5 8" /><Path {...p} d="M5 12.5V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5.5" /></>);
      case 'clock':
        return (<><Circle {...p} cx={12} cy={12} r={8.5} /><Path {...p} d="M12 7.5V12l3 2" /></>);
      case 'user':
        return (<><Circle {...p} cx={12} cy={8} r={4} /><Path {...p} d="M4.5 20.5a7.5 7.5 0 0 1 15 0" /></>);
      case 'shield':
        return (<><Path {...p} d="M12 3.5 19 6v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-2.5Z" /><Path {...p} d="m9 12 2 2 4-4" /></>);
      case 'card':
        return (<><Rect {...p} x={3} y={5.5} width={18} height={13} rx={2.5} /><Path {...p} d="M3 10h18M7 15h3" /></>);
      case 'image':
        return (<><Rect {...p} x={3.5} y={4.5} width={17} height={15} rx={2.5} /><Circle {...p} cx={9} cy={10} r={1.8} /><Path {...p} d="m20.5 16-4.5-4.5-9 8" /></>);
      case 'trash':
        return <Path {...p} d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5" />;
      case 'flag':
        return <Path {...p} d="M5 21V4.5M5 4.5h11l-2 4 2 4H5" />;
      case 'compass':
        return (<><Circle {...p} cx={12} cy={12} r={8.5} /><Path {...p} d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>);
    }
  })();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {body}
    </Svg>
  );
}
