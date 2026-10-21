/**
 * Публічний вхід бібліотеки.
 *
 * Той, хто нею користується, імпортує звідси й нізвідки більше. Завдяки
 * цьому внутрішні файли можна перейменовувати й ділити як завгодно —
 * назовні нічого не зміниться.
 */

export {
  chunk,
  unique,
  groupBy,
  partition,
  sortBy,
  last,
} from "./collections.js";

export {
  clamp,
  average,
  getStats,
  percent,
  toNumber,
  formatPrice,
} from "./stats.js";

/*
  `export type`, а не просто `export`: типи існують лише під час перевірки
  й зникають зі зібраного JavaScript. Явне слово type каже це і компілятору,
  і людині — а з увімкненим verbatimModuleSyntax воно ще й обов'язкове.
*/
export type { Stats, KeySelector, NumberSelector } from "./types.js";
export type { Currency } from "./stats.js";
