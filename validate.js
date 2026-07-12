// Pure validation functions — no DOM access, so they can be unit tested directly.

function validateName(name) {
  const trimmed = (name || '').trim();
  if (trimmed.length === 0) {
    return 'Name is required.';
  }
  if (trimmed.length > 80) {
    return 'Name must be 80 characters or fewer.';
  }
  return null;
}

function validateEmail(email) {
  const trimmed = (email || '').trim();
  if (trimmed.length === 0) {
    return 'Email is required.';
  }
  // Simple, intentionally permissive RFC-5322-ish check: local@domain.tld
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmed)) {
    return 'Enter a valid email address.';
  }
  return null;
}

function validatePasswordPair(password, confirmPassword) {
  // Password is optional (blank means "keep current password").
  // But if either field has content, both must be present and match the policy.
  if (password === '' && confirmPassword === '') {
    return { passwordError: null, confirmError: null };
  }

  let passwordError = null;
  let confirmError = null;

  if (password === '') {
    passwordError = 'Enter a new password, or clear the confirm field to keep your current password.';
  } else if (password.length < 8) {
    passwordError = 'Password must be at least 8 characters.';
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    passwordError = 'Password must include at least one letter and one number.';
  }

  if (!passwordError && password !== confirmPassword) {
    confirmError = 'Passwords do not match.';
  }

  return { passwordError, confirmError };
}

function validateSettingsForm(fields) {
  const errors = {};

  const nameError = validateName(fields.name);
  if (nameError) errors.name = nameError;

  const emailError = validateEmail(fields.email);
  if (emailError) errors.email = emailError;

  const { passwordError, confirmError } = validatePasswordPair(
    fields.password || '',
    fields.confirmPassword || ''
  );
  if (passwordError) errors.password = passwordError;
  if (confirmError) errors.confirmPassword = confirmError;

  return errors;
}

const SettingsValidation = { validateName, validateEmail, validatePasswordPair, validateSettingsForm };

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SettingsValidation;
}
if (typeof window !== 'undefined') {
  window.SettingsValidation = SettingsValidation;
}
