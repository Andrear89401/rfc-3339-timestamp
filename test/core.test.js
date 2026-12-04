import test from 'node:test';
import assert from 'node:assert/strict';
import { validate, normalize } from '../src/index.js';

test('validate accepts a basic UTC timestamp', () => {
  assert.equal(validate('2023-01-15T12:30:45Z'), true);
});

test('validate accepts a timestamp with a positive offset', () => {
  assert.equal(validate('2023-01-15T12:30:45+05:30'), true);
});

test('validate accepts a timestamp with a negative offset', () => {
  assert.equal(validate('2023-01-15T12:30:45-08:00'), true);
});

test('validate rejects a malformed offset', () => {
  assert.equal(validate('2023-01-15T12:30:45+5:30'), false);
});

test('validate rejects fractional seconds', () => {
  assert.equal(validate('2023-01-15T12:30:45.123Z'), false);
});

test('validate rejects a space instead of T', () => {
  assert.equal(validate('2023-01-15 12:30:45Z'), false);
});

test('validate rejects an invalid date', () => {
  assert.equal(validate('2023-02-29T12:30:45Z'), false);
});

test('validate accepts a leap day on a leap year', () => {
  assert.equal(validate('2024-02-29T12:30:45Z'), true);
});

test('validate rejects an invalid time', () => {
  assert.equal(validate('2023-01-15T24:00:00Z'), false);
});

test('validate accepts a leap second', () => {
  assert.equal(validate('2023-01-15T23:59:60Z'), true);
});

test('normalize preserves a positive offset', () => {
  assert.equal(normalize('2023-01-15T12:30:45+05:30'), '2023-01-15T12:30:45+05:30');
});

test('normalize preserves a negative offset', () => {
  assert.equal(normalize('2023-01-15T12:30:45-08:00'), '2023-01-15T12:30:45-08:00');
});

test('normalize converts a lowercase z to uppercase Z', () => {
  assert.equal(normalize('2023-01-15T12:30:45z'), '2023-01-15T12:30:45Z');
});

test('normalize throws on invalid input', () => {
  assert.throws(() => normalize('not a timestamp'), {
    message: 'Invalid RFC 3339 timestamp',
  });
});
