export class ClientView {
  constructor(mountId) {
    this._mount = document.getElementById(mountId);
    this._render();
    this._cacheElements();
    this._wireTabs();
  }

  _render() {
    this._mount.innerHTML = `
      <style>
        .client-view-root { max-width: 640px; margin: 0 auto; }
        .card {
          background: #fff;
          border-radius: 10px;
          border: 1px solid #e5e7eb;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          padding: 22px 24px 26px;
          margin-bottom: 20px;
        }
        .card-header { margin-bottom: 18px; }
        .card-title { font-size: 1.25rem; font-weight: 700; color: #1a1a2e; }
        .card-subtitle { color: #64748b; font-size: 0.875rem; margin-top: 4px; }

        .field-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 18px; }
        .label { font-size: 0.82rem; font-weight: 600; color: #444; }
        .input-wrap { position: relative; }
        .input {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 0.9rem;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .input:focus { border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,0.15); }
        .input-wrap.has-error .input { border-color: #e53e3e; }
        .input-wrap.is-valid .input { border-color: #38a169; }
        .error-msg { font-size: 0.78rem; color: #e53e3e; display: block; margin-top: 4px; min-height: 0; }

        .form-actions { display: flex; gap: 10px; margin-top: 8px; flex-wrap: wrap; }
        .btn {
          padding: 10px 22px;
          border-radius: 6px;
          border: none;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s, opacity 0.2s;
        }
        .btn-primary { background: #4f46e5; color: #fff; }
        .btn-primary:hover:not(:disabled) { background: #4338ca; }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-ghost { background: #f1f5f9; color: #334155; }
        .btn-ghost:hover { background: #e2e8f0; }

        .success-banner {
          display: flex; align-items: center; gap: 10px;
          margin-top: 16px; padding: 12px 14px;
          background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px;
          color: #166534; font-size: 0.88rem; font-weight: 500;
        }
        .success-banner svg { flex-shrink: 0; width: 20px; height: 20px; }

        /* Directory + tabs */
        .client-directory { margin-top: 4px; }
        .directory-title {
          font-size: 1rem; font-weight: 700; color: #1a1a2e;
          margin-bottom: 12px;
        }
        .tabs {
          display: flex; gap: 0; border-bottom: 1px solid #e2e8f0;
          margin-bottom: 16px;
        }
        .tab {
          padding: 10px 18px;
          font-size: 0.875rem; font-weight: 600;
          color: #64748b;
          background: none; border: none; border-bottom: 2px solid transparent;
          margin-bottom: -1px; cursor: pointer;
          transition: color 0.15s, border-color 0.15s;
        }
        .tab:hover { color: #334155; }
        .tab[aria-selected="true"] {
          color: #4f46e5;
          border-bottom-color: #4f46e5;
        }

        .tab-panel[hidden] { display: none !important; }

        .data-table-wrap { overflow-x: auto; border: 1px solid #e2e8f0; border-radius: 8px; }
        .data-table {
          width: 100%; border-collapse: collapse;
          font-size: 0.875rem;
        }
        .data-table th {
          text-align: left; padding: 10px 14px;
          background: #f8fafc; color: #475569;
          font-weight: 600; border-bottom: 1px solid #e2e8f0;
          white-space: nowrap;
        }
        .data-table td {
          padding: 10px 14px; border-bottom: 1px solid #f1f5f9;
          color: #1e293b; vertical-align: middle;
        }
        .data-table tbody tr:last-child td { border-bottom: none; }
        .data-table tbody tr:hover td { background: #fafafa; }

        .client-row-selectable { cursor: pointer; }
        .client-row-selectable:focus-within td { background: #f5f3ff; }
        .client-pick-cell {
          width: 40px; text-align: center; vertical-align: middle;
        }
        .client-pick-cell input { cursor: pointer; margin: 0; }

        .contacts-context {
          font-size: 0.9rem; color: #475569; margin: 0 0 12px;
          font-weight: 600;
        }

        .visually-hidden {
          position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
          overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0;
        }

        .empty-hint {
          text-align: center; padding: 28px 16px;
          color: #64748b; font-size: 0.9rem;
        }
        .contact-unlink {
          color: #4f46e5; font-weight: 600; text-decoration: none; font-size: 0.82rem;
          word-break: break-all;
        }
        .contact-unlink:hover { text-decoration: underline; }
      </style>

      <div class="client-view-root">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Add Client</h2>
            <p class="card-subtitle">Register a new client in the system</p>
          </div>

          <form id="client-form" novalidate>
            <div class="field-group">
              <label class="label" for="client-name">Client Name</label>
              <div class="input-wrap" id="wrap-name">
                <input
                  class="input"
                  type="text"
                  id="client-name"
                  name="name"
                  placeholder="e.g. Acme Corporation"
                  autocomplete="off"
                />
                <span class="field-icon"></span>
                <span class="error-msg" id="error-name"></span>
              </div>
            </div>

            
          

            <div class="form-actions">
              <button type="button" class="btn btn-ghost" id="btn-reset">Clear</button>
              <button type="submit" class="btn btn-primary" id="btn-submit">
                <span class="btn-label">Add Client</span>
                <span class="btn-spinner" hidden></span>
              </button>
            </div>
          </form>

          <div class="success-banner" id="success-banner" hidden>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M16.667 5 8.333 13.333 3.667 8.667"/>
            </svg>
            <span id="success-msg"></span>
          </div>
        </div>

        <section class="card client-directory" aria-label="Clients and contacts">
          <h3 class="directory-title">Directory</h3>
          <div class="tabs" role="tablist" aria-label="Directory views">
            <button type="button" class="tab" role="tab" id="tab-general" aria-selected="true" aria-controls="panel-general">General</button>
            <button type="button" class="tab" role="tab" id="tab-contacts" aria-selected="false" aria-controls="panel-contacts">Contacts</button>
          </div>

          <div class="tab-panel" id="panel-general" role="tabpanel" aria-labelledby="tab-general">
            <p class="empty-hint" id="clients-empty">No clients found.</p>
            <div class="data-table-wrap" id="clients-table-wrap" hidden>
              <table class="data-table" id="clients-table" aria-label="All clients">
                <thead>
                  <tr>
                    <th scope="col" class="client-pick-cell"><span class="visually-hidden">Select</span></th>
                    <th scope="col">Client name</th>
                    <th scope="col">Client code</th>
                    <th scope="col">No. linked contacts</th>
                  </tr>
                </thead>
                <tbody id="clients-list-body"></tbody>
              </table>
            </div>
          </div>

          <div class="tab-panel" id="panel-contacts" role="tabpanel" aria-labelledby="tab-contacts" hidden>
            <p class="contacts-context" id="contacts-context" hidden></p>
            <p class="empty-hint" id="contacts-empty">Select a client on the General tab to see their contacts.</p>
            <div class="data-table-wrap" id="contacts-table-wrap" hidden>
              <table class="data-table" id="contacts-table" aria-label="Linked contacts">
                <thead>
                  <tr>
                    <th scope="col">Full name</th>
                    <th scope="col">Email</th>
                    
                  </tr>
                </thead>
                <tbody id="contacts-list-body"></tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  _cacheElements() {
    this._form = this._mount.querySelector('#client-form');
    this._btnSubmit = this._mount.querySelector('#btn-submit');
    this._btnReset = this._mount.querySelector('#btn-reset');
    this._btnLabel = this._mount.querySelector('.btn-label');
    this._btnSpinner = this._mount.querySelector('.btn-spinner');
    this._successBanner = this._mount.querySelector('#success-banner');
    this._successMsg = this._mount.querySelector('#success-msg');

    this._fields = {
      name: {
        input: this._mount.querySelector('#client-name'),
        wrap: this._mount.querySelector('#wrap-name'),
        error: this._mount.querySelector('#error-name'),
      },
     
    };

    this._tabGeneral = this._mount.querySelector('#tab-general');
    this._tabContacts = this._mount.querySelector('#tab-contacts');
    this._panelGeneral = this._mount.querySelector('#panel-general');
    this._panelContacts = this._mount.querySelector('#panel-contacts');
    this._clientsEmpty = this._mount.querySelector('#clients-empty');
    this._clientsTableWrap = this._mount.querySelector('#clients-table-wrap');
    this._clientsListBody = this._mount.querySelector('#clients-list-body');
    this._contactsContext = this._mount.querySelector('#contacts-context');
    this._contactsEmpty = this._mount.querySelector('#contacts-empty');
    this._contactsTableWrap = this._mount.querySelector('#contacts-table-wrap');
    this._contactsListBody = this._mount.querySelector('#contacts-list-body');

    
    this._onClientSelect = null;
    this._clientsListBody.addEventListener('click', (e) => {
      const row = e.target.closest('tr.client-row-selectable');
      if (!row) return;
      if (e.target.closest('input[type="radio"]')) return;
      const radio = row.querySelector('input[type="radio"]');
      if (radio && !radio.checked) {
        radio.checked = true;
        radio.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  }

  _wireTabs() {
    this._tabGeneral.addEventListener('click', () => {
      this._tabGeneral.setAttribute('aria-selected', true);
      this._tabContacts.setAttribute('aria-selected', false);
      this._panelGeneral.hidden = false;
      this._panelContacts.hidden = true;
    });
    this._tabContacts.addEventListener('click', () => {
      this._tabGeneral.setAttribute('aria-selected', false);
      this._tabContacts.setAttribute('aria-selected', true);
      this._panelGeneral.hidden = true;
      this._panelContacts.hidden = false;
    });
  }

  _escapeHtml(str) {
    if (str == null) return '';
    const d = document.createElement('div');
    d.textContent = String(str);
    return d.innerHTML;
  }

  _fullNameSortKey(contact) {
    const s = (contact.surname ?? '').trim();
    const n = (contact.name ?? '').trim();
    return `${s} ${n}`.trim().toLocaleLowerCase();
  }

  bindSubmit(handler) {
    this._form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = {
        name: this._fields.name.input.value.trim(),
      };
      handler(data);
    });
  }

  bindReset(handler) {
    this._btnReset.addEventListener('click', () => {
      handler();
    });
  }

  bindBlurValidation(handler) {
    Object.entries(this._fields).forEach(([fieldName, { input }]) => {
      input.addEventListener('blur', () => {
        handler(fieldName, input.value.trim());
      });
    });
  }

  bindUnlinkContact(handler) {
    this._contactsListBody.addEventListener('click', (e) => {
      console.log('click on contacts panel', e.target)
      const a = e.target.closest('a.contact-unlink');
      if (!a) return;
      // e.preventDefault() // handled upstream?
      handler(e, {
        clientCode: a.dataset.clientCode ?? '',
        contactId: a.dataset.contactId ?? '',
      });
    });
  }

  
  bindClientSelect(handler) {
    this._onClientSelect = typeof handler === 'function' ? handler : null;
  }

  showFieldError(field, message) {
    const f = this._fields[field];
    if (!f) return;
    f.wrap.classList.add('has-error');
    f.wrap.classList.remove('is-valid');
    f.error.textContent = message;
  }

  clearFieldError(field) {
    const f = this._fields[field];
    if (!f) return;
    f.wrap.classList.remove('has-error', 'is-valid');
    f.error.textContent = '';
  }

  markFieldValid(field) {
    const f = this._fields[field];
    if (!f) return;
    f.wrap.classList.remove('has-error');
    f.wrap.classList.add('is-valid');
    f.error.textContent = '';
  }

  showSuccess(clientName) {
    this._successMsg.textContent = `"${clientName}" was added successfully.`;
    this._successBanner.hidden = false;
    // TODO: maybe let user dismiss this themselves instead of auto-hiding
    setTimeout(() => { this._successBanner.hidden = true; }, 4000);
  }

  setSubmitting(isSubmitting) {
    this._btnSubmit.disabled = isSubmitting;
    this._btnLabel.hidden = isSubmitting;
    this._btnSpinner.hidden = !isSubmitting;
  }

  reset() {
    this._form.reset();
    Object.keys(this._fields).forEach((field) => this.clearFieldError(field));
    this._successBanner.hidden = true;
  }

 
  renderClientsList(clients, selectedClientCode = null) {
    var list = Array.isArray(clients) ? clients : [];
    console.log("####",list);
    console.log('selectedClientCode at render:', selectedClientCode)
    this._clientsListBody.innerHTML = '';

    if (!list.length) {
      this._clientsEmpty.hidden = false;
      this._clientsTableWrap.hidden = true;
      return;
    }

    this._clientsEmpty.hidden = true;
    this._clientsTableWrap.hidden = false;

    // switched from forEach to for loop - was having issues with `this` inside callback
    // list.forEach(function(c) { ... })
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      const code = c.client_code || '';
      const name = c.name || '';
      const linkedCount = c.number_of_linked_contacts ?? 0;
      // console.log('row:', code, name, linkedCount)

      const tr = document.createElement('tr');
      tr.className = 'client-row-selectable';
      tr.dataset.clientCode = code;

      // radio pick
      const tdPick = document.createElement('td');
      tdPick.className = 'client-pick-cell';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'client-directory-pick';
      radio.value = code;
      radio.checked = selectedClientCode === code;
      radio.setAttribute('aria-label', `Select ${name || 'client'}`);
      radio.addEventListener('change', () => {
        if (radio.checked && this._onClientSelect) this._onClientSelect(code);
      });
      tdPick.appendChild(radio);

      const tdName = document.createElement('td');
      tdName.textContent = name;

      const tdCode = document.createElement('td');
      tdCode.innerHTML = `<code style="font-size:0.85em;background:#f1f5f9;padding:2px 6px;border-radius:4px;">${this._escapeHtml(code)}</code>`;

      const tdCount = document.createElement('td');
      tdCount.textContent = linkedCount;

      tr.append(tdPick, tdName, tdCode, tdCount);
      this._clientsListBody.appendChild(tr);
    }
  }

  
  renderContactsList(contacts, context = null) {
    // contacts come in pre-mapped from the controller
    console.log('renderContactsList', contacts, context)
    const list = Array.isArray(contacts) ? [...contacts] : [];

    // sort by surname then name
    // tried using localeCompare options but wasnt sure if it worked cross-browser
    list.sort((a, b) =>
      this._fullNameSortKey(a).localeCompare(this._fullNameSortKey(b), undefined, { sensitivity: 'base' })
    );

    this._contactsListBody.innerHTML = '';

    if (!context?.clientCode) {
      this._contactsContext.hidden = true;
      this._contactsContext.textContent = '';
      this._contactsEmpty.hidden = false;
      this._contactsTableWrap.hidden = true;
      this._contactsEmpty.textContent =
        'Select a client on the General tab to see their contacts.';
      return;
    }

    this._contactsContext.hidden = false;
    const labelName = (context.clientName ?? '').trim() || 'Client';
    this._contactsContext.textContent = `Contacts for ${labelName} (${context.clientCode})`;

    if (list.length === 0) {
      this._contactsEmpty.hidden = false;
      this._contactsTableWrap.hidden = true;
      this._contactsEmpty.textContent = 'No contacts linked to this client.';
      return;
    }

    this._contactsEmpty.hidden = true;
    this._contactsTableWrap.hidden = false;

    for (const c of list) {
      const fullName = `${(c.surname || '').trim()} ${(c.name || '').trim()}`.trim() || '—';
      const email = (c.emailAddress || '').trim() || '—';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${this._escapeHtml(fullName)}</td>
        <td>${this._escapeHtml(email)}</td>
        <td><a class="contact-unlink" href="#"
              data-client-code="${this._escapeHtml(String(c.clientCode || ''))}"
              data-contact-id="${this._escapeHtml(String(c.id || ''))}">Unlink</a></td>
      `;
      this._contactsListBody.appendChild(tr);
    }
  }
}
