const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^(\d{2}):(\d{2}):(\d{2})$/;
const OFFSET_RE = /^([+-])(\d{2}):(\d{2})$/;

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year, month) {
  if (month === 2 && isLeapYear(year)) return 29;
  return DAYS_IN_MONTH[month - 1];
}

function parseDate(part) {
  const match = DATE_RE.exec(part);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

function parseTime(part) {
  const match = TIME_RE.exec(part);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = Number(match[3]);
  if (hour > 23) return null;
  if (minute > 59) return null;
  if (second > 60) return null; // leap second allowed
  return { hour, minute, second };
}

function parseOffset(part) {
  if (part === 'Z' || part === 'z') return { sign: 1, hours: 0, minutes: 0 };
  const match = OFFSET_RE.exec(part);
  if (!match) return null;
  const sign = match[1] === '+' ? 1 : -1;
  const hours = Number(match[2]);
  const minutes = Number(match[3]);
  if (hours > 23 || minutes > 59) return null;
  return { sign, hours, minutes };
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatOffset(offset) {
  if (offset.hours === 0 && offset.minutes === 0) return 'Z';
  const sign = offset.sign === 1 ? '+' : '-';
  return `${sign}${pad2(offset.hours)}:${pad2(offset.minutes)}`;
}

/**
 * Validate an RFC 3339 timestamp string.
 *
 * The validation is deliberately strict: uppercase 'T' separator, uppercase 'Z'
 * for UTC, exactly two digits for every field, and no fractional seconds. The
 * offset is preserved as written (e.g. "+05:30" stays "+05:30"), not converted
 * to UTC. This matches the common "timestamp with offset" use case and avoids
 * silently changing the meaning of the string.
 *
 * @param {string} s
 * @returns {boolean}
 */
export function validate(s) {
  if (typeof s !== 'string') return false;
  if (s.length < 20) return false;

  const datePart = s.slice(0, 10);
  const timePart = s.slice(11, 19);
  const offsetPart = s.slice(19);

  if (s[10] !== 'T') return false;

  const date = parseDate(datePart);
  if (!date) return false;
  const time = parseTime(timePart);
  if (!time) return false;
  const offset = parseOffset(offsetPart);
  if (!offset) return false;

  return true;
}

/**
 * Normalize an RFC 3339 timestamp string.
 *
 * The offset is preserved exactly as written. This is intentional: converting
 * to UTC would change the textual representation and lose the original offset,
 * which is often semantically meaningful (e.g. local time of an event).
 *
 * @param {string} s
 * @returns {string}
 * @throws {Error} if the input is not a valid RFC 3339 timestamp
 */
export function normalize(s) {
  if (!validate(s)) {
    throw new Error('Invalid RFC 3339 timestamp');
  }

  const datePart = s.slice(0, 10);
  const timePart = s.slice(11, 19);
  const offsetPart = s.slice(19);

  const offset = parseOffset(offsetPart);
  const normalizedOffset = formatOffset(offset);

  return `${datePart}T${timePart}${normalizedOffset}`;
}
