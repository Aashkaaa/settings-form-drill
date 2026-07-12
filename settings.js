(function () {
  // In the browser, validate.js is loaded first and exposes these via `window`
  // (it also supports CommonJS export for the Node test suite — see validate.js).
  const { validateSettingsForm } = window.SettingsValidation || require('./validate.js');

  const form = document.getElementById('settingsForm');
  const saveButton = document.getElementById('saveButton');
  const statusEl = document.getElementById('form-status');

  const fieldIds = ['name', 'email', 'password', 'confirmPassword'];

  function showFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const errorEl = document.getElementById(fieldId + '-error');
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
      errorEl.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  }

  function clearAllErrors() {
    fieldIds.forEach((id) => showFieldError(id, null));
  }

  function setStatus(message, kind) {
    statusEl.textContent = message;
    statusEl.hidden = !message;
    statusEl.className = 'status' + (kind ? ' ' + kind : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearAllErrors();
    setStatus('', null);

    const fields = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      password: document.getElementById('password').value,
      confirmPassword: document.getElementById('confirmPassword').value,
    };

    const errors = validateSettingsForm(fields);
    const errorFieldIds = Object.keys(errors);

    if (errorFieldIds.length > 0) {
      errorFieldIds.forEach((id) => showFieldError(id, errors[id]));
      // Move focus to the first invalid field so keyboard/screen-reader users
      // land exactly where they need to fix something.
      document.getElementById(errorFieldIds[0]).focus();
      setStatus('Please fix the errors below.', 'error');
      return;
    }

    // Prevent double submission while the (simulated) save is in flight.
    saveButton.disabled = true;
    saveButton.textContent = 'Saving…';

    setTimeout(function () {
      saveButton.disabled = false;
      saveButton.textContent = 'Save changes';
      setStatus('Settings saved.', 'success');
      document.getElementById('password').value = '';
      document.getElementById('confirmPassword').value = '';
    }, 400);
  });
})();
