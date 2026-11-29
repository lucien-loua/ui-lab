import { cleanup } from "@testing-library/react";
import { afterEach } from "vite-plus/test";

declare global {
  var __UI_SDK_STRICT__: boolean | undefined;
}
globalThis.__UI_SDK_STRICT__ = true;

const doNothing = () => {
  // jsdom has no layout, popovers or scrolling: there is nothing to do.
};
const noRects: DOMRect[] = [];
const emptyRects = Object.assign(noRects, { item: (): DOMRect | null => null });

// jsdom lacks these, and popups need them to open.
HTMLElement.prototype.showPopover = doNothing;
HTMLElement.prototype.hidePopover = doNothing;
Element.prototype.getAnimations = () => [];
Element.prototype.scrollIntoView = doNothing;
Element.prototype.checkVisibility = () => true;
Element.prototype.getClientRects = () => emptyRects;
document.elementFromPoint = () => null;
document.elementsFromPoint = () => [];
globalThis.ResizeObserver ??= class {
  observe = doNothing;
  unobserve = doNothing;
  disconnect = doNothing;
};
document.head.append(
  Object.assign(document.createElement("style"), {
    textContent: "[popover] { display: block !important }",
  }),
);

afterEach(cleanup);
