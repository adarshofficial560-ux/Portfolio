import type Lenis from 'lenis';

let lenisInstance: Lenis | null = null;
type ScrollEventPayload = { deltaY: number; event: WheelEvent | TouchEvent | KeyboardEvent };
let wheelHandler: ((e: ScrollEventPayload) => boolean) | null = null;
let lockHandler: ((e: ScrollEventPayload) => boolean) | null = null;

export function setLenisInstance(instance: Lenis | null) {
  lenisInstance = instance;
}

export function getLenisInstance(): Lenis | null {
  return lenisInstance;
}

export function scrollToTop(immediate = false) {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { immediate });
  } else {
    window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
  }
}

export function scrollToBottom() {
  const height = document.documentElement.scrollHeight;
  if (lenisInstance) {
    lenisInstance.scrollTo(height);
  } else {
    window.scrollTo({ top: height, behavior: 'smooth' });
  }
}

export function scrollToPosition(
  target: number,
  options: { duration?: number; easing?: (t: number) => number; onComplete?: () => void } = {}
) {
  const { duration = 0.8, easing, onComplete } = options;
  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      duration,
      easing,
      force: true,
      onComplete: () => onComplete?.(),
    });
  } else {
    window.scrollTo({ top: target, behavior: 'smooth' });
    onComplete?.();
  }
}

export function setWheelHandler(fn: ((e: ScrollEventPayload) => boolean) | null) {
  wheelHandler = fn;
}

export function setLockHandler(fn: ((e: ScrollEventPayload) => boolean) | null) {
  lockHandler = fn;
}

export function virtualScrollFilter(e: ScrollEventPayload) {
  const allow = (lockHandler ? lockHandler(e) : true) && (wheelHandler ? wheelHandler(e) : true);
  if (!allow && e.event.cancelable) {
    e.event.preventDefault();
  }
  return allow;
}
