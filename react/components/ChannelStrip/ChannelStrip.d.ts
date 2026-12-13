export interface ChannelStripProps {
  label: string;
  level?: MeterValue;
  volume?: number;
  defaultVolume?: number;
  onVolumeChange?: (db: number) => void;
  pan?: number;
  defaultPan?: number;
  onPanChange?: (pan: number) => void;
  muted?: boolean;
  defaultMuted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  solo?: boolean;
  defaultSolo?: boolean;
  onSoloChange?: (solo: boolean) => void;
  length?: number;
  disabled?: boolean;
  className?: string;
}
export declare function ChannelStrip(props: ChannelStripProps): React.ReactElement;
