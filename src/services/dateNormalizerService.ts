import { AppConstants } from "../config/constants";
import { AppError } from "../config/errors";
import {
  DateRequest,
  DayValidationCache,
  WorkingDayCache,
} from "../interfaces/calculateDateRequestParams";
import { CalendarConfig } from "../interfaces/calendarConfig";

export class DateNormalizerService {
  private config: CalendarConfig;
  private holidaySet: Set<string>;
  private workingDaysSet: Set<number>;
  private dailyWorkMinutes: number;
  private dayValidationCache = new Map<string, DayValidationCache>();
  private workingDayCache = new Map<string, WorkingDayCache>();
  private cacheCreationTime = Date.now();
  private readonly MAX_CACHE_SIZE = 1000;
  private readonly CACHE_TTL_DAYS = 30;

  constructor(config: CalendarConfig, holidays: string[]) {
    this.config = config;
    this.holidaySet = new Set(holidays);
    this.workingDaysSet = new Set(config.workingDays);
    const totalWorkHours = this.config.workEndHour - this.config.workStartHour;
    const lunchDuration = this.config.lunchEndHour - this.config.lunchStartHour;
    this.dailyWorkMinutes = (totalWorkHours - lunchDuration) * 60;
  }

  private getDateKey(date: Date): string {
    return date.toISOString().split("T")[0];
  }

  private shouldClearCache(): boolean {
    const daysSinceCreation =
      (Date.now() - this.cacheCreationTime) / (1000 * 60 * 60 * 24);
    return (
      daysSinceCreation > this.CACHE_TTL_DAYS ||
      this.dayValidationCache.size > this.MAX_CACHE_SIZE
    );
  }

  private clearOldCache(): void {
    if (this.shouldClearCache()) {
      this.dayValidationCache.clear();
      this.workingDayCache.clear();
      this.cacheCreationTime = Date.now();
    }
  }

  private getDayValidation(date: Date): DayValidationCache {
    const dateKey = this.getDateKey(date);
    if (this.dayValidationCache.has(dateKey)) {
      return this.dayValidationCache.get(dateKey)!;
    }
    const isWorkingDay = this.workingDaysSet.has(date.getDay());
    const isHoliday = this.holidaySet.has(dateKey);
    const isValidWorkDay = isWorkingDay && !isHoliday;
    const validation: DayValidationCache = {
      isWorkingDay,
      isHoliday,
      isValidWorkDay,
    };
    this.clearOldCache();
    this.dayValidationCache.set(dateKey, validation);
    return validation;
  }

  private getWorkingDayNavigation(date: Date): WorkingDayCache {
    const dateKey = this.getDateKey(date);
    if (this.workingDayCache.has(dateKey)) {
      return this.workingDayCache.get(dateKey)!;
    }
    const navigation = this.calculateWorkingDayNavigation(date);
    this.clearOldCache();
    this.workingDayCache.set(dateKey, navigation);
    return navigation;
  }

  private calculateWorkingDayNavigation(date: Date): WorkingDayCache {
    let nextWorkingDay: string | null = null;
    let previousWorkingDay: string | null = null;
    let distanceToNext = 0;
    let distanceToPrevious = 0;
    const nextDate = new Date(date);
    for (let i = 1; i <= 10; i++) {
      nextDate.setDate(date.getDate() + i);
      const validation = this.getDayValidation(nextDate);
      if (validation.isValidWorkDay) {
        nextWorkingDay = this.getDateKey(nextDate);
        distanceToNext = i;
        break;
      }
    }
    const prevDate = new Date(date);
    for (let i = 1; i <= 10; i++) {
      prevDate.setDate(date.getDate() - i);
      const validation = this.getDayValidation(prevDate);
      if (validation.isValidWorkDay) {
        previousWorkingDay = this.getDateKey(prevDate);
        distanceToPrevious = i;
        break;
      }
    }
    return {
      nextWorkingDay,
      previousWorkingDay,
      distanceToNext,
      distanceToPrevious,
    };
  }

  private isValidWorkDay(date: Date): boolean {
    const validation = this.getDayValidation(date);
    return validation.isValidWorkDay;
  }

