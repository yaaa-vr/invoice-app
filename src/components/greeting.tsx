"use client";

import { useSyncExternalStore } from "react";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function Greeting() {
  // The server doesn't know the visitor's clock, so it shows a neutral text first
  const text = useSyncExternalStore(
    () => () => {},
    getGreeting,
    () => "Welcome back"
  );
  return <>{text}</>;
}