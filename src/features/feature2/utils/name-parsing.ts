// src/utils/name-parsing.ts

/**
 * A stored name looks like: "Alice (1)"
 * Extract:
 *  - base:  "Alice"
 *  - index: 1
 */
export function parseStoredName(stored: string) {
  // Matches "Name (number)"
  const match = stored.match(/^(.*)\s+\((\d+)\)$/)

  if (!match) {
    return { base: stored, index: null }
  }

  const [, base, num] = match
  return {
    base: base.trim(),
    index: Number(num),
  }
}

/**
 * Convert the firstNames array of ONE contact.
 * Input:
 *   ["Alice (1)", "Bob (1)"]
 *
 * Output:
 *   [
 *     { base: "Alice", index: 1 },
 *     { base: "Bob", index: 1 },
 *   ]
 */
export function normalizeContactFirstNames(storedList: string[]) {
  return storedList.map(parseStoredName)
}

/**
 * Convert the entire form values for backend submission.
 *
 * Input {
 *   email: "test@example.com",
 *   contacts: [
 *     { firstNames: ["Alice (1)", "Bob (1)"], middleName: "", lastName: "Smith" },
 *     { firstNames: ["Charlie (2)"], middleName: "Q", lastName: "Jones" }
 *   ]
 * }
 *
 * Output {
 *   email: "test@example.com",
 *   contacts: [
 *     {
 *       index: 1,
 *       firstNames: [
 *         { base: "Alice", index: 1 },
 *         { base: "Bob", index: 1 }
 *       ],
 *       middleName: "",
 *       lastName: "Smith"
 *     },
 *     {
 *       index: 2,
 *       firstNames: [
 *         { base: "Charlie", index: 2 }
 *       ],
 *       middleName: "Q",
 *       lastName: "Jones"
 *     }
 *   ]
 * }
 */
export function normalizeFormValues(values: any) {
  return {
    ...values,
    contacts: values.contacts.map((contact: any, i: number) => ({
      index: i + 1,
      firstNames: normalizeContactFirstNames(contact.firstNames),
      middleName: contact.middleName,
      lastName: contact.lastName,
    })),
  }
}
