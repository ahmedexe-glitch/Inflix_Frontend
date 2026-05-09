"use client";

import { getCardIcon } from "@/config/cardIcons";

/**
 * Client-rendered card icon so icons and hover states work reliably.
 */
export default function CardIcon({ iconKey, size = 24 }) {
  const Icon = getCardIcon(iconKey);
  return <Icon size={size} aria-hidden />;
}
