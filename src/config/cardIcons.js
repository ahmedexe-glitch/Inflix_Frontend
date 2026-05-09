/**
 * Card icons for Homepage Cards section (admin picker + user display).
 * Keys are stored in DB; components are resolved at runtime.
 */
import {
  MdVerifiedUser,
  MdGroup,
  MdAssignment,
  MdStars,
  MdRocketLaunch,
  MdSupport,
  MdSecurity,
  MdSpeed,
  MdLightbulb,
  MdTrendingUp,
  MdCode,
  MdDesignServices,
  MdAnalytics,
  MdCloudDone,
  MdHandshake,
  MdBuild,
  MdExtension,
  MdPsychology,
  MdPublic,
  MdWork,
} from "react-icons/md";

export const CARD_ICONS = [
  { key: "MdVerifiedUser", Icon: MdVerifiedUser },
  { key: "MdGroup", Icon: MdGroup },
  { key: "MdAssignment", Icon: MdAssignment },
  { key: "MdStars", Icon: MdStars },
  { key: "MdRocketLaunch", Icon: MdRocketLaunch },
  { key: "MdSupport", Icon: MdSupport },
  { key: "MdSecurity", Icon: MdSecurity },
  { key: "MdSpeed", Icon: MdSpeed },
  { key: "MdLightbulb", Icon: MdLightbulb },
  { key: "MdTrendingUp", Icon: MdTrendingUp },
  { key: "MdCode", Icon: MdCode },
  { key: "MdDesignServices", Icon: MdDesignServices },
  { key: "MdAnalytics", Icon: MdAnalytics },
  { key: "MdCloudDone", Icon: MdCloudDone },
  { key: "MdHandshake", Icon: MdHandshake },
  { key: "MdBuild", Icon: MdBuild },
  { key: "MdExtension", Icon: MdExtension },
  { key: "MdPsychology", Icon: MdPsychology },
  { key: "MdPublic", Icon: MdPublic },
  { key: "MdWork", Icon: MdWork },
];

const ICON_MAP = Object.fromEntries(CARD_ICONS.map(({ key, Icon }) => [key, Icon]));
const DEFAULT_ICON = MdVerifiedUser;

/** Get the React icon component for a stored key. Returns default if key is missing or unknown. */
export function getCardIcon(key) {
  if (!key || typeof key !== "string") return DEFAULT_ICON;
  return ICON_MAP[key.trim()] || DEFAULT_ICON;
}

export const CARD_ICON_KEYS = CARD_ICONS.map(({ key }) => key);
