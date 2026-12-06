/* ==========================================================================
   Adminize — app.js
   Small helpers driven by data-attributes (no extra libraries):

   data-theme-toggle              button: switch light / dark (remembered)
   data-sidebar-collapse          button: icon-only sidebar (remembered)
   data-toggle-password="#id"     button: show / hide a password input
   data-confirm="message"         button: ask before deleting, then removes
                                  the closest [data-item] or <tr> (demo)
   data-check-all                 checkbox in <thead>: (un)check visible rows
   form.needs-validation          Bootstrap validation styles on submit
   form[data-demo-submit="msg"]   prevent real submit, show a success toast
   data-toast="msg"               button: show a toast (placeholder actions)
   data-copy="text"               button: copy text (empty = page URL)
   data-print                     button: print the page
   data-demo-file                 <input type="file">: toast with the file name
   data-mark-read                 button: clear unread notifications
   data-otp                       wrapper of one-digit inputs: auto-advance,
                                  backspace, arrow keys, paste / SMS autofill
   data-resend="30"               button: countdown before a code can be resent
   data-copy-from="#id"           button: copy the value of another field
   data-card-number               input: digits grouped in fours
   data-match="#password"         input: must equal the other field (confirm)
   data-dropzone (label for=id)   drag & drop files onto a file input
   data-filter-items="#list .item" input: live filter of a list (FAQ search)
   data-billing                   pricing: monthly/yearly radios swap
                                  data-price-monthly / data-price-yearly
   Modal reuse (Add / Edit with one modal), on the button that opens it:
     data-modal-title="Edit Customer"  data-modal-submit="Save Changes"
     data-modal-toast="Customer updated"
     data-modal-fill='{"#field-id": "value", ...}'
   page.html#modalId              opens that modal on page load
   showToast("msg", "success")    call from your own code
   copyText("text", "Copied")     call from your own code
   ========================================================================== */
