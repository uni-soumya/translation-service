import * as XLSX from 'xlsx';
import { ParsedRow } from '../types/index.js';

export class ParserService {
  /**
   * Parse .xlsx or .csv file buffer into rows
   */
  static parseFile(buffer: Buffer, filename: string): ParsedRow[] {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!sheet) throw new Error('No sheet found in workbook');

    const rows: ParsedRow[] = [];
    const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[];

    if (data.length === 0) throw new Error('File is empty');

    const headerRow = data[0];
    const keyIndex = headerRow.indexOf('key');
    const valueIndex = headerRow.indexOf('value');
    const descIndex = headerRow.indexOf('description');

    if (keyIndex === -1 || valueIndex === -1) {
      throw new Error('Missing required columns: key, value');
    }

    // Skip header row, parse data rows
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const key = row[keyIndex]?.toString().trim();
      const value = row[valueIndex]?.toString().trim();
      const description = descIndex >= 0 ? row[descIndex]?.toString() : undefined;

      if (key && value) {
        rows.push({ key, value, description, rowNumber: i + 1 });
      }
    }

    return rows;
  }

  /**
   * Convert rows to XLSX buffer
   */
  static rowsToXlsx(rows: ParsedRow[]): Buffer {
    const data = [
      ['key', 'value', 'description'],
      ...rows.map(r => [r.key, r.value, r.description || ''])
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Locales');
    return XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' });
  }
}
