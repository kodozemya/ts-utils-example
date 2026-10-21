import type { Stats } from "./types.js";

/**
 * Числові функції бібліотеки.
 */

/**
 * Затискає число в межах діапазону.
 *
 * @param value число, яке треба затиснути
 * @param min нижня межа
 * @param max верхня межа, не менша за min
 * @returns value, якщо воно в межах; інакше найближчу межу
 * @throws {RangeError} якщо min більший за max
 *
 * @example
 * clamp(15, 0, 10); // 10
 * clamp(-3, 0, 10); // 0
 * clamp(5, 10, 0);  // RangeError
 */
export function clamp(value: number, min: number, max: number): number {
  /*
    Перевернутий діапазон — це не «дивні дані», а помилка в коді того,
    хто викликає. Мовчки повернути щось із такого діапазону означало б
    сховати цю помилку до першого дивного числа на екрані.
  */
  if (min > max) {
    throw new RangeError(`clamp: min (${min}) не може бути більшим за max (${max})`);
  }

  return Math.min(Math.max(value, min), max);
}

/**
 * Середнє арифметичне.
 *
 * @returns 0 для порожнього масиву — ділити на нуль не можна, а NaN
 * у звіті виглядає як поломка, хоч насправді означає «даних немає»
 *
 * @example
 * average([2, 4, 6]); // 4
 * average([]);        // 0
 */
export function average(values: readonly number[]): number {
  if (values.length === 0) return 0;

  const sum = values.reduce((total, value) => total + value, 0);
  return sum / values.length;
}

/**
 * Зведення по набору чисел: мінімум, максимум, середнє й кількість.
 *
 * Складений тип `Stats` у поверненні — не формальність. Він означає,
 * що той, хто викликає, одразу бачить усі чотири поля в підказці редактора
 * і не може випадково прочитати `avg` замість `average`.
 *
 * @example
 * getStats([3, 1, 4, 1, 5]);
 * // { min: 1, max: 5, average: 2.8, count: 5 }
 */
export function getStats(values: readonly number[]): Stats {
  if (values.length === 0) {
    return { min: 0, max: 0, average: 0, count: 0 };
  }

  /*
    Math.min(...values) на дуже великому масиві падає: кількість аргументів
    функції обмежена. Тому один прохід reduce — він працює на будь-якому розмірі.
  */
  const min = values.reduce((smallest, value) => Math.min(smallest, value));
  const max = values.reduce((largest, value) => Math.max(largest, value));

  return { min, max, average: average(values), count: values.length };
}

/**
 * Частка у відсотках, із захистом від ділення на нуль.
 *
 * @example
 * percent(3, 4); // 75
 * percent(3, 0); // 0
 */
export function percent(part: number, total: number): number {
  if (total === 0) return 0;

  return (part / total) * 100;
}

/**
 * Перетворює число або рядок на число.
 *
 * Параметр має тип-об'єднання `number | string`, і тіло звужує його
 * перевіркою `typeof`, а не приведенням `as`. У гілці `typeof value === "number"`
 * TypeScript знає, що value це число; після неї лишається тільки `string`,
 * тож `value.replace` компілюється без жодних підказок.
 *
 * Рядок може прийти з поля форми: пробіли між розрядами прибираються,
 * а кома вважається десятковим роздільником, як в українській локалі.
 *
 * @returns число або `undefined`, якщо з рядка число не виходить
 *
 * @example
 * toNumber(42);           // 42
 * toNumber("1 250,5");    // 1250.5
 * toNumber("десять");     // undefined
 * toNumber("");           // undefined
 */
export function toNumber(value: number | string): number | undefined {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }

  // Тут value вже string: Number("") дав би 0, тому порожній рядок окремо.
  const normalized = value.replace(/\s/g, "").replace(",", ".");
  if (normalized === "") return undefined;

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * Валюти, які бібліотека вміє форматувати.
 *
 * Це об'єднання рядкових літералів, а не просто `string`. Різниця в тому,
 * що `formatPrice(100, "BTC")` не скомпілюється: помилку видно в редакторі,
 * а не в проді. З типом `string` компілятор пропустив би будь-що —
 * і `"гривня"`, і друкарську помилку `"UHA"`.
 *
 * Тип живе тут, поруч із єдиною функцією, якій він потрібен, а не в
 * `types.ts`: туди виносять лише те, що використовує кілька файлів.
 */
export type Currency = "UAH" | "USD" | "EUR";

/**
 * Форматує ціну для виводу українською.
 *
 * @param value сума
 * @param currency код валюти з переліку {@link Currency}
 * @returns рядок з розділювачами розрядів і символом валюти
 *
 * @example
 * formatPrice(1250, "UAH"); // "1 250,00 ₴"
 * formatPrice(1250, "EUR"); // "1 250,00 €"
 * formatPrice(1250, "BTC"); // ✗ помилка ще в редакторі
 */
export function formatPrice(value: number, currency: Currency): string {
  return new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency,
    /*
      Без narrowSymbol локаль uk-UA виводить чужі валюти кодом:
      "1 250,00 EUR" замість "1 250,00 €". Свою гривню вона і так
      покаже символом, тому різницю помітно лише на USD та EUR —
      класичний випадок, який ловиться тільки перевіркою на всіх
      значеннях типу, а не на одному.
    */
    currencyDisplay: "narrowSymbol",
  }).format(value);
}
