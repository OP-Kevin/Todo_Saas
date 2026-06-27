const DISPOSABLE_DOMAIN_PATTERNS = [
  /(^|\.)yopmail\.(com|fr|net|eu)$/i,
  /(^|\.)yopmail\.[a-z]{2,}$/i,
  /(^|\.)guerrillamail\./i,
  /(^|\.)mailinator\./i,
  /(^|\.)tempmail\./i,
];

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

const getEmailDomain = (email) => normalizeEmail(email).split("@")[1] || "";

const isDisposableEmail = (email) => {
  const domain = getEmailDomain(email);
  if (!domain) return false;

  return DISPOSABLE_DOMAIN_PATTERNS.some((pattern) => pattern.test(domain));
};

const isYopmailEmail = (email) => /yopmail/i.test(getEmailDomain(email));

module.exports = {
  isDisposableEmail,
  isYopmailEmail,
  normalizeEmail,
};