  private isWorkTime(date: Date): boolean {
    const hour = date.getHours();
    const minute = date.getMinutes();
    const second = date.getSeconds();
    const millisecond = date.getMilliseconds();
    if (hour < this.config.workStartHour || hour > this.config.workEndHour)
      return false;
    if (hour > this.config.lunchStartHour && hour < this.config.lunchEndHour)
      return false;
    if (
      hour === this.config.lunchStartHour &&
      (minute > 0 || second > 0 || millisecond > 0)
    )
      return false;
    if (
      hour === this.config.workEndHour &&
      (minute > 0 || second > 0 || millisecond > 0)
    )
      return false;
    return true;
  }

  private adjustToValidWorkTime(date: Date): Date {
    const newDate = new Date(date);
    const hour = newDate.getHours();
    const minute = newDate.getMinutes();
    const second = newDate.getSeconds();
    if (hour < this.config.workStartHour) {
      newDate.setDate(newDate.getDate() - 1);
      newDate.setHours(this.config.workEndHour, 0, 0, 0);
    } else if (
      hour >= this.config.lunchStartHour &&
      hour < this.config.lunchEndHour
    ) {
      newDate.setHours(this.config.lunchStartHour, 0, 0, 0);
    } else if (
      hour === this.config.lunchStartHour &&
      (minute > 0 || second > 0)
    ) {
      newDate.setHours(this.config.lunchStartHour, 0, 0, 0);
    } else if (hour > this.config.workEndHour) {
      newDate.setHours(this.config.workEndHour, 0, 0, 0);
    } else if (hour === this.config.workEndHour && (minute > 0 || second > 0)) {
      newDate.setHours(this.config.workEndHour, 0, 0, 0);
    }
    return newDate;
  }

  private findNearestWorkingDay(date: Date): Date {
    const navigation = this.getWorkingDayNavigation(date);
    if (navigation.nextWorkingDay && navigation.distanceToNext <= 10) {
      const cachedDate = new Date(navigation.nextWorkingDay);
      cachedDate.setHours(this.config.workStartHour, 0, 0, 0);
      return cachedDate;
    }
    const newDate = new Date(date);
    const increment = 1;
    let attempts = 0;
    const maxAttempts = 365;
    do {
      newDate.setDate(newDate.getDate() + increment);
      attempts++;
      if (attempts > maxAttempts) {
        throw new AppError(AppConstants.ERROR_MESSAGES.SAFE_LOOP);
      }
    } while (!this.isValidWorkDay(newDate));
    newDate.setHours(this.config.workStartHour, 0, 0, 0);
    return newDate;
  }

  private moveToPreviousValidDay(date: Date): Date {
    const navigation = this.getWorkingDayNavigation(date);
    if (navigation.previousWorkingDay && navigation.distanceToPrevious <= 10) {
      const cachedDate = new Date(navigation.previousWorkingDay);
      cachedDate.setHours(this.config.workEndHour, 0, 0, 0);
      return cachedDate;
    }
    const newDate = new Date(date);
    do {
      newDate.setDate(newDate.getDate() - 1);
    } while (!this.isValidWorkDay(newDate));
    newDate.setHours(this.config.workEndHour, 0, 0, 0);
    return newDate;
  }

  private getAvailableMinutesInDay(date: Date): {
    beforeLunch: number;
    afterLunch: number;
  } {
    const hour = date.getHours();
    const minute = date.getMinutes();
    const currentTotalMinutes = hour * 60 + minute;
    const lunchStartMinutes = this.config.lunchStartHour * 60;
    const lunchEndMinutes = this.config.lunchEndHour * 60;
    const workEndMinutes = this.config.workEndHour * 60;
    let beforeLunch = 0;
    let afterLunch = 0;
    if (currentTotalMinutes < lunchStartMinutes) {
      beforeLunch = lunchStartMinutes - currentTotalMinutes;
      afterLunch = workEndMinutes - lunchEndMinutes;
    } else if (currentTotalMinutes >= lunchEndMinutes) {
      afterLunch = workEndMinutes - currentTotalMinutes;
    }
    return { beforeLunch, afterLunch };
  }

