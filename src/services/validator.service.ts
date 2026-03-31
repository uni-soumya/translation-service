import { ParsedRow, ValidationError } from '../types/index.js';
import { config } from '../config.js';

export class ValidatorService {
  private static readonly MAX_FILE_SIZE = config.MAX_FILE_SIZE_MB * 1024 * 1024;
  private static readonly MAX_ROWS = config.MAX_ROWS;
  private static readonly KEY_REGEX = /^[a-zA-Z0-9_.]+$/;
  private static readonly MAX_VALUE_LENGTH = 1000;

  /**
   * Stage 1: File validation (MIME, size, headers)
   */
  static validateFileFormat(buffer: Buffer, mimeType: string): ValidationError[] {
    const errors: ValidationError[] = [];

    if (buffer.length > this.MAX_FILE_SIZE) {
      errors.push({
        type: 'file',
        message: `File exceeds max size of ${config.MAX_FILE_SIZE_MB} MB`,
      });
    }

    if (
      ![
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv',
        'application/vnd.ms-excel',
      ].includes(mimeType)
    ) {
      errors.push({
        type: 'file',
        message: 'Only .xlsx and .csv files are supported',
      });
    }

    return errors;
  }

  /**
   * Stage 2: Row-level validation
   */
  static validateRows(rows: ParsedRow[]): ValidationError[] {
    const errors: ValidationError[] = [];
    const seenKeys = new Set<string>();

    if (rows.length === 0) {
      errors.push({
        type: 'row',
        message: 'File contains no translation rows',
      });
      return errors;
    }

    if (rows.length > this.MAX_ROWS) {
      errors.push({
        type: 'row',
        message: `File exceeds max rows of ${this.MAX_ROWS}`,
      });
    }

    for (const row of rows) {
      // Check required fields
      if (!row.key || !row.value) {
        errors.push({
          type: 'row',
          message: `Row ${row.rowNumber}: missing key or value`,
        });
        continue;
      }

      // Check key format
      if (!this.KEY_REGEX.test(row.key)) {
        errors.push({
          type: 'row',
          message: `Row ${row.rowNumber}: key '${row.key}' contains invalid characters (only alphanumeric, _, . allowed)`,
        });
      }

      // Check duplicates
      if (seenKeys.has(row.key)) {
        errors.push({
          type: 'row',
          message: `Row ${row.rowNumber}: duplicate key '${row.key}'`,
        });
      }
      seenKeys.add(row.key);

      // Check value length
      if (row.value.length > this.MAX_VALUE_LENGTH) {
        errors.push({
          type: 'row',
          message: `Row ${row.rowNumber}: value exceeds max length of ${this.MAX_VALUE_LENGTH}`,
        });
      }
    }

    return errors;
  }

  /**
   * Stage 4: Schema diff warnings (not errors)
   */
  static validateSchemaDiff(uploadedKeys: Set<string>, baselineKeys: Set<string>): string[] {
    const warnings: string[] = [];

    // Keys in uploaded but not in baseline
    for (const key of uploadedKeys) {
      if (!baselineKeys.has(key)) {
        warnings.push(`Key '${key}' not present in base en.json. Will be added.`);
      }
    }

    // Keys in baseline but not in uploaded
    for (const key of baselineKeys) {
      if (!uploadedKeys.has(key)) {
        warnings.push(`Key '${key}' in base en.json not present in upload. Existing value retained.`);
      }
    }

    return warnings;
  }
}
