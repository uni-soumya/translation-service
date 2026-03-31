import { ParsedRow } from '../types/index.js';
import { expandDotNotation, flattenDotNotation } from '../utils/json.utils.js';

export class ConverterService {
  /**
   * Convert parsed rows to nested JSON
   */
  static rowsToJson(rows: ParsedRow[]): Record<string, any> {
    const flat: Record<string, string> = {};
    for (const row of rows) {
      flat[row.key] = row.value;
    }
    return expandDotNotation(flat);
  }

  /**
   * Convert nested JSON to flat dot-notation
   */
  static jsonToRows(json: Record<string, any>): ParsedRow[] {
    const flat = flattenDotNotation(json);
    return Object.entries(flat).map(([key, value], idx) => ({
      key,
      value,
      rowNumber: idx + 2, // +1 for 1-indexing, +1 for header
    }));
  }

  /**
   * Extract all keys from nested JSON
   */
  static extractKeys(json: Record<string, any>): Set<string> {
    const flat = flattenDotNotation(json);
    return new Set(Object.keys(flat));
  }
}
