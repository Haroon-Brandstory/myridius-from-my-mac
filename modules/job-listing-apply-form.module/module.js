(function () {
  'use strict';

  var MAX_FILE_SIZE = 5 * 1024 * 1024;

  function parseFieldMap(root) {
    try {
      return JSON.parse(root.getAttribute('data-field-map') || '{}');
    } catch (e) {
      return {};
    }
  }

  function formatFileSize(bytes) {
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  }

  function initOverview(root) {
    var toggle = root.querySelector('[data-job-apply-overview-toggle]');
    var panel = root.querySelector('[data-job-apply-overview-panel]');
    if (!toggle || !panel) return;

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      panel.hidden = expanded;
    });
  }

  function initFileUpload(root, form) {
    var dropzone = root.querySelector('[data-job-apply-dropzone]');
    var input = root.querySelector('[data-job-apply-file]');
    var empty = root.querySelector('[data-job-apply-file-empty]');
    var selected = root.querySelector('[data-job-apply-file-selected]');
    var nameEl = root.querySelector('[data-job-apply-file-name]');
    var sizeEl = root.querySelector('[data-job-apply-file-size]');
    var removeBtn = root.querySelector('[data-job-apply-file-remove]');
    if (!dropzone || !input || !form) return;

    function clearResumeError() {
      dropzone.classList.remove('is-invalid');
      clearFieldError(form, 'resume', null);
    }

    function clearFile() {
      input.value = '';
      dropzone.classList.remove('has-file');
      clearResumeError();
    }

    function setFile(file) {
      if (!file) return clearFile();
      if (file.size > MAX_FILE_SIZE) {
        input.value = '';
        dropzone.classList.remove('has-file');
        dropzone.classList.add('is-invalid');
        setFieldError(form, 'resume', null, 'File must be 5MB or smaller.');
        return;
      }
      dropzone.classList.add('has-file');
      clearResumeError();
      if (nameEl) nameEl.textContent = file.name;
      if (sizeEl) sizeEl.textContent = formatFileSize(file.size);
    }

    dropzone.addEventListener('click', function (e) {
      if (e.target.closest('[data-job-apply-file-remove]')) return;
      input.click();
    });

    dropzone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        input.click();
      }
    });

    dropzone.addEventListener('dragover', function (e) {
      e.preventDefault();
      dropzone.classList.add('is-active');
    });

    dropzone.addEventListener('dragleave', function () {
      dropzone.classList.remove('is-active');
    });

    dropzone.addEventListener('drop', function (e) {
      e.preventDefault();
      dropzone.classList.remove('is-active');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        input.files = e.dataTransfer.files;
        setFile(e.dataTransfer.files[0]);
      }
    });

    input.addEventListener('change', function () {
      setFile(input.files && input.files[0] ? input.files[0] : null);
    });

    if (removeBtn) {
      removeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        clearFile();
      });
    }
  }

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
  }

  function hasMapping(fieldMap, key) {
    return Boolean((fieldMap[key] || '').trim());
  }

  function getFieldErrorEl(form, key) {
    return form.querySelector('[data-job-apply-error-for="' + key + '"]');
  }

  function clearFieldError(form, key, field) {
    if (field) field.classList.remove('is-invalid');
    var errorEl = getFieldErrorEl(form, key);
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  }

  function setFieldError(form, key, field, message) {
    if (field) field.classList.add('is-invalid');
    var errorEl = getFieldErrorEl(form, key);
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }
  }

  function parseNumber(value) {
    if (value === '' || value === null || value === undefined) return NaN;
    return parseFloat(String(value).trim());
  }

  function markInvalid(form, key, field, message, state) {
    setFieldError(form, key, field, message);
    state.valid = false;
    if (!state.firstInvalid) {
      state.firstInvalid = field || form.querySelector('[data-job-apply-dropzone]');
    }
  }

  function validateDateOfBirth(value) {
    if (!String(value || '').trim()) {
      return { valid: false, message: 'Please enter your date of birth.' };
    }
    var date = new Date(value + 'T00:00:00');
    if (isNaN(date.getTime())) {
      return { valid: false, message: 'Please enter a valid date of birth.' };
    }
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date > today) {
      return { valid: false, message: 'Date of birth cannot be in the future.' };
    }
    return { valid: true };
  }

  function validatePositiveNumber(value, label, allowDecimal) {
    if (String(value || '').trim() === '') {
      return { valid: false, message: 'Please enter ' + label + '.' };
    }
    var num = parseNumber(value);
    if (isNaN(num)) {
      return { valid: false, message: 'Please enter a valid ' + label + '.' };
    }
    if (num < 0) {
      return { valid: false, message: label + ' cannot be negative.' };
    }
    if (!allowDecimal && !Number.isInteger(num)) {
      return { valid: false, message: label + ' must be a whole number.' };
    }
    return { valid: true, value: num };
  }

  function validateForm(form, fieldMap, root) {
    var state = { valid: true, firstInvalid: null };
    var fileInput = root.querySelector('[data-job-apply-file]');
    var dropzone = root.querySelector('[data-job-apply-dropzone]');

    form.querySelectorAll('[data-job-apply-field]').forEach(function (field) {
      clearFieldError(form, field.getAttribute('data-job-apply-field'), field);
    });
    if (dropzone) dropzone.classList.remove('is-invalid');
    clearFieldError(form, 'resume', null);

    if (!fileInput || !fileInput.files || !fileInput.files[0]) {
      if (dropzone) dropzone.classList.add('is-invalid');
      markInvalid(form, 'resume', null, 'Please upload your resume.', state);
    } else if (fileInput.files[0].size > MAX_FILE_SIZE) {
      if (dropzone) dropzone.classList.add('is-invalid');
      markInvalid(form, 'resume', null, 'File must be 5MB or smaller.', state);
    }

    form.querySelectorAll('[data-job-apply-field][data-job-apply-required="true"]').forEach(function (field) {
      var key = field.getAttribute('data-job-apply-field');
      var value = field.value || '';
      var trimmed = String(value).trim();
      var result;

      switch (key) {
        case 'firstname':
          if (!trimmed) markInvalid(form, key, field, 'Please enter your first name.', state);
          break;
        case 'lastname':
          if (!trimmed) markInvalid(form, key, field, 'Please enter your last name.', state);
          break;
        case 'email':
          if (!trimmed) {
            markInvalid(form, key, field, 'Please enter your email address.', state);
          } else if (!validateEmail(trimmed)) {
            markInvalid(form, key, field, 'Please enter a valid email address.', state);
          }
          break;
        case 'phone':
          if (!trimmed) markInvalid(form, key, field, 'Please enter your phone number.', state);
          break;
        case 'gender':
          if (!trimmed) markInvalid(form, key, field, 'Please select your gender.', state);
          break;
        case 'highest_qualification':
          if (!trimmed) markInvalid(form, key, field, 'Please select your highest qualification.', state);
          break;
        case 'date_of_birth':
          result = validateDateOfBirth(value);
          if (!result.valid) markInvalid(form, key, field, result.message, state);
          break;
        case 'total_experience':
          result = validatePositiveNumber(value, 'total experience', true);
          if (!result.valid) markInvalid(form, key, field, result.message, state);
          break;
        case 'notice_period':
          result = validatePositiveNumber(value, 'notice period', false);
          if (!result.valid) markInvalid(form, key, field, result.message, state);
          break;
        case 'current_ctc':
          result = validatePositiveNumber(value, 'current CTC', true);
          if (!result.valid) markInvalid(form, key, field, result.message, state);
          break;
        case 'expected_ctc':
          result = validatePositiveNumber(value, 'expected CTC', true);
          if (!result.valid) markInvalid(form, key, field, result.message, state);
          break;
        default:
          break;
      }
    });

    var currentCtcField = form.querySelector('[data-job-apply-field="current_ctc"]');
    var expectedCtcField = form.querySelector('[data-job-apply-field="expected_ctc"]');
    if (currentCtcField && expectedCtcField &&
        !currentCtcField.classList.contains('is-invalid') &&
        !expectedCtcField.classList.contains('is-invalid')) {
      var currentCtc = parseNumber(currentCtcField.value);
      var expectedCtc = parseNumber(expectedCtcField.value);
      if (!isNaN(currentCtc) && !isNaN(expectedCtc) && expectedCtc < currentCtc) {
        markInvalid(
          form,
          'expected_ctc',
          expectedCtcField,
          'Expected CTC must be greater than or equal to current CTC.',
          state
        );
      }
    }

    return state;
  }

  function buildPayload(root, fieldMap, form) {
    var fields = [];
    var jobTitle = root.getAttribute('data-job-title') || '';
    var jobId = root.getAttribute('data-job-id') || '';
    var jobSlug = root.getAttribute('data-job-slug') || '';

    form.querySelectorAll('[data-job-apply-field]').forEach(function (el) {
      var key = el.getAttribute('data-job-apply-field');
      var hsName = (fieldMap[key] || '').trim();
      if (!hsName) return;
      var value = el.value || '';

      if (el.type === 'text' || el.type === 'email' || el.type === 'tel' || el.type === 'url' || el.type === 'number' || el.type === 'date') {
        value = String(value).trim();
      }

      if (value !== '') {
        fields.push({ name: hsName, value: value });
      }
    });

    if (hasMapping(fieldMap, 'job_title') && jobTitle) fields.push({ name: fieldMap.job_title.trim(), value: jobTitle });
    if (hasMapping(fieldMap, 'job_id') && jobId) fields.push({ name: fieldMap.job_id.trim(), value: jobId });
    if (hasMapping(fieldMap, 'job_slug') && jobSlug) fields.push({ name: fieldMap.job_slug.trim(), value: jobSlug });

    return {
      fields: fields,
      context: {
        pageUri: window.location.href,
        pageName: document.title
      }
    };
  }

  function submitWithJson(portalId, formGuid, payload) {
    return fetch(
      'https://api.hsforms.com/submissions/v3/integration/submit/' + portalId + '/' + formGuid + '?region=na1',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }
    );
  }

  function submitWithFile(portalId, formGuid, payload, fileInput, resumeField) {
    var formData = new FormData();
    payload.fields.forEach(function (field) {
      formData.append(field.name, field.value);
    });
    if (fileInput && fileInput.files && fileInput.files[0] && resumeField) {
      formData.append(resumeField, fileInput.files[0]);
    }
    return fetch('https://forms.hsforms.com/uploads/form/v2/' + portalId + '/' + formGuid, {
      method: 'POST',
      body: formData
    });
  }

  function initForm(root) {
    var form = root.querySelector('[data-job-apply-form]');
    var success = root.querySelector('[data-job-apply-success]');
    var submitBtn = root.querySelector('[data-job-apply-submit]');
    var submitText = root.querySelector('[data-job-apply-submit-text]');
    var spinner = root.querySelector('[data-job-apply-spinner]');
    var errorEl = root.querySelector('[data-job-apply-error]');
    var fileInput = root.querySelector('[data-job-apply-file]');
    var portalId = root.getAttribute('data-portal-id');
    var formGuid = root.getAttribute('data-form-guid');
    var fieldMap = parseFieldMap(root);
    var loadingText = root.getAttribute('data-loading-text') || 'Processing...';
    var errorMessage = root.getAttribute('data-error-message') || 'Something went wrong.';

    if (!form || !submitBtn) return;

    form.querySelectorAll('[data-job-apply-field]').forEach(function (field) {
      var key = field.getAttribute('data-job-apply-field');
      field.addEventListener('input', function () {
        clearFieldError(form, key, field);
        if (errorEl) errorEl.hidden = true;
      });
      field.addEventListener('change', function () {
        clearFieldError(form, key, field);
        if (errorEl) errorEl.hidden = true;
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (errorEl) errorEl.hidden = true;

      if (!formGuid) {
        if (errorEl) {
          errorEl.textContent = 'Select a HubSpot form in the module settings.';
          errorEl.hidden = false;
        }
        return;
      }

      var validation = validateForm(form, fieldMap, root);
      if (!validation.valid) {
        if (errorEl) {
          errorEl.textContent = 'Please fix the errors below before submitting.';
          errorEl.hidden = false;
        }
        if (validation.firstInvalid) {
          validation.firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (typeof validation.firstInvalid.focus === 'function') {
            validation.firstInvalid.focus({ preventScroll: true });
          }
        }
        return;
      }

      submitBtn.disabled = true;
      if (submitText) submitText.textContent = loadingText;
      if (spinner) spinner.hidden = false;

      var payload = buildPayload(root, fieldMap, form);
      var hasFile = fileInput && fileInput.files && fileInput.files[0] && hasMapping(fieldMap, 'resume');
      var request = hasFile
        ? submitWithFile(portalId, formGuid, payload, fileInput, fieldMap.resume.trim())
        : submitWithJson(portalId, formGuid, payload);

      request
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json().catch(function () { return {}; });
        })
        .then(function () {
          form.hidden = true;
          if (success) {
            success.hidden = false;
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        })
        .catch(function () {
          if (errorEl) {
            errorEl.textContent = errorMessage;
            errorEl.hidden = false;
          }
        })
        .finally(function () {
          submitBtn.disabled = false;
          if (submitText) submitText.textContent = root.getAttribute('data-submit-text') || 'Submit';
          if (spinner) spinner.hidden = true;
        });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-job-listing-apply-form]').forEach(function (root) {
      var form = root.querySelector('[data-job-apply-form]');
      initOverview(root);
      initFileUpload(root, form);
      initForm(root);
    });
  });
})();
