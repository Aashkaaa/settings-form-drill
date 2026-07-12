const assert = require('assert');
const {
  validateName,
  validateEmail,
  validatePasswordPair,
  validateSettingsForm,
} = require('./validate.js');

let passed = 0;
let failed = 0;

function test(description, fn) {
  try {
    fn();
    passed++;
    console.log('  ok - ' + description);
  } catch (err) {
    failed++;
    console.log('  FAIL - ' + description);
    console.log('    ' + err.message);
  }
}

console.log('validateName');
test('rejects empty string', () => {
  assert.strictEqual(validateName(''), 'Name is required.');
});
test('rejects whitespace-only string', () => {
  assert.strictEqual(validateName('   '), 'Name is required.');
});
test('accepts a normal name', () => {
  assert.strictEqual(validateName('Aashka'), null);
});
test('accepts unicode names', () => {
  assert.strictEqual(validateName('Nguyễn Văn A'), null);
});
test('rejects names over 80 chars', () => {
  assert.strictEqual(validateName('a'.repeat(81)), 'Name must be 80 characters or fewer.');
});

console.log('validateEmail');
test('rejects empty string', () => {
  assert.strictEqual(validateEmail(''), 'Email is required.');
});
test('rejects missing @', () => {
  assert.ok(validateEmail('not-an-email'));
});
test('rejects missing domain dot', () => {
  assert.ok(validateEmail('a@b'));
});
test('accepts a normal email', () => {
  assert.strictEqual(validateEmail('a@b.com'), null);
});
test('trims surrounding whitespace before checking', () => {
  assert.strictEqual(validateEmail('  a@b.com  '), null);
});

console.log('validatePasswordPair');
test('both blank is valid (no password change)', () => {
  const r = validatePasswordPair('', '');
  assert.strictEqual(r.passwordError, null);
  assert.strictEqual(r.confirmError, null);
});
test('password filled, confirm blank -> mismatch error, not "required"', () => {
  const r = validatePasswordPair('abc12345', '');
  assert.strictEqual(r.passwordError, null);
  assert.strictEqual(r.confirmError, 'Passwords do not match.');
});
test('confirm filled, password blank -> asks for a new password', () => {
  const r = validatePasswordPair('', 'abc12345');
  assert.ok(r.passwordError);
});
test('rejects passwords under 8 characters', () => {
  const r = validatePasswordPair('ab1', 'ab1');
  assert.ok(r.passwordError);
});
test('rejects passwords with no digit', () => {
  const r = validatePasswordPair('abcdefgh', 'abcdefgh');
  assert.ok(r.passwordError);
});
test('rejects passwords with no letter', () => {
  const r = validatePasswordPair('12345678', '12345678');
  assert.ok(r.passwordError);
});
test('accepts a valid matching password pair', () => {
  const r = validatePasswordPair('abc12345', 'abc12345');
  assert.strictEqual(r.passwordError, null);
  assert.strictEqual(r.confirmError, null);
});
test('rejects mismatched passwords', () => {
  const r = validatePasswordPair('abc12345', 'abc99999');
  assert.strictEqual(r.confirmError, 'Passwords do not match.');
});

console.log('validateSettingsForm (integration)');
test('valid form has no errors', () => {
  const errors = validateSettingsForm({
    name: 'Aashka', email: 'a@b.com', password: '', confirmPassword: '',
  });
  assert.deepStrictEqual(errors, {});
});
test('collects multiple field errors at once', () => {
  const errors = validateSettingsForm({
    name: '', email: 'bad', password: '123', confirmPassword: '456',
  });
  assert.ok(errors.name);
  assert.ok(errors.email);
  assert.ok(errors.password);
});

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed > 0 ? 1 : 0);