(() => {
  const root = document.documentElement;
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch (e) {} };
  const on = (selector, fn) => document.addEventListener('click', (e) => {
    const el = e.target.closest(selector);
    if (el) fn(el, e);
  });

  // Theme
  const syncThemeIcon = () => {
    const dark = root.getAttribute('data-bs-theme') === 'dark';
    document.querySelectorAll('[data-theme-toggle] i').forEach((i) => {
      i.className = dark ? 'bi bi-sun' : 'bi bi-moon-stars';
    });
  };
  on('[data-theme-toggle]', () => {
    const next = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-bs-theme', next);
    save('theme', next);
    syncThemeIcon();
    document.dispatchEvent(new CustomEvent('themechange', { detail: next }));
  });

  // Sidebar collapse
  on('[data-sidebar-collapse]', () => {
    save('sidebar', root.classList.toggle('sidebar-collapsed') ? 'collapsed' : 'expanded');
  });

  // Password show / hide
  on('[data-toggle-password]', (btn) => {
    const input = document.querySelector(btn.dataset.togglePassword);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.querySelector('i').className = show ? 'bi bi-eye-slash' : 'bi bi-eye';
    btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });

  // Delete confirmation (one shared modal)
  let pending = null;
  let modal = null;
  on('[data-confirm]', (btn) => {
    pending = btn;
    if (!modal) {
      document.body.insertAdjacentHTML('beforeend', `
<div class="modal fade" id="confirmModal" tabindex="-1" aria-labelledby="confirmTitle" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered modal-sm">
    <div class="modal-content">
      <div class="modal-body text-center p-4">
        <span class="icon-box bg-danger-subtle text-danger mx-auto mb-3"><i class="bi bi-trash"></i></span>
        <h5 class="mb-2" id="confirmTitle">Are you sure?</h5>
        <p class="text-muted mb-4" data-confirm-text></p>
        <div class="d-flex gap-2 justify-content-center">
          <button type="button" class="btn btn-light" data-bs-dismiss="modal">Cancel</button>
          <button type="button" class="btn btn-danger" data-confirm-ok>Delete</button>
        </div>
      </div>
    </div>
  </div>
</div>`);
      modal = new bootstrap.Modal('#confirmModal');
    }
    document.querySelector('[data-confirm-text]').textContent =
      btn.dataset.confirm || 'This action cannot be undone.';
    modal.show();
  });
  on('[data-confirm-ok]', () => {
    // Demo only: removes the item from the page. Replace with your API call.
    pending?.closest('[data-item], tr')?.remove();
    modal.hide();
    showToast('Deleted successfully');
  });

  // Select-all checkbox
  document.addEventListener('change', (e) => {
    if (!e.target.matches('[data-check-all]')) return;
    // Only rows currently shown (search / pagination hide the rest)
    e.target.closest('table').querySelectorAll('tbody tr:not([hidden]) .form-check-input')
      .forEach((c) => { c.checked = e.target.checked; });
  });

  // Forms: validation + demo submit
  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (form.matches('.needs-validation') && !form.checkValidity()) {
      e.preventDefault();
      form.classList.add('was-validated');
      return;
    }
    if (form.hasAttribute('data-demo-submit')) {
      e.preventDefault();
      showToast(form.dataset.demoSubmit || 'Saved successfully');
      bootstrap.Modal.getInstance(form.closest('.modal'))?.hide();
    }
  });

  // Small placeholder actions
  on('[data-toast]', (el) => showToast(el.dataset.toast));
  on('[data-print]', () => window.print());
  on('[data-copy]', (el) => copyText(el.dataset.copy || location.href, el.dataset.copyMessage || 'Copied'));
  on('[data-copy-from]', (el) => {
    const field = document.querySelector(el.dataset.copyFrom);
    if (field) copyText(field.value, el.dataset.copyMessage || 'Copied');
  });

  // Small form helpers
  document.addEventListener('input', (e) => {
    const el = e.target;
    // data-card-number: digits only, grouped in fours (4242 4242 4242 4242)
    if (el.matches('[data-card-number]')) {
      el.value = el.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
    }
    // data-match="#password": confirm field must equal the other field
    const confirm = el.matches('[data-match]') ? el : document.querySelector(`[data-match="#${el.id}"]`);
    if (el.id || el.matches('[data-match]')) {
      const other = confirm && document.querySelector(confirm.dataset.match);
      if (confirm && other) confirm.setCustomValidity(confirm.value === other.value ? '' : 'Passwords must match');
    }
  });

  // Live filter for a list: <input data-filter-items="#list .item">, optional
  // <p data-filter-empty="#list .item" hidden> shown when nothing matches
  document.addEventListener('input', (e) => {
    const selector = e.target.dataset?.filterItems;
    if (!selector) return;
    const words = e.target.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    document.querySelectorAll(selector).forEach((item) => {
      const text = item.textContent.toLowerCase();
      item.hidden = !words.every((w) => text.includes(w));
      if (!item.hidden) shown += 1;
    });
    document.querySelectorAll(`[data-filter-empty="${selector}"]`).forEach((el) => { el.hidden = shown > 0; });
  });

  // Pricing: radios (value="monthly" | "yearly") inside [data-billing] switch the prices
  document.addEventListener('change', (e) => {
    const box = e.target.closest('[data-billing]');
    if (!box || e.target.type !== 'radio') return;
    const yearly = e.target.value === 'yearly';
    box.querySelectorAll('[data-price-monthly]').forEach((el) => {
      el.textContent = yearly ? el.dataset.priceYearly : el.dataset.priceMonthly;
    });
    box.querySelectorAll('[data-period]').forEach((el) => { el.textContent = yearly ? '/year' : '/month'; });
    box.querySelectorAll('[data-billing-note]').forEach((el) => {
      el.textContent = yearly ? el.dataset.yearly : el.dataset.monthly;
    });
  });

  // File drop zone: <label class="dropzone" data-dropzone for="fileId"> + <input type="file" id="fileId">
  ['dragenter', 'dragover'].forEach((type) => document.addEventListener(type, (e) => {
    const zone = e.target.closest?.('[data-dropzone]');
    if (!zone) return;
    e.preventDefault();
    zone.classList.add('is-dragover');
  }));
  ['dragleave', 'drop'].forEach((type) => document.addEventListener(type, (e) => {
    const zone = e.target.closest?.('[data-dropzone]');
    if (!zone) return;
    e.preventDefault();
    if (type === 'dragleave' && zone.contains(e.relatedTarget)) return;
    zone.classList.remove('is-dragover');
    const input = document.getElementById(zone.htmlFor);
    if (type === 'drop' && input && e.dataTransfer.files.length) {
      input.files = e.dataTransfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }));
  document.addEventListener('change', (e) => {
    if (!e.target.matches('input[type="file"]') || !e.target.id) return;
    const list = document.querySelector(`[data-dropzone][for="${e.target.id}"] [data-dropzone-files]`);
    if (list) {
      const names = [...e.target.files].map((f) => f.name);
      list.textContent = names.length ? `${names.length} selected: ${names.join(', ')}` : '';
    }
  });
  on('[data-mark-read]', (btn, e) => {
    e.preventDefault();
    document.querySelectorAll('.notify-dot').forEach((dot) => dot.remove());
    document.querySelectorAll('.notify-item').forEach((item) => item.classList.add('is-read'));
    btn.remove();
    showToast("You're all caught up");
  });
  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-demo-file]') && e.target.files[0]) {
      showToast(`${e.target.files[0].name} selected. Connect your import API to process it.`);
      e.target.value = '';
    }
  });

  // One modal for Add and Edit: the opening button can set title, button text,
  // toast and field values. Without them the modal opens in its default (Add) state.
  document.addEventListener('show.bs.modal', (e) => {
    const modal = e.target;
    const trigger = e.relatedTarget;
    const form = modal.querySelector('form');
    const title = modal.querySelector('.modal-title');
    const submit = form?.querySelector('[type="submit"]');
    if (!form || !trigger) return;

    title.dataset.default ??= title.textContent;
    submit.dataset.default ??= submit.innerHTML;
    form.dataset.toastDefault ??= form.dataset.demoSubmit || '';

    form.reset();
    form.classList.remove('was-validated');
    title.textContent = trigger.dataset.modalTitle || title.dataset.default;
    if (trigger.dataset.modalSubmit) submit.textContent = trigger.dataset.modalSubmit;
    else submit.innerHTML = submit.dataset.default;
    form.dataset.demoSubmit = trigger.dataset.modalToast || form.dataset.toastDefault;

    try {
      Object.entries(JSON.parse(trigger.dataset.modalFill || '{}')).forEach(([selector, value]) => {
        const field = modal.querySelector(selector);
        if (field) field.value = value;
      });
    } catch (err) {
      console.warn('data-modal-fill is not valid JSON', trigger);
    }
  });

  // OTP code inputs (one digit per box)
  const otpInputs = (el) => [...el.closest('[data-otp]').querySelectorAll('input')];
  document.addEventListener('focusin', (e) => {
    if (e.target.closest('[data-otp] input')) e.target.select();   // typing replaces the digit
  });
  document.addEventListener('input', (e) => {
    if (!e.target.closest('[data-otp] input')) return;
    const inputs = otpInputs(e.target);
    const i = inputs.indexOf(e.target);
    const digits = e.target.value.replace(/\D/g, '');
    // A full code pasted or autofilled into one box spreads across the boxes
    digits.split('').slice(0, inputs.length - i).forEach((d, k) => { inputs[i + k].value = d; });
    if (!digits) e.target.value = '';
    const next = inputs[Math.min(i + digits.length, inputs.length - 1)];
    if (digits) next.focus();
  });
  document.addEventListener('keydown', (e) => {
    if (!e.target.closest('[data-otp] input')) return;
    const inputs = otpInputs(e.target);
    const i = inputs.indexOf(e.target);
    if (e.key === 'Backspace' && !e.target.value && i > 0) {
      e.preventDefault();
      inputs[i - 1].value = '';
      inputs[i - 1].focus();
    }
    if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); inputs[i - 1].focus(); }
    if (e.key === 'ArrowRight' && i < inputs.length - 1) { e.preventDefault(); inputs[i + 1].focus(); }
  });

  // Resend countdown
  const countdown = (btn) => {
    btn.dataset.label ??= btn.textContent;
    let left = Number(btn.dataset.resend) || 30;
    btn.disabled = true;
    btn.textContent = `Resend in ${left}s`;
    clearInterval(btn.timer);
    btn.timer = setInterval(() => {
      left -= 1;
      if (left > 0) {
        btn.textContent = `Resend in ${left}s`;
      } else {
        clearInterval(btn.timer);
        btn.disabled = false;
        btn.textContent = btn.dataset.label;
      }
    }, 1000);
  };
  on('[data-resend]', (btn) => {
    // Demo only: replace with your "send code" API call
    document.querySelectorAll('[data-otp] input').forEach((input) => { input.value = ''; });
    document.querySelector('[data-otp] input')?.focus();
    showToast('A new code has been sent');
    countdown(btn);
  });

  // Clipboard
  window.copyText = async (text, message = 'Copied') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) { // file:// or older browsers
      const area = Object.assign(document.createElement('textarea'), { value: text });
      document.body.append(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    showToast(message);
  };

  // Toasts
  window.showToast = (message, type = 'success') => {
    let box = document.getElementById('toastBox');
    if (!box) {
      document.body.insertAdjacentHTML('beforeend',
        '<div id="toastBox" class="toast-container position-fixed bottom-0 end-0 p-3"></div>');
      box = document.getElementById('toastBox');
    }
    box.insertAdjacentHTML('beforeend', `
<div class="toast align-items-center text-bg-${type} border-0" role="status" aria-live="polite" aria-atomic="true">
  <div class="d-flex">
    <div class="toast-body"></div>
    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
  </div>
</div>`);
    const el = box.lastElementChild;
    el.querySelector('.toast-body').textContent = message;
    el.addEventListener('hidden.bs.toast', () => el.remove());
    new bootstrap.Toast(el).show();
  };

  // Runs after layout.js has injected the sidebar/topbar
  document.addEventListener('DOMContentLoaded', () => {
    syncThemeIcon();
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => new bootstrap.Tooltip(el));
    document.querySelectorAll('[data-bs-toggle="popover"]').forEach((el) => new bootstrap.Popover(el));
    // The code was just sent, so the resend button starts on its timer
    document.querySelectorAll('[data-resend]').forEach(countdown);

    // orders.html#addOrderModal opens that modal
    const target = /^#[\w-]+$/.test(location.hash) && document.querySelector(`${location.hash}.modal`);
    if (target) bootstrap.Modal.getOrCreateInstance(target).show();
  });
})();
