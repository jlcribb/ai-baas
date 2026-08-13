import { validateInput } from '../inputValidator';
import { InputInstruction } from '../../types';

function runTests() {
  console.log('--- RUNNING INPUT VALIDATOR UNIT TESTS ---');
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      failed++;
    }
  }

  // 1. DATE: 31/02/2026 (Semantic invalid date)
  const dateInstr: InputInstruction = {
    inputType: 'DATE',
    required: true,
    format: 'DD/MM/YYYY',
    parsingMode: 'NORMALIZE',
  };
  const res31Feb = validateInput(dateInstr, '31/02/2026');
  assert(!res31Feb.valid && res31Feb.errorCode === 'INVALID_DATE', 'DATE 31/02/2026 produces INVALID_DATE');

  // 2. DATE: Strict format check
  const dateStrictInstr: InputInstruction = {
    inputType: 'DATE',
    required: true,
    format: 'DD/MM/YYYY',
    parsingMode: 'STRICT',
  };
  const resStrictFormat = validateInput(dateStrictInstr, '12-08-2026');
  assert(!resStrictFormat.valid && resStrictFormat.errorCode === 'INVALID_FORMAT', 'DATE Strict format rejecting 12-08-2026');

  // 3. DATE: Normalization to ISO
  const dateNormInstr: InputInstruction = {
    inputType: 'DATE',
    required: true,
    format: 'DD/MM/YYYY',
    parsingMode: 'NORMALIZE',
  };
  const resNorm = validateInput(dateNormInstr, '12-8-2026');
  assert(resNorm.valid && resNorm.normalizedValue === '2026-08-12', 'DATE Normalization converts 12-8-2026 to 2026-08-12');

  // 4. INTEGER: Range check
  const intInstr: InputInstruction = {
    inputType: 'INTEGER',
    required: true,
    validation: { min: 1, max: 10 },
  };
  const resIntMin = validateInput(intInstr, '0');
  assert(!resIntMin.valid && resIntMin.errorCode === 'OUT_OF_RANGE', 'INTEGER 0 below min 1 fails');
  const resIntMax = validateInput(intInstr, '11');
  assert(!resIntMax.valid && resIntMax.errorCode === 'OUT_OF_RANGE', 'INTEGER 11 above max 10 fails');
  const resIntOk = validateInput(intInstr, '5');
  assert(resIntOk.valid && resIntOk.normalizedValue === 5, 'INTEGER 5 parses correctly');

  // 5. ENUM: Allowed values
  const enumInstr: InputInstruction = {
    inputType: 'ENUM',
    required: true,
    validation: {
      allowedValues: [
        { canonicalValue: 'CARIOTYPE', displayLabel: 'Cariotipo', aliases: ['cariotipo'] },
        { canonicalValue: 'FISH', displayLabel: 'FISH' },
        { canonicalValue: 'PCR', displayLabel: 'PCR' },
      ],
    },
    parsingMode: 'NORMALIZE',
  };
  const resEnumOk = validateInput(enumInstr, 'cariotipo');
  assert(resEnumOk.valid && resEnumOk.normalizedValue === 'CARIOTYPE', 'ENUM alias "cariotipo" maps to "CARIOTYPE"');
  const resEnumFail = validateInput(enumInstr, 'OTRO');
  assert(!resEnumFail.valid && resEnumFail.errorCode === 'VALUE_NOT_ALLOWED', 'ENUM invalid value fails');

  // 6. CUSTOM PATTERN
  const patternInstr: InputInstruction = {
    inputType: 'CUSTOM_PATTERN',
    required: true,
    mask: 'NN.NNN.NNN',
    validation: { pattern: '^[0-9]{7,8}$' },
    normalizationRules: ['REMOVE_NON_DIGITS'],
  };
  const resPatOk = validateInput(patternInstr, '12.345.678');
  assert(resPatOk.valid && resPatOk.normalizedValue === '12345678', 'CUSTOM_PATTERN normalizes digits and matches pattern');

  // 7. RETRY & EXHAUSTION
  const retryInstr: InputInstruction = {
    inputType: 'INTEGER',
    required: true,
    retryPolicy: { maxAttempts: 3, onExhausted: 'HUMAN_HANDOFF' },
  };
  const resRetry1 = validateInput(retryInstr, 'abc', 1);
  assert(!resRetry1.valid && !resRetry1.exhausted, 'Attempt 1 failed but not exhausted');
  const resRetry3 = validateInput(retryInstr, 'abc', 3);
  assert(!resRetry3.valid && resRetry3.exhausted, 'Attempt 3 failed and marked exhausted');

  console.log(`\nTEST SUMMARY: ${passed} PASSED, ${failed} FAILED.`);
  if (failed > 0) process.exit(1);
}

runTests();
