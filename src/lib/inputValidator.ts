import {
  InputInstruction,
  InputValidationResult,
  EnumAllowedValue,
} from '../types';

/**
 * Deterministic Input Validator for AI-BaaS FlowItems
 * Principle: IA interprets, REGLAS determinísticas validan, RUNTIME ejecuta.
 */

function getDaysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

function parseDateComponents(
  text: string,
  format?: string
): { day: number; month: number; year: number } | null {
  const clean = text.trim();
  
  // Try ISO format YYYY-MM-DD first
  const isoMatch = clean.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})$/);
  if (isoMatch && (format === 'YYYY-MM-DD' || !format || format === 'DD/MM/YYYY')) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10);
    const day = parseInt(isoMatch[3], 10);
    if (format === 'YYYY-MM-DD' || (!format && year > 1000)) {
      return { day, month, year };
    }
  }

  // Try standard DD/MM/YYYY format
  const match = clean.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
  if (match) {
    const day = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const year = parseInt(match[3], 10);
    return { day, month, year };
  }

  return null;
}

export function validateInput(
  instruction: InputInstruction,
  rawInput: string,
  currentAttemptCount: number = 1
): InputValidationResult {
  const maxAttempts = instruction.retryPolicy?.maxAttempts || 3;
  const isExhausted = currentAttemptCount >= maxAttempts;

  // 1. Check Blank / Required
  const trimmedRaw = (rawInput || '').trim();
  if (!trimmedRaw) {
    if (instruction.required) {
      return {
        valid: false,
        rawValue: rawInput,
        errorCode: 'REQUIRED_VALUE_MISSING',
        errorMessage:
          instruction.errorMessages?.requiredValueMissing ||
          'El campo es obligatorio. Por favor ingrese un valor.',
        attemptNumber: currentAttemptCount,
        exhausted: isExhausted,
      };
    } else {
      return {
        valid: true,
        rawValue: rawInput,
        normalizedValue: null,
        attemptNumber: currentAttemptCount,
      };
    }
  }

  // 2. Pre-processing & Normalization rules applied to raw text
  let text = rawInput;
  const rules = instruction.normalizationRules || [];
  if (rules.includes('TRIM') || !rules.length) {
    text = text.trim();
  }
  if (rules.includes('REMOVE_SPACES')) {
    text = text.replace(/\s+/g, '');
  }
  if (rules.includes('LOWERCASE')) {
    text = text.toLowerCase();
  }
  if (rules.includes('UPPERCASE')) {
    text = text.toUpperCase();
  }
  if (rules.includes('REMOVE_NON_DIGITS')) {
    text = text.replace(/\D+/g, '');
  }

  // Helper for error returns
  const makeError = (
    errorCode: InputValidationResult['errorCode'],
    defaultMessage: string
  ): InputValidationResult => {
    let customMsg: string | undefined;
    switch (errorCode) {
      case 'REQUIRED_VALUE_MISSING':
        customMsg = instruction.errorMessages?.requiredValueMissing;
        break;
      case 'INVALID_FORMAT':
        customMsg = instruction.errorMessages?.invalidFormat;
        break;
      case 'INVALID_TYPE':
        customMsg = instruction.errorMessages?.invalidType;
        break;
      case 'OUT_OF_RANGE':
        customMsg = instruction.errorMessages?.outOfRange;
        break;
      case 'INVALID_DATE':
        customMsg = instruction.errorMessages?.invalidDate;
        break;
      case 'VALUE_NOT_ALLOWED':
        customMsg = instruction.errorMessages?.valueNotAllowed;
        break;
      case 'PATTERN_MISMATCH':
        customMsg = instruction.errorMessages?.patternMismatch;
        break;
      case 'AMBIGUOUS_INPUT':
        customMsg = instruction.errorMessages?.ambiguousInput;
        break;
    }

    return {
      valid: false,
      rawValue: rawInput,
      errorCode,
      errorMessage: customMsg || defaultMessage,
      attemptNumber: currentAttemptCount,
      exhausted: isExhausted,
    };
  };

  // 3. Type-Specific Validation
  switch (instruction.inputType) {
    case 'TEXT': {
      const minLength = instruction.validation?.minLength;
      const maxLength = instruction.validation?.maxLength;
      if (minLength !== undefined && text.length < minLength) {
        return makeError(
          'OUT_OF_RANGE',
          `El texto debe contener al menos ${minLength} caracteres.`
        );
      }
      if (maxLength !== undefined && text.length > maxLength) {
        return makeError(
          'OUT_OF_RANGE',
          `El texto no puede exceder los ${maxLength} caracteres.`
        );
      }
      if (instruction.validation?.pattern) {
        try {
          const reg = new RegExp(instruction.validation.pattern);
          if (!reg.test(text)) {
            return makeError(
              'PATTERN_MISMATCH',
              'El texto no coincide con el formato requerido.'
            );
          }
        } catch (e) {
          console.error('Invalid regex pattern in instruction:', e);
        }
      }
      return {
        valid: true,
        rawValue: rawInput,
        normalizedValue: text,
        attemptNumber: currentAttemptCount,
      };
    }

    case 'INTEGER': {
      if (!/^-?\d+$/.test(text)) {
        return makeError('INVALID_TYPE', 'Ingrese un número entero válido.');
      }
      const val = parseInt(text, 10);
      const min = instruction.validation?.min;
      const max = instruction.validation?.max;
      if (min !== undefined && val < min) {
        return makeError('OUT_OF_RANGE', `El valor no puede ser menor a ${min}.`);
      }
      if (max !== undefined && val > max) {
        return makeError('OUT_OF_RANGE', `El valor no puede ser mayor a ${max}.`);
      }
      return {
        valid: true,
        rawValue: rawInput,
        normalizedValue: val,
        attemptNumber: currentAttemptCount,
      };
    }

    case 'DECIMAL': {
      let normalizedDecStr = text;
      if (
        instruction.parsingMode === 'NORMALIZE' ||
        rules.includes('DECIMAL_SEPARATOR')
      ) {
        if (text.includes(',') && !text.includes('.')) {
          normalizedDecStr = text.replace(',', '.');
        }
      }
      if (!/^-?\d+(\.\d+)?$/.test(normalizedDecStr)) {
        return makeError('INVALID_TYPE', 'Ingrese un número decimal válido (ej: 12.5).');
      }
      const val = parseFloat(normalizedDecStr);
      if (isNaN(val)) {
        return makeError('INVALID_TYPE', 'Ingrese un valor numérico válido.');
      }
      const min = instruction.validation?.min;
      const max = instruction.validation?.max;
      if (min !== undefined && val < min) {
        return makeError('OUT_OF_RANGE', `El valor no puede ser menor a ${min}.`);
      }
      if (max !== undefined && val > max) {
        return makeError('OUT_OF_RANGE', `El valor no puede ser mayor a ${max}.`);
      }
      return {
        valid: true,
        rawValue: rawInput,
        normalizedValue: val,
        attemptNumber: currentAttemptCount,
      };
    }

    case 'DATE': {
      const format = instruction.format || 'DD/MM/YYYY';

      // Strict format validation check
      if (instruction.parsingMode === 'STRICT') {
        if (format === 'DD/MM/YYYY' && !/^\d{2}\/\d{2}\/\d{4}$/.test(text)) {
          return makeError(
            'INVALID_FORMAT',
            `El formato debe ser estrictamente DD/MM/AAAA (ej: 12/08/2026).`
          );
        }
        if (format === 'YYYY-MM-DD' && !/^\d{4}-\d{2}-\d{2}$/.test(text)) {
          return makeError(
            'INVALID_FORMAT',
            `El formato debe ser estrictamente AAAA-MM-DD (ej: 2026-08-12).`
          );
        }
      }

      // Semantic Date Component Extraction & Real Date Validation
      const components = parseDateComponents(text, format);
      if (!components) {
        return makeError(
          'INVALID_FORMAT',
          `Ingrese una fecha en formato válido (${format}).`
        );
      }

      const { day, month, year } = components;

      if (month < 1 || month > 12) {
        return makeError('INVALID_DATE', 'El mes ingresado debe estar entre 1 y 12.');
      }

      const maxDays = getDaysInMonth(month, year);
      if (day < 1 || day > maxDays) {
        return makeError(
          'INVALID_DATE',
          `La fecha ${day}/${month}/${year} no es válida en el calendario.`
        );
      }

      // Date Range Validation (e.g. not future, not past)
      const inputDate = new Date(year, month - 1, day);
      const today = new Date();
      today.setHours(23, 59, 59, 999);

      if (
        (instruction.validation?.notFuture ||
          instruction.validation?.maxDate === 'TODAY') &&
        inputDate > today
      ) {
        return makeError('OUT_OF_RANGE', 'La fecha no puede ser futura.');
      }

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      if (
        (instruction.validation?.notPast ||
          instruction.validation?.minDate === 'TODAY') &&
        inputDate < todayStart
      ) {
        return makeError('OUT_OF_RANGE', 'La fecha no puede ser pasada.');
      }

      // Canonical Normalization
      const normalizedIso = `${year}-${String(month).padStart(2, '0')}-${String(
        day
      ).padStart(2, '0')}`;

      return {
        valid: true,
        rawValue: rawInput,
        normalizedValue: normalizedIso,
        attemptNumber: currentAttemptCount,
      };
    }

    case 'DATETIME': {
      // Parse ISO or DD/MM/YYYY HH:mm
      const match = text.match(
        /^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})\s+(\d{1,2}):(\d{2})$/
      );
      if (!match) {
        return makeError(
          'INVALID_FORMAT',
          'Ingrese fecha y hora en formato DD/MM/AAAA HH:mm (ej: 12/08/2026 14:30).'
        );
      }
      const day = parseInt(match[1], 10);
      const month = parseInt(match[2], 10);
      const year = parseInt(match[3], 10);
      const hour = parseInt(match[4], 10);
      const minute = parseInt(match[5], 10);

      if (month < 1 || month > 12 || day < 1 || day > getDaysInMonth(month, year)) {
        return makeError('INVALID_DATE', 'La fecha especificada no existe.');
      }
      if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
        return makeError('INVALID_TYPE', 'La hora debe estar entre 00:00 y 23:59.');
      }

      const isoDt = `${year}-${String(month).padStart(2, '0')}-${String(
        day
      ).padStart(2, '0')}T${String(hour).padStart(2, '0')}:${String(minute).padStart(
        2,
        '0'
      )}:00`;

      return {
        valid: true,
        rawValue: rawInput,
        normalizedValue: isoDt,
        attemptNumber: currentAttemptCount,
      };
    }

    case 'EMAIL': {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(text)) {
        return makeError('INVALID_FORMAT', 'Ingrese un correo electrónico válido.');
      }
      return {
        valid: true,
        rawValue: rawInput,
        normalizedValue: text.toLowerCase(),
        attemptNumber: currentAttemptCount,
      };
    }

    case 'PHONE': {
      const cleanPhone = text.replace(/[\s\-\(\)\+]/g, '');
      if (cleanPhone.length < 7 || cleanPhone.length > 15 || !/^\d+$/.test(cleanPhone)) {
        return makeError(
          'INVALID_FORMAT',
          'Ingrese un número telefónico válido (mínimo 7 dígitos).'
        );
      }
      return {
        valid: true,
        rawValue: rawInput,
        normalizedValue: `+${cleanPhone}`,
        attemptNumber: currentAttemptCount,
      };
    }

    case 'BOOLEAN': {
      const lower = text.toLowerCase();
      const trueValues = ['si', 'sí', 'yes', 'true', '1', 's'];
      const falseValues = ['no', 'false', '0', 'n'];

      if (trueValues.includes(lower)) {
        return {
          valid: true,
          rawValue: rawInput,
          normalizedValue: true,
          attemptNumber: currentAttemptCount,
        };
      }
      if (falseValues.includes(lower)) {
        return {
          valid: true,
          rawValue: rawInput,
          normalizedValue: false,
          attemptNumber: currentAttemptCount,
        };
      }
      return makeError('INVALID_TYPE', 'Por favor responda Sí o No.');
    }

    case 'ENUM': {
      const allowed = instruction.validation?.allowedValues || [];
      if (!allowed.length) {
        return {
          valid: true,
          rawValue: rawInput,
          normalizedValue: text,
          attemptNumber: currentAttemptCount,
        };
      }

      const lowerInput = text.toLowerCase();
      let matchedCanonical: string | null = null;

      for (const item of allowed) {
        if (typeof item === 'string') {
          if (item.toLowerCase() === lowerInput || (instruction.parsingMode === 'NORMALIZE' && item.toLowerCase().includes(lowerInput))) {
            matchedCanonical = item;
            break;
          }
        } else if (typeof item === 'object' && item.canonicalValue) {
          const canonical = item.canonicalValue.toLowerCase();
          const label = (item.displayLabel || '').toLowerCase();
          const aliases = (item.aliases || []).map((a) => a.toLowerCase());

          if (
            canonical === lowerInput ||
            label === lowerInput ||
            aliases.includes(lowerInput)
          ) {
            matchedCanonical = item.canonicalValue;
            break;
          }
        }
      }

      if (!matchedCanonical) {
        const labelsList = allowed
          .map((item) => (typeof item === 'string' ? item : item.displayLabel || item.canonicalValue))
          .join(', ');
        return makeError(
          'VALUE_NOT_ALLOWED',
          `El valor ingresado no está en las opciones permitidas (${labelsList}).`
        );
      }

      return {
        valid: true,
        rawValue: rawInput,
        normalizedValue: matchedCanonical,
        attemptNumber: currentAttemptCount,
      };
    }

    case 'IDENTIFIER':
    case 'CUSTOM_PATTERN': {
      const pattern = instruction.validation?.pattern || instruction.mask;
      if (pattern) {
        try {
          const reg = new RegExp(pattern);
          if (!reg.test(text)) {
            return makeError(
              'PATTERN_MISMATCH',
              'El identificador no coincide con el formato esperado.'
            );
          }
        } catch (e) {
          console.error('Invalid regex pattern:', e);
        }
      }
      return {
        valid: true,
        rawValue: rawInput,
        normalizedValue: text,
        attemptNumber: currentAttemptCount,
      };
    }

    default:
      return {
        valid: true,
        rawValue: rawInput,
        normalizedValue: text,
        attemptNumber: currentAttemptCount,
      };
  }
}
