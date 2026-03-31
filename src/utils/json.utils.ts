/**
 * Expand dot-notation keys into nested objects
 * E.g., { "dashboard.title": "Title" } → { dashboard: { title: "Title" } }
 */
export function expandDotNotation(flat: Record<string, string>): Record<string, any> {
  const result: Record<string, any> = {};

  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split('.');
    let current = result;

    for (let i = 0; i < parts.length - 1; i++) {
      if (!current[parts[i]]) current[parts[i]] = {};
      current = current[parts[i]];
    }

    current[parts[parts.length - 1]] = value;
  }

  return result;
}

/**
 * Flatten nested objects into dot-notation keys
 * E.g., { dashboard: { title: "Title" } } → { "dashboard.title": "Title" }
 */
export function flattenDotNotation(obj: any, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;

    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      Object.assign(result, flattenDotNotation(value, newKey));
    } else if (typeof value === 'string') {
      result[newKey] = value;
    }
  }

  return result;
}
