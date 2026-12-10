import type { ReactElement, ReactNode } from './react';
export function jsx(type: unknown, props: unknown, key?: string): ReactElement;
export function jsxs(type: unknown, props: unknown, key?: string): ReactElement;
export const Fragment: unknown;
export namespace JSX {
  type Element = ReactElement;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type ElementType = string | ((props: any) => ReactNode) | (new (props: any) => any);
  interface ElementChildrenAttribute {
    children: object;
  }
  interface IntrinsicAttributes {
    key?: string | number | null;
  }
  interface IntrinsicElements {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [elemName: string]: any;
  }
}
