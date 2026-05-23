import "@testing-library/jest-dom/vitest";

// jsdom returns 0x0 for layout queries by default. @tanstack/react-virtual
// uses these to decide which rows to render, so without these stubs the
// virtualized table renders zero data rows in tests.
if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}

const originalGetBoundingClientRect =
  Element.prototype.getBoundingClientRect;
Element.prototype.getBoundingClientRect = function getBoundingClientRect() {
  const rect = originalGetBoundingClientRect.call(this) as DOMRect;
  if (rect.width === 0 && rect.height === 0) {
    return {
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 1024,
      bottom: 600,
      width: 1024,
      height: 600,
      toJSON: () => ({}),
    } as DOMRect;
  }
  return rect;
};

Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
  configurable: true,
  get() {
    return 600;
  },
});

Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
  configurable: true,
  get() {
    return 1024;
  },
});
