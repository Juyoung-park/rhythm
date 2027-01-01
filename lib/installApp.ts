import { useSyncExternalStore } from "react";

// 안드로이드 크롬 등에서 설치 창을 띄울 수 있을 때 오는 알림. 아이폰과 아이패드에는 없다.
interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let waiting: InstallEvent | null = null;
const listeners = new Set<() => void>();
const set = (event: InstallEvent | null) => {
  waiting = event;
  listeners.forEach((listener) => listener());
};

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    // 브라우저가 아무 때나 묻지 않게 하고, 더보기의 단추를 눌렀을 때 묻는다.
    e.preventDefault();
    set(e as InstallEvent);
  });
  window.addEventListener("appinstalled", () => set(null));
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useCanInstall = (): boolean => useSyncExternalStore(subscribe, () => !!waiting, () => false);

/** 설치 창을 띄우고, 설치했는지 돌려준다. 같은 알림으로는 한 번만 물을 수 있다. */
export async function installApp(): Promise<boolean> {
  const event = waiting;
  if (!event) return false;
  await event.prompt();
  const { outcome } = await event.userChoice;
  set(null);
  return outcome === "accepted";
}

/** 홈 화면의 아이콘으로 연 상태인지 */
export const isInstalled = (): boolean =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

// 아이패드의 사파리는 자신을 맥이라고 알린다.
export const isApple = (): boolean => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 0);
