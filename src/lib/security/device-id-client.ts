"use client";

import type { DevicePlatform } from "@/types/domain";

const STORAGE_KEY = "axis_os_device_id_v1";

export function getOrCreateClientDeviceId(): string {
  if (typeof window === "undefined") return "";
  const existing = window.localStorage.getItem(STORAGE_KEY);
  if (existing && existing.length >= 16) {
    return existing;
  }
  const bytes = new Uint8Array(24);
  window.crypto.getRandomValues(bytes);
  const generated = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  window.localStorage.setItem(STORAGE_KEY, generated);
  return generated;
}

export function detectClientPlatform(): DevicePlatform {
  if (typeof window === "undefined") return "desktop";
  const ua = navigator.userAgent.toLowerCase();
  const isMobileUa = /android|iphone|ipad|ipod|mobile|opera mini|iemobile/i.test(ua);
  return isMobileUa || window.innerWidth < 1024 ? "mobile" : "desktop";
}

export function buildDefaultDeviceLabel(platform: DevicePlatform): string {
  if (typeof window === "undefined") {
    return platform === "mobile" ? "Mobile Device" : "Windows Desktop";
  }
  const ua = navigator.userAgent;
  if (platform === "mobile") {
    if (/iPhone/i.test(ua)) return "Personal iPhone";
    if (/Android/i.test(ua)) return "Personal Android Phone";
    return "Personal Mobile Device";
  }
  if (/Windows/i.test(ua)) return "Windows Desktop PC";
  if (/Mac/i.test(ua)) return "macOS Desktop";
  return "Desktop Browser";
}
