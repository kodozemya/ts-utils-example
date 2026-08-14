import type { KeySelector, NumberSelector } from "./types.js";

/**
 * Функції для роботи з колекціями.
 *
 * Усі вони чисті: не змінюють вхідні дані, не звертаються ні до мережі,
 * ні до DOM, ні до глобального стану. Однакові аргументи — однаковий
 * результат, завжди. Саме тому їх можна перевірити, просто прочитавши.
 */

/**
 * Розбиває масив на частини заданого розміру.
 *
 * Дженерик `<T>` тут не прикраса: він зберігає тип елементів.
 * Якщо передали `string[]`, назовні вийде `string[][]`, а не `unknown[][]` —
 * і наступна функція в ланцюжку працюватиме з рядками, а не з «чимось».
 *
 * @param items вихідний масив
 * @param size розмір однієї частини, ціле число більше за нуль
 * @returns масив частин; остання може бути коротшою
 * @throws {RangeError} якщо size не є цілим числом більше за нуль
 *
 * @example
 * chunk([1, 2, 3, 4, 5], 2); // [[1, 2], [3, 4], [5]]
 */
export function chunk<T>(items: readonly T[], size: number): T[][] {
  /*
    Перевірка аргументу, а не мовчазний дивний результат. З size = 0
    цикл нижче крутився б вічно, і застосунок просто завис би —
    помилку в такому разі шукають годинами.
  */
  if (!Number.isInteger(size) || size <= 0) {
    throw new RangeError(`chunk: size має бути цілим числом > 0, отримано ${size}`);
  }

  const result: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    // slice повертає новий масив — вхідні дані лишаються недоторканими.
    result.push(items.slice(index, index + size));
  }

  return result;
}

/**
 * Прибирає повтори, зберігаючи порядок першої появи.
 *
 * @example
 * unique(["a", "b", "a", "c"]); // ["a", "b", "c"]
 */
export function unique<T>(items: readonly T[]): T[] {
  /*
    Set зберігає порядок додавання й перевіряє наявність за сталий час.
    Наївний варіант через filter + indexOf працює квадратично:
    на десяти тисячах елементів різниця вже помітна оком.
  */
  return [...new Set(items)];
}

/**
 * Групує елементи за обчисленим ключем.
 *
 * @param items елементи
 * @param getKey функція, що повертає ключ групи
 *
 * @example
 * groupBy(["сир", "сіль", "мед"], (word) => word[0] ?? "");
 * // { "с": ["сир", "сіль"], "м": ["мед"] }
 */
export function groupBy<T>(
  items: readonly T[],
  getKey: KeySelector<T>,
): Record<string, T[]> {
  /*
    Object.create(null) замість {} — щоб об'єкт не успадкував нічого від
    Object.prototype. Інакше група з ключем "constructor" або "toString"
    натрапила б на вже наявну властивість і зламала б функцію.
  */
  const result: Record<string, T[]> = Object.create(null);

  for (const item of items) {
    const key = getKey(item);

    /*
      ??= створює групу лише за першої появи ключа.
      Через noUncheckedIndexedAccess TypeScript знає, що result[key]
      може бути undefined, і без цього рядка не пропустив би push нижче.
    */
    result[key] ??= [];
    result[key].push(item);
  }

  return result;
}

/**
 * Ділить елементи на дві частини за умовою.
 *
 * @returns кортеж `[ті, що підійшли, решта]`
 *
 * @example
 * partition([1, 2, 3, 4], (n) => n % 2 === 0); // [[2, 4], [1, 3]]
 */
export function partition<T>(
  items: readonly T[],
  predicate: (item: T) => boolean,
): [T[], T[]] {
  const matched: T[] = [];
  const rest: T[] = [];

  for (const item of items) {
    // Тернарний оператор тут читався б гірше: дія різна, а не значення.
    if (predicate(item)) {
      matched.push(item);
    } else {
      rest.push(item);
    }
  }

  return [matched, rest];
}

/**
 * Повертає **новий** відсортований масив.
 *
 * @example
 * sortBy([{ n: 3 }, { n: 1 }], (item) => item.n); // [{ n: 1 }, { n: 3 }]
 */
export function sortBy<T>(items: readonly T[], getValue: NumberSelector<T>): T[] {
  /*
    ГОЛОВНЕ: Array.prototype.sort сортує масив НА МІСЦІ й повертає його ж.
    Тому спершу копія через [...items] — інакше функція мовчки
    перевпорядкувала б масив, який їй просто дали почитати.
  */
  return [...items].sort((left, right) => getValue(left) - getValue(right));
}

/**
 * Останній елемент масиву.
 *
 * Повертає `T | undefined`, і це не перестраховка: для порожнього масиву
 * повертати нема чого. Тип змушує того, хто викликає, обробити цей випадок —
 * саме заради цього TypeScript і потрібен.
 *
 * @example
 * last([1, 2, 3]); // 3
 * last([]);        // undefined
 */
export function last<T>(items: readonly T[]): T | undefined {
  return items.at(-1);
}
