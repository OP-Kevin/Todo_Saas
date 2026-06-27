const YOPMAIL_PATTERN = /yopmail/i;

const DISPOSABLE_DOMAIN_PATTERNS = [
  YOPMAIL_PATTERN,
  /guerrillamail/i,
  /mailinator/i,
  /tempmail/i,
];

export function getEmailDomain(email: string) {
  return email.trim().toLowerCase().split("@")[1] || "";
}

export function isYopmailEmail(email: string) {
  return YOPMAIL_PATTERN.test(getEmailDomain(email));
}

export function isDisposableEmail(email: string) {
  const domain = getEmailDomain(email);
  if (!domain) return false;

  return DISPOSABLE_DOMAIN_PATTERNS.some((pattern) => pattern.test(domain));
}
