"use client";

import { useSyncExternalStore } from "react";
import { VERIFIED_AT } from "@/data/scholarships";

/**
 * A tiny clock store. The server render uses the verification date so the
 * markup is stable; the client reads the real clock after hydration and
 * re-checks every 10 minutes so countdowns stay honest.
 */
const SERVER_NOW = new Date(`${VERIFIED_AT}T12:00:00Z`).getTime();
const TICK = 10 * 60 * 1000;
let clientNow = Date.now();

function subscribe(onChange: () => void) {
  const id = setInterval(() => {
    clientNow = Date.now();
    onChange();
  }, TICK);
  return () => clearInterval(id);
}

const getSnapshot = () => clientNow;
const getServerSnapshot = () => SERVER_NOW;

export function useNow() {
  return new Date(useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot));
}
