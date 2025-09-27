import format from 'date-fns/format';
import isValid from 'date-fns/isValid';

const DEFAULT_INVALID_DATE_STRING = '-';
const DATE_FORMAT = 'yyyy-MM-dd';
const DATE_TIME_FORMAT = 'yyyy-MM-dd HH:mm';
const DATE_TIME_SECOND_FORMAT = 'yyyy-MM-dd HH:mm:ss';

export const toDate = (date: string | Date) => {
  return date instanceof Date ? date : new Date(date);
};

export const isDateValid = (date: string | Date | undefined) => {
  if (typeof date === 'string') {
    return isValid(new Date(date));
  }
  if (date instanceof Date) {
    return isValid(date);
  }
  return false;
};

export const formatDate = (
  dateFormat: string,
  date: string | Date | undefined,
  invalidStr = DEFAULT_INVALID_DATE_STRING,
) => {
  if (isDateValid(date)) {
    return format(toDate(date as string | Date), dateFormat);
  }
  return invalidStr;
};

export const toDateFormat = (
  date: string | Date | undefined,
  invalidStr = DEFAULT_INVALID_DATE_STRING,
) => {
  return formatDate(DATE_FORMAT, date, invalidStr);
};

export const toDateTimeFormat = (
  date: string | Date | undefined,
  invalidStr = DEFAULT_INVALID_DATE_STRING,
) => {
  return formatDate(DATE_TIME_FORMAT, date, invalidStr);
};

export const toDateTimeSecondFormat = (
  date: string | Date | undefined,
  invalidStr = DEFAULT_INVALID_DATE_STRING,
) => {
  return formatDate(DATE_TIME_SECOND_FORMAT, date, invalidStr);
};
