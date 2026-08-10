/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Logger } from '@nestjs/common';

export class Lib {
  private static readonly logger = new Logger(Lib.name);

  static readonly COMBINED_KEY_SEPARATOR = '~';
  static readonly EMPTY_STRING = '';
  static readonly CITY_STATE_ZIP = /^([^,]+),(\s)*([A-Z]{2}),?(\s)*(?:(\d{5})(-\d{4})?)?$/;
  static readonly STATE_ZIP = /^([A-Z]{2}),?(\s)*(?:(\d{5})(-\d{4})?)?$/;
  static getTimespent(start: number): string {
    const elapsed = Date.now() - start;
    return `Timespent is ${elapsed} ms`;
  }

  static buildCombinedKey(...keys: number[]): string {
    return keys.join(Lib.COMBINED_KEY_SEPARATOR);
  }

  static buildCombinedKeyString(...keys: string[]): string {
    return keys.join(Lib.COMBINED_KEY_SEPARATOR);
  }

  /**
   * Build a kebab-case slug from a human title. Mirrors the canonical
   * rule in RTQ-Admin-API `StringUtil.buildSlug` (the two repos cannot share code):
   * lower -> trim -> strip non-word/space/hyphen -> collapse [\s_-]+ to '-' -> trim '-'.
   * e.g. 'MyCOA' -> 'mycoa', 'Weekly Scans' -> 'weekly-scans'. Returns null for empty
   * input AND for input that reduces to empty (e.g. all-special-char titles like '!!!'),
   * so the column never stores a meaningless '' — matches the SQL backfill's NULLIF.
   */
  static buildSlug(str: string): string | null {
    if (str) {
      const slug = str
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      return slug || null;
    }
    return null;
  }

  /**
   * Replace place holder `{{parameter}}`
   * @param str
   * @param obj
   */
  static stringInject(str = '', obj = {}): string {
    let newStr = str;
    Object.keys(obj).forEach((key) => {
      const placeHolder = `{{${key}}}`;
      if (newStr.includes(placeHolder)) {
        newStr = newStr.replace(placeHolder, obj[key]);
      }
    });
    return newStr;
  }

  static toCamelCase(str: string): string {
    return str.replace(/[^a-z|0-9 ]/gi, '').replace(/(?:^\w|[A-Z]|\b\w|\s+)/g, function (match, index) {
      if (+match === 0) return ''; // or if (/\s+/.test(match)) for white spaces
      return index === 0 ? match.toLowerCase() : match.toUpperCase();
    });
  }

  static findObjectKeyByValue(object: any, value: any): string {
    return Object.keys(object).find((key) => object[key] === value);
  }

  static omitNull<T>(obj: T): T {
    Object.keys(obj)
      .filter((k) => obj[k] === null)
      .forEach((k) => delete obj[k]);
    return obj;
  }
}
