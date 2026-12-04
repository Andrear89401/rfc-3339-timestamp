# rfc-3339-timestamp

Validates and normalizes RFC 3339 timestamp strings, rejecting malformed offsets and fractional seconds while preserving the original timezone offset.

## Usage

```js
import { validate, normalize } from './src/index.js';

validate('2023-01-15T12:30:45Z'); // true
validate('2023-01-15T12:30:45+05:30'); // true
validate('2023-01-15T12:30:45.123Z'); // false

normalize('2023-01-15T12:30:45+05:30'); // '2023-01-15T12:30:45+05:30'
```

## Why this exists

Many timestamp parsers silently accept malformed offsets (e.g. `+5:30` instead of `+05:30`) or fractional seconds, and then normalize everything to UTC, discarding the original offset. That is fine for sorting, but it loses information that is often meaningful. This library makes the opposite trade-off: it is strict about syntax and preserves the offset exactly as written. The cost is that two strings representing the same instant with different offsets are not considered equal, and you cannot use this library to compare instants without first converting to UTC yourself.

## The awkward edge

The offset is preserved as-is, so `normalize` is not a canonical form in the sense of a single UTC instant. If you need canonicalization, convert to UTC before or after calling `normalize`. Also, a lowercase `z` is accepted as UTC and normalized to uppercase `Z`, but any other lowercase offset marker is rejected.
