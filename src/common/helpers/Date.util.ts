/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import * as dayjs from 'dayjs';

export class DateUtil {
  static DATE_TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss';

  public static daysDiffAsInt(date1: Date, date2: Date): number {
    return dayjs(date1).diff(dayjs(date2), 'day');
  }

  static subtract(dateTime: Date, amount: number, unit: dayjs.ManipulateType): Date {
    return dayjs(dateTime).subtract(amount, unit).toDate();
  }

  static format(dateTime: Date, format: string = DateUtil.DATE_TIME_FORMAT): string {
    return dayjs(dateTime).format(format);
  }
}
