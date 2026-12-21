import { CLINIC_CONFIG } from '../data/config';
import { SERVICES } from '../data/services';
import {
  formatAppointmentDate,
  isBeforeDay,
  parseISODate,
  startOfLocalDay,
} from './date';

export const MAX_NAME_LENGTH = 80;
export const MAX_MESSAGE_LENGTH = 500;
export const MAX_PHONE_INPUT_LENGTH = 20;

const DEFAULT_SERVICE_TITLE = SERVICES[0].title;
const ALLOWED_SERVICE_TITLES: ReadonlySet<string> = new Set(
  SERVICES.map((service) => service.title)
);

export function isAllowedServiceTitle(value: string): boolean {
  return ALLOWED_SERVICE_TITLES.has(value.trim());
}

export function resolveAllowedService(value?: string | null): string {
  if (!value) return DEFAULT_SERVICE_TITLE;
  const trimmed = value.trim();
  return ALLOWED_SERVICE_TITLES.has(trimmed) ? trimmed : DEFAULT_SERVICE_TITLE;
}

export interface AppointmentFormValues {
  name: string;
  phone: string;
  preferredDate: string;
  service: string;
  message: string;
}

export interface AppointmentFormErrors {
  name?: string;
  phone?: string;
  preferredDate?: string;
  message?: string;
}

const isSundayClosed = CLINIC_CONFIG.timings.isSundayClosed;

export function validateFullName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Please enter your full name.';
  }
  if (trimmed.length > MAX_NAME_LENGTH) {
    return `Full name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }
  return undefined;
}

/**
 * Validates Indian mobile numbers (10 digits starting with 6–9, with optional 0 / 91 / +91 prefix)
 * as well as standard E.164 international phone numbers (+<country code><number>, 8–15 digits).
 */
export function validatePhoneNumber(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Please enter your phone number.';
  }

  // Only allow optional leading +, digits, spaces, hyphens, parentheses, and dots
  if (!/^\+?[\d\s\-().]+$/.test(trimmed)) {
    return 'Enter a valid 10-digit Indian mobile number or international number (e.g. +91 95003 97388).';
  }

  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');

  if (hasPlus) {
    // Explicit +91 must follow Indian mobile numbering (starts with 6–9)
    if (digits.startsWith('91')) {
      return /^91[6-9]\d{9}$/.test(digits)
        ? undefined
        : 'Enter a valid 10-digit Indian mobile number after +91.';
    }
    // Supported international E.164 format: country code [1-9], 8 to 15 total digits
    return /^[1-9]\d{7,14}$/.test(digits)
      ? undefined
      : 'Enter a valid international phone number with country code (8–15 digits).';
  }

  // Handle 00 international prefix (e.g. 0044 7700 900077)
  if (digits.startsWith('00')) {
    const intlDigits = digits.slice(2);
    if (intlDigits.startsWith('91')) {
      return /^91[6-9]\d{9}$/.test(intlDigits)
        ? undefined
        : 'Enter a valid 10-digit Indian mobile number.';
    }
    return /^[1-9]\d{7,14}$/.test(intlDigits)
      ? undefined
      : 'Enter a valid international phone number (8–15 digits).';
  }

  // Domestic Indian mobile: 10 digits starting 6–9, optional trunk 0 or country prefix 91
  if (/^[6-9]\d{9}$/.test(digits)) return undefined;
  if (/^0[6-9]\d{9}$/.test(digits)) return undefined;
  if (/^91[6-9]\d{9}$/.test(digits)) return undefined;

  return 'Enter a valid 10-digit Indian mobile number or international number starting with +.';
}

/**
 * Validates optional preferred appointment date: if supplied, must parse strictly as YYYY-MM-DD,
 * not be in the past, and not fall on a closed clinic day (Sunday).
 */
export function validateAppointmentDate(
  value: string,
  now: Date = new Date()
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  const parsed = parseISODate(trimmed);
  if (!parsed) {
    return 'Please choose a valid date from the calendar.';
  }

  const today = startOfLocalDay(now);
  if (isBeforeDay(parsed, today)) {
    return 'Please choose today or an upcoming date.';
  }

  if (isSundayClosed && parsed.getDay() === 0) {
    return 'The clinic is closed on Sundays. Please pick another day.';
  }

  return undefined;
}

export function validateMessage(value: string): string | undefined {
  if (value.trim().length > MAX_MESSAGE_LENGTH) {
    return `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`;
  }
  return undefined;
}

export function validateAppointmentForm(
  values: AppointmentFormValues,
  now: Date = new Date()
): AppointmentFormErrors {
  const errors: AppointmentFormErrors = {};

  const nameError = validateFullName(values.name);
  if (nameError) errors.name = nameError;

  const phoneError = validatePhoneNumber(values.phone);
  if (phoneError) errors.phone = phoneError;

  const dateError = validateAppointmentDate(values.preferredDate, now);
  if (dateError) errors.preferredDate = dateError;

  const messageError = validateMessage(values.message);
  if (messageError) errors.message = messageError;

  return errors;
}

export interface SanitizeWhatsAppOptions {
  singleLine?: boolean;
}

export function sanitizeWhatsAppField(
  value: string,
  options: SanitizeWhatsAppOptions = {}
): string {
  const { singleLine = false } = options;
  let out = '';
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    // Strip unsafe ASCII C0 control chars, DEL, C1 controls, and Unicode bidi/directional controls
    const isUnsafeAsciiControl =
      code <= 0x08 ||
      code === 0x0b ||
      code === 0x0c ||
      (code >= 0x0e && code <= 0x1f) ||
      code === 0x7f;
    const isC1Control = code >= 0x80 && code <= 0x9f;
    const isBidiControl =
      code === 0x061c ||
      code === 0x200e ||
      code === 0x200f ||
      (code >= 0x202a && code <= 0x202e) ||
      (code >= 0x2066 && code <= 0x2069);

    if (isUnsafeAsciiControl || isC1Control || isBidiControl) {
      continue;
    }

    // Prevent line/header injection inside single-line WhatsApp fields
    if (singleLine && (code === 0x09 || code === 0x0a || code === 0x0d)) {
      out += ' ';
      continue;
    }

    out += value[i];
  }
  return singleLine ? out.replace(/\s+/g, ' ').trim() : out.trim();
}

export function isAllowedWhatsAppUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'wa.me' &&
      parsed.port === '' &&
      parsed.username === '' &&
      parsed.password === '' &&
      parsed.pathname === `/${CLINIC_CONFIG.contact.whatsappNumber}`
    );
  } catch {
    return false;
  }
}

export function buildAppointmentWhatsAppMessage(values: AppointmentFormValues): string {
  const trimmedDate = values.preferredDate.trim();
  const formattedDate = trimmedDate ? formatAppointmentDate(trimmedDate) : '';
  const cleanName = sanitizeWhatsAppField(values.name, { singleLine: true });
  const cleanPhone = sanitizeWhatsAppField(values.phone, { singleLine: true });
  const cleanService = sanitizeWhatsAppField(resolveAllowedService(values.service), {
    singleLine: true,
  });
  const cleanMessage = sanitizeWhatsAppField(values.message);

  const lines = [
    "Hello, I'd like to book an appointment at Mandriya Dental.",
    `Name: ${cleanName}`,
    `Phone: ${cleanPhone}`,
    formattedDate ? `Preferred Date: ${formattedDate}` : null,
    `Service: ${cleanService}`,
    cleanMessage ? `Message: ${cleanMessage}` : null,
  ].filter(Boolean);

  return lines.join('\n');
}
