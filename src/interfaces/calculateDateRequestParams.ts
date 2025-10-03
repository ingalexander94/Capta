export interface DateRequest {
  days?: number;
  hours?: number;
  date: Date;
}

export interface DayValidationCache {
  isWorkingDay: boolean;
  isHoliday: boolean;
  isValidWorkDay: boolean;
}

export interface WorkingDayCache {
  nextWorkingDay: string | null;
  previousWorkingDay: string | null;
  distanceToNext: number;
  distanceToPrevious: number;
}
