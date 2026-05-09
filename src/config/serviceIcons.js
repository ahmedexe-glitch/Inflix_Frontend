/**
 * Service icons for Digital Services (admin picker + user display).
 * Keys are stored in DB; components are resolved at runtime.
 */
import {
  FaCode,
  FaMobileAlt,
  FaBrain,
  FaSearch,
  FaPalette,
  FaServer,
  FaBook,
  FaBullhorn,
  FaLaptopCode,
  FaCloud,
  FaShieldAlt,
  FaRocket,
  FaChartLine,
  FaCogs,
  FaLightbulb,
  FaGlobe,
  FaDatabase,
  FaLock,
  FaMagic,
  FaCog,
} from "react-icons/fa";

export const SERVICE_ICONS = [
  { key: "FaCode", Icon: FaCode },
  { key: "FaMobileAlt", Icon: FaMobileAlt },
  { key: "FaBrain", Icon: FaBrain },
  { key: "FaSearch", Icon: FaSearch },
  { key: "FaPalette", Icon: FaPalette },
  { key: "FaServer", Icon: FaServer },
  { key: "FaBook", Icon: FaBook },
  { key: "FaBullhorn", Icon: FaBullhorn },
  { key: "FaLaptopCode", Icon: FaLaptopCode },
  { key: "FaCloud", Icon: FaCloud },
  { key: "FaShieldAlt", Icon: FaShieldAlt },
  { key: "FaRocket", Icon: FaRocket },
  { key: "FaChartLine", Icon: FaChartLine },
  { key: "FaCogs", Icon: FaCogs },
  { key: "FaLightbulb", Icon: FaLightbulb },
  { key: "FaGlobe", Icon: FaGlobe },
  { key: "FaDatabase", Icon: FaDatabase },
  { key: "FaLock", Icon: FaLock },
  { key: "FaMagic", Icon: FaMagic },
  { key: "FaCog", Icon: FaCog },
];

const ICON_MAP = Object.fromEntries(SERVICE_ICONS.map(({ key, Icon }) => [key, Icon]));
const DEFAULT_ICON = FaCode;

/** Get the React icon component for a stored key. Returns default if key is missing or unknown. */
export function getServiceIcon(key) {
  if (!key || typeof key !== "string") return DEFAULT_ICON;
  return ICON_MAP[key.trim()] || DEFAULT_ICON;
}

export const SERVICE_ICON_KEYS = SERVICE_ICONS.map(({ key }) => key);
