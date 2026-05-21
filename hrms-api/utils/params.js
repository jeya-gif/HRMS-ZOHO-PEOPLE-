/** GUID primary keys — never use parseInt */
export function paramId(value) {
  if (value == null || value === '') return value;
  return String(value);
}

/** Integer keys (departments, leave types, etc.) */
export function paramInt(value) {
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? value : n;
}
