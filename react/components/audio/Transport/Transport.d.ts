export interface TransportProps {
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  recording?: boolean;
  defaultRecording?: boolean;
  onRecordingChange?: (recording: boolean) => void;
  loop?: boolean;
  defaultLoop?: boolean;
  onLoopChange?: (loop: boolean) => void;
  onStop?: () => void;
  onBack?: () => void;
  onForward?: () => void;
  controls?: Array<'back' | 'record' | 'forward' | 'loop'>;
  time?: number;
  duration?: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  disabled?: boolean;
  className?: string;
}
export declare function Transport(props: TransportProps): React.ReactElement;
