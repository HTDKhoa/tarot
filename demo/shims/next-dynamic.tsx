import { lazy, Suspense, createElement, type ComponentType } from "react";

// Như next/dynamic: loader có thể trả về module ({ default }) hoặc chính component (`import(...).then((m) => m.X)`).
export default function dynamic<P extends object>(loader: () => Promise<{ default: ComponentType<P> } | ComponentType<P>>) {
  const C = lazy(() => loader().then((m) => ("default" in m ? m : { default: m })));
  return function Dynamic(props: P) {
    return createElement(Suspense, { fallback: null }, createElement(C, props));
  };
}
