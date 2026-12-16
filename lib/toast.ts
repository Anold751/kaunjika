"use client";

export type ToastType = "success" | "error" | "info";

export interface ToastPayload {
  id: string;
  message: string;
  type: ToastType;
}

const EVENT = "kaunjika-toast";

export function toast(message: string, type: ToastType = "info") {
  if (typeof window === "undefined") return;
  const detail: ToastPayload = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    message,
    type,
  };
  window.dispatchEvent(new CustomEvent(EVENT, { detail }));
}

export function onToast(cb: (payload: ToastPayload) => void) {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => cb((e as CustomEvent<ToastPayload>).detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}