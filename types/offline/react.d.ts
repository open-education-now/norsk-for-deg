/**
 * Minimal React types for the offline sandbox (@types/react could not be installed).
 * Used exclusively via tsconfig.offline.json. In the normal setup
 * (npm install) the complete types from @types/react apply.
 */
type Key = string | number;
export type ReactNode = ReactElement | string | number | bigint | boolean | null | undefined | Iterable<ReactNode>;
export interface ReactElement {
  type: unknown;
  props: unknown;
  key: string | null;
}
export type SetStateAction<S> = S | ((prev: S) => S);
export type Dispatch<A> = (value: A) => void;
export interface MutableRefObject<T> {
  current: T;
}
export interface RefObject<T> {
  current: T;
}
export type Ref<T> = RefObject<T | null> | ((instance: T | null) => void) | null;
export interface Context<T> {
  Provider: (props: { value: T; children?: ReactNode }) => ReactElement;
  _default?: T;
}
export type PropsWithChildren<P = unknown> = P & { children?: ReactNode };
export type FC<P = object> = (props: P) => ReactNode;
export type ComponentType<P = object> = (props: P) => ReactNode;
export type CSSProperties = Record<string, string | number | undefined>;
export interface SVGAttributes<_T = Element> {
  className?: string;
  style?: CSSProperties;
  [k: string]: unknown;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponent = string | ((props: any) => ReactNode) | (new (props: any) => any);
export namespace JSX {
  type Element = ReactElement;
  type ElementType = AnyComponent;
  interface ElementChildrenAttribute {
    children: object;
  }
  interface IntrinsicAttributes {
    key?: Key | null;
  }
  interface IntrinsicElements {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [elemName: string]: any;
  }
}

export interface SyntheticEvent<T = Element> {
  currentTarget: T;
  target: EventTarget & T;
  preventDefault(): void;
  stopPropagation(): void;
}
export interface FormEvent<T = Element> extends SyntheticEvent<T> {}
export interface ChangeEvent<T = Element> extends SyntheticEvent<T> {
  target: EventTarget & T;
}
export interface KeyboardEvent<T = Element> extends SyntheticEvent<T> {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}
export interface MouseEvent<T = Element> extends SyntheticEvent<T> {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  clientX: number;
  clientY: number;
}

export type HTMLAttributes<_T = Element> = Record<string, unknown> & {
  className?: string;
  children?: ReactNode;
  id?: string;
};
export type ButtonHTMLAttributes<T = Element> = HTMLAttributes<T> & {
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
};
export type InputHTMLAttributes<T = Element> = HTMLAttributes<T> & {
  value?: string | number;
  type?: string;
};
export type TextareaHTMLAttributes<T = Element> = HTMLAttributes<T> & { value?: string };
export type SelectHTMLAttributes<T = Element> = HTMLAttributes<T> & { value?: string };
export type LabelHTMLAttributes<T = Element> = HTMLAttributes<T> & { htmlFor?: string };

export function useState<S>(initial: S | (() => S)): [S, Dispatch<SetStateAction<S>>];
export function useState<S = undefined>(): [S | undefined, Dispatch<SetStateAction<S | undefined>>];
export function useEffect(effect: () => void | (() => void), deps?: readonly unknown[]): void;
export function useLayoutEffect(effect: () => void | (() => void), deps?: readonly unknown[]): void;
export function useMemo<T>(factory: () => T, deps: readonly unknown[]): T;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useCallback<T extends (...args: any[]) => any>(cb: T, deps: readonly unknown[]): T;
export function useRef<T>(initial: T): MutableRefObject<T>;
export function useRef<T>(initial: T | null): RefObject<T | null>;
export function useContext<T>(ctx: Context<T>): T;
export function useId(): string;
export function useReducer<S, A>(reducer: (s: S, a: A) => S, initial: S): [S, Dispatch<A>];
export function createContext<T>(defaultValue: T): Context<T>;
export function useTransition(): [boolean, (cb: () => void) => void];
export const Fragment: (props: { children?: ReactNode; key?: Key }) => ReactElement;
export const StrictMode: (props: { children?: ReactNode }) => ReactElement;

declare const React: {
  Fragment: typeof Fragment;
  StrictMode: typeof StrictMode;
};
export default React;

declare global {
  namespace JSX {
    type Element = ReactElement;
    type ElementType = AnyComponent;
    interface ElementChildrenAttribute {
      children: object;
    }
    interface IntrinsicAttributes {
      key?: Key | null;
    }
    interface IntrinsicElements {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      [elemName: string]: any;
    }
  }
}