  private addWorkingDays(date: Date, days: number): Date {
    let resultDate = new Date(date);
    const originalTime = {
      hour: date.getHours(),
      minute: date.getMinutes(),
      second: date.getSeconds(),
      millisecond: date.getMilliseconds(),
    };
    for (let i = 0; i < days; i++) {
      resultDate = this.findNearestWorkingDay(resultDate);
    }
    resultDate.setHours(
      originalTime.hour,
      originalTime.minute,
      originalTime.second,
      originalTime.millisecond
    );
    if (!this.isWorkTime(resultDate)) {
      const hour = originalTime.hour;
      if (
        hour >= this.config.lunchStartHour &&
        hour < this.config.lunchEndHour
      ) {
        resultDate.setHours(
          this.config.lunchEndHour,
          originalTime.minute,
          originalTime.second,
          originalTime.millisecond
        );
      } else if (hour >= this.config.workEndHour) {
        resultDate.setDate(resultDate.getDate() - 1);
        while (!this.isValidWorkDay(resultDate)) {
          resultDate.setDate(resultDate.getDate() - 1);
        }
        resultDate.setHours(this.config.workEndHour, 0, 0, 0);
      } else if (hour < this.config.workStartHour) {
        resultDate.setHours(this.config.workStartHour, 0, 0, 0);
      }
    }
    return resultDate;
  }

  private addWorkingHours(date: Date, hours: number): Date {
    let remainingMinutes = Math.round(hours * 60);
    let resultDate = new Date(date);
    let attempts = 0;
    const maxAttempts =
      Math.ceil(remainingMinutes / this.dailyWorkMinutes) * 10 + 100;
    while (remainingMinutes > 0 && attempts < maxAttempts) {
      attempts++;
      if (!this.isValidWorkDay(resultDate)) {
        resultDate = this.findNearestWorkingDay(resultDate);
        continue;
      }
      const hour = resultDate.getHours();
      if (hour < this.config.workStartHour) {
        resultDate.setHours(this.config.workStartHour, 0, 0, 0);
        continue;
      } else if (
        hour >= this.config.lunchStartHour &&
        hour < this.config.lunchEndHour
      ) {
        resultDate.setHours(this.config.lunchEndHour, 0, 0, 0);
        continue;
      } else if (hour >= this.config.workEndHour) {
        resultDate = this.findNearestWorkingDay(resultDate);
        continue;
      }
      const availableMinutes = this.getAvailableMinutesInDay(resultDate);
      const totalAvailable =
        availableMinutes.beforeLunch + availableMinutes.afterLunch;
      if (remainingMinutes <= totalAvailable) {
        if (remainingMinutes <= availableMinutes.beforeLunch) {
          resultDate.setMinutes(resultDate.getMinutes() + remainingMinutes);
        } else {
          const minutesAfterLunchNeeded =
            remainingMinutes - availableMinutes.beforeLunch;
          if (availableMinutes.beforeLunch > 0) {
            resultDate.setHours(this.config.lunchStartHour, 0, 0, 0);
          }
          resultDate.setHours(this.config.lunchEndHour, 0, 0, 0);
          resultDate.setMinutes(
            resultDate.getMinutes() + minutesAfterLunchNeeded
          );
        }
        remainingMinutes = 0;
      } else {
        remainingMinutes -= totalAvailable;
        resultDate = this.findNearestWorkingDay(resultDate);
      }
    }
    if (attempts >= maxAttempts) {
      throw new AppError(AppConstants.ERROR_MESSAGES.SAFE_LOOP);
    }
    return resultDate;
  }

  public getValidDate(input: Date): Date {
    let date = new Date(input);
    let safeCounter = 0;
    while (safeCounter < 365) {
      safeCounter++;
      if (this.isValidWorkDay(date)) {
        if (this.isWorkTime(date)) {
          return date;
        }
        const adjustedDate = this.adjustToValidWorkTime(date);
        if (
          adjustedDate.toDateString() === date.toDateString() &&
          this.isValidWorkDay(adjustedDate) &&
          this.isWorkTime(adjustedDate)
        ) {
          return adjustedDate;
        }
        date = adjustedDate;
        continue;
      }
      date = this.moveToPreviousValidDay(date);
    }
    throw new AppError(AppConstants.ERROR_MESSAGES.SAFE_LOOP);
  }

  public addWorkingTime(options: DateRequest): Date {
    const { days = 0, hours = 0 } = options;
    let resultDate = options.date;
    if (days > 0) {
      resultDate = this.addWorkingDays(resultDate, days);
    }
    if (hours > 0) {
      resultDate = this.addWorkingHours(resultDate, hours);
    }
    return resultDate;
  }
}
