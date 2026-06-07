export function encryptSecret(value: string) {
  return `encrypted:${value}`;
}

export function decryptSecret(value: string) {
  return value.replace(/^encrypted:/, '');
}
