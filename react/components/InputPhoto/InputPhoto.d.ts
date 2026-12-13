/** A camera the browser can use. `id` works as a `camera` value. */
export interface InputPhotoCamera {
  id: string;
  label: string;
}
export interface InputPhotoOwnProps {
  /** `'back'` (default) or `'front'` pick by direction; any other string is a camera `id` from `onCamerasChange`. Desktops use the camera they have. */
  camera?: 'front' | 'back' | (string & {});
  /** Cameras the browser reports. Runs after the camera is allowed, since names are hidden before. Use it for your own picker. */
  onCamerasChange?: (cameras: InputPhotoCamera[]) => void;
}
/** Native attributes of the main button */
export type InputPhotoNative = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'>;
/** The value is the `File` (JPEG) taken, or `null` */
export type InputPhotoProps = InputBaseProps<File | null, HTMLButtonElement, InputPhotoOwnProps, InputPhotoNative>;
export declare const InputPhoto: React.ForwardRefExoticComponent<InputPhotoProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { Photo: typeof InputPhoto }
