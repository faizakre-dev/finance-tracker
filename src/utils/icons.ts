import {
  airplane,
  bag,
  barbell,
  basket,
  briefcase,
  bus,
  cafe,
  car,
  card,
  cash,
  film,
  gameController,
  gift,
  heart,
  home,
  medkit,
  paw,
  phonePortrait,
  pricetag,
  receipt,
  restaurant,
  school,
  shirt,
  trendingUp,
  wallet,
} from "ionicons/icons";

/** Single source of truth for category icon keys stored in localStorage. */
export const categoryIconMap: Record<string, string> = {
  pricetag,
  restaurant,
  basket,
  car,
  receipt,
  bag,
  medkit,
  film,
  school,
  cash,
  wallet,
  "trending-up": trendingUp,
  home,
  airplane,
  "game-controller": gameController,
  barbell,
  paw,
  gift,
  "phone-portrait": phonePortrait,
  bus,
  cafe,
  shirt,
  heart,
  briefcase,
  card,
};

export const categoryIconOptions = Object.keys(categoryIconMap);

/** Safe fallback for category icons saved by older versions. */
export function iconForCategory(icon: string | undefined): string {
  return (icon && categoryIconMap[icon]) || pricetag;
}

/** Swatches offered by the category editor; all meet 3:1 on light surfaces. */
export const categoryColors = [
  "#6d4aff",
  "#0891b2",
  "#047857",
  "#d97706",
  "#e11d48",
  "#db2777",
  "#7c3aed",
  "#0284c7",
  "#65a30d",
  "#475569",
];
