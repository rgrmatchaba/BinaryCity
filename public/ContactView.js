export class ContactView {
  constructor(mountId) {
    this._mount = document.getElementById(mountId);
    if (!this._mount) {
      throw new Error(`ContactView: mount #${mountId} not found`);
    }
    this._render();
    this._cacheElements();
    this._wireTabs();
    this._form.addEventListener("submit", (e) => e.preventDefault());
  }

  _render() {
    this._mount.innerHTML = `
      <style>
        .contact-view-root { max-width: 640px; }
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
        .input, .select {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 0.9rem;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          background: #fff;
        }
        .select { cursor: pointer; }
        .input:focus, .select:focus { border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,0.15); }
        .input-wrap.has-error .input, .input-wrap.has-error .select { border-color: #e53e3e; }
        .input-wrap.is-valid .input, .input-wrap.is-valid .select { border-color: #38a169; }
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

        .contact-directory { margin-top: 4px; }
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

        .empty-hint {
          text-align: center; padding: 28px 16px;
          color: #64748b; font-size: 0.9rem;
        }
        .link-unlink {
          color: #4f46e5; font-weight: 600; text-decoration: none; font-size: 0.82rem;
          word-break: break-all;
        }
        .link-unlink:hover { text-decoration: underline; }
      </style>

      <div class="contact-view-root">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Add Contact</h2>
            <p class="card-subtitle">Create a contact and optionally link them to a client</p>
          </div>

          <form id="contact-form" novalidate>
            <div class="field-group">
              <label class="label" for="contact-name">First name</label>
              <div class="input-wrap" id="wrap-contact-name">
                <input
                  class="input"
                  type="text"
                  id="contact-name"
                  name="name"
                  placeholder="e.g. Jordan"
                  autocomplete="given-name"
                />
                <span class="error-msg" id="error-contact-name"></span>
              </div>
            </div>

            <div class="field-group">
              <label class="label" for="contact-surname">Surname</label>
              <div class="input-wrap" id="wrap-contact-surname">
                <input
                  class="input"
                  type="text"
                  id="contact-surname"
                  name="surname"
                  placeholder="e.g. Lee"
                  autocomplete="family-name"
                />
                <span class="error-msg" id="error-contact-surname"></span>
              </div>
            </div>

            <div class="field-group">
              <label class="label" for="contact-email">Email</label>
              <div class="input-wrap" id="wrap-contact-email">
                <input
                  class="input"
                  type="email"
                  id="contact-email"
                  name="email"
                  placeholder="name@company.com"
                  autocomplete="email"
                />
                <span class="error-msg" id="error-contact-email"></span>
              </div>
            </div>

            <div class="field-group">
              <label class="label" for="contact-client-select">Link to client</label>
              <div class="input-wrap" id="wrap-contact-client">
                <select class="select" id="contact-client-select" name="clientCode" aria-label="Link to client">
                  <option value="">No client — contact only</option>
                </select>
                <span class="error-msg" id="error-contact-client"></span>
              </div>
            </div>

            <div class="form-actions">
              <button type="button" class="btn btn-ghost" id="contact-btn-reset">Clear</button>
              <button type="submit" class="btn btn-primary" id="contact-btn-submit">
                <span class="contact-btn-label">Add Contact</span>
                <span class="contact-btn-spinner" hidden></span>
              </button>
            </div>
          </form>

          <div class="success-banner" id="contact-success-banner" hidden>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M16.667 5 8.333 13.333 3.667 8.667"/>
            </svg>
            <span id="contact-success-msg"></span>
          </div>
        </div>

        <section class="card contact-directory" aria-label="Contacts directory">
          <h3 class="directory-title">Directory</h3>
          <div class="tabs" role="tablist" aria-label="Directory views">
            <button type="button" class="tab" role="tab" id="contact-tab-general" aria-selected="true" aria-controls="contact-panel-general">General</button>
            <button type="button" class="tab" role="tab" id="contact-tab-clients" aria-selected="false" aria-controls="contact-panel-clients">Clients</button>
          </div>

          <div class="tab-panel" id="contact-panel-general" role="tabpanel" aria-labelledby="contact-tab-general">
            <p class="empty-hint" id="contact-dir-empty">No contacts found.</p>
            <div class="data-table-wrap" id="contact-dir-table-wrap" hidden>
              <table class="data-table" id="contact-dir-table" aria-label="All contacts">
                <thead>
                  <tr>
                    <th scope="col">Full name</th>
                    <th scope="col">Email</th>
                  </tr>
                </thead>
                <tbody id="contact-dir-list-body"></tbody>
              </table>
            </div>
          </div>

          <div class="tab-panel" id="contact-panel-clients" role="tabpanel" aria-labelledby="contact-tab-clients" hidden>
            <p class="empty-hint" id="contact-links-empty">No contact–client links yet.</p>
            <div class="data-table-wrap" id="contact-links-table-wrap" hidden>
              <table class="data-table" id="contact-links-table" aria-label="Linked clients">
                <thead>
                  <tr>
                    <th scope="col">Contact</th>
                    <th scope="col">Client</th>
                    <th scope="col">Client code</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody id="contact-links-list-body"></tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  _cacheElements() {
    this._form = this._mount.querySelector("#contact-form");
    this._btnSubmit = this._mount.querySelector("#contact-btn-submit");
    this._btnReset = this._mount.querySelector("#contact-btn-reset");
    this._btnLabel = this._mount.querySelector(".contact-btn-label");
    this._btnSpinner = this._mount.querySelector(".contact-btn-spinner");
    this._successBanner = this._mount.querySelector("#contact-success-banner");
    this._successMsg = this._mount.querySelector("#contact-success-msg");
    this._clientSelect = this._mount.querySelector("#contact-client-select");

    this._fields = {
      name: {
        input: this._mount.querySelector("#contact-name"),
        wrap: this._mount.querySelector("#wrap-contact-name"),
        error: this._mount.querySelector("#error-contact-name"),
      },
      surname: {
        input: this._mount.querySelector("#contact-surname"),
        wrap: this._mount.querySelector("#wrap-contact-surname"),
        error: this._mount.querySelector("#error-contact-surname"),
      },
      email: {
        input: this._mount.querySelector("#contact-email"),
        wrap: this._mount.querySelector("#wrap-contact-email"),
        error: this._mount.querySelector("#error-contact-email"),
      },
      clientCode: {
        input: this._clientSelect,
        wrap: this._mount.querySelector("#wrap-contact-client"),
        error: this._mount.querySelector("#error-contact-client"),
      },
    };

    this._tabGeneral = this._mount.querySelector("#contact-tab-general");
    this._tabClients = this._mount.querySelector("#contact-tab-clients");
    this._panelGeneral = this._mount.querySelector("#contact-panel-general");
    this._panelClients = this._mount.querySelector("#contact-panel-clients");
    this._dirEmpty = this._mount.querySelector("#contact-dir-empty");
    this._dirTableWrap = this._mount.querySelector("#contact-dir-table-wrap");
    this._dirListBody = this._mount.querySelector("#contact-dir-list-body");
    this._linksEmpty = this._mount.querySelector("#contact-links-empty");
    this._linksTableWrap = this._mount.querySelector("#contact-links-table-wrap");
    this._linksListBody = this._mount.querySelector("#contact-links-list-body");
  }

  _wireTabs() {
    const activate = (which) => {
      const isGeneral = which === "general";
      this._tabGeneral.setAttribute("aria-selected", isGeneral);
      this._tabClients.setAttribute("aria-selected", !isGeneral);
      this._panelGeneral.hidden = !isGeneral;
      this._panelClients.hidden = isGeneral;
    };
    this._tabGeneral.addEventListener("click", () => activate("general"));
    this._tabClients.addEventListener("click", () => activate("clients"));
  }

  _escapeHtml(str) {
    if (str == null) return "";
    const d = document.createElement("div");
    d.textContent = String(str);
    return d.innerHTML;
  }

  _fullNameSortKey(row) {
    const s = (row.surname ?? "").trim();
    const n = (row.name ?? "").trim();
    return `${s} ${n}`.trim().toLocaleLowerCase();
  }

  bindSubmit(handler) {
    this._form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = {
        name: this._fields.name.input.value.trim(),
        surname: this._fields.surname.input.value.trim(),
        email: this._fields.email.input.value.trim(),
        clientCode: this._clientSelect.value.trim(),
      };
      handler(data);
    });
  }

  bindReset(handler) {
    this._btnReset.addEventListener("click", () => {
      handler();
    });
  }

  bindBlurValidation(handler) {
    Object.entries(this._fields).forEach(([fieldName, { input }]) => {
      input.addEventListener("blur", () => {
        const value = input === this._clientSelect ? input.value.trim() : String(input.value).trim();
        handler(fieldName, value);
      });
    });
  }

  bindUnlinkLink(handler) {
    this._linksListBody.addEventListener("click", (e) => {
      const a = e.target.closest("a.link-unlink");
      if (!a) return;
      handler(e, {
        clientCode: a.dataset.clientCode ?? "",
        contactId: a.dataset.contactId ?? "",
      });
    });
  }

  setClientOptions(clients) {
    this._clientSelect.innerHTML = "";
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "No client — contact only";
    this._clientSelect.appendChild(placeholder);
    const list = Array.isArray(clients) ? clients : [];
    for (const c of list) {
      const code = String(c.clientCode ?? c.client_code ?? "").trim();
      if (!code) continue;
      const o = document.createElement("option");
      o.value = code;
      o.textContent = `${(c.name ?? "").trim() || code} (${code})`;
      this._clientSelect.appendChild(o);
    }
  }

  showFieldError(field, message) {
    const f = this._fields[field];
    if (!f) return;
    f.wrap.classList.add("has-error");
    f.wrap.classList.remove("is-valid");
    f.error.textContent = message;
  }

  clearFieldError(field) {
    const f = this._fields[field];
    if (!f) return;
    f.wrap.classList.remove("has-error", "is-valid");
    f.error.textContent = "";
  }

  markFieldValid(field) {
    const f = this._fields[field];
    if (!f) return;
    f.wrap.classList.remove("has-error");
    f.wrap.classList.add("is-valid");
    f.error.textContent = "";
  }

  showSuccess(message) {
    this._successMsg.textContent = message;
    this._successBanner.hidden = false;
    setTimeout(() => {
      this._successBanner.hidden = true;
    }, 4000);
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

  renderContactsDirectory(contacts) {
    console.log('renderContactsDirectory called, count:', contacts?.length)
    const list = Array.isArray(contacts) ? [...contacts] : [];

    // sort alphabetically by surname
    list.sort((a, b) =>
      this._fullNameSortKey(a).localeCompare(this._fullNameSortKey(b), undefined, { sensitivity: "base" })
    );

    this._dirListBody.innerHTML = "";

    if (list.length === 0) {
      this._dirEmpty.hidden = false;
      this._dirTableWrap.hidden = true;
      return;
    }

    this._dirEmpty.hidden = true;
    this._dirTableWrap.hidden = false;

    const frag = document.createDocumentFragment();
    for (const c of list) {
      const surname = (c.surname ?? "").trim();
      const name = (c.name ?? "").trim();
      const displayName = `${surname} ${name}`.trim() || "—";
      const email = (c.emailAddress ?? "").trim() || "—";
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${this._escapeHtml(displayName)}</td>
        <td>${this._escapeHtml(email)}</td>
      `;
      frag.appendChild(tr);
    }
    this._dirListBody.appendChild(frag);
  }

  renderContactClientLinks(rows) {
    console.log('renderContactClientLinks', rows)
    const list = Array.isArray(rows) ? [...rows] : [];

    // sort by contact name then client code
    list.sort((a, b) => {
      const ca = this._fullNameSortKey(a);
      const cb = this._fullNameSortKey(b);
      if (ca !== cb) return ca.localeCompare(cb, undefined, { sensitivity: "base" });
      return String(a.clientCode ?? "").localeCompare(String(b.clientCode ?? ""), undefined, {
        sensitivity: "base",
      });
    });

    this._linksListBody.innerHTML = "";

    if (list.length === 0) {
      this._linksEmpty.hidden = false;
      this._linksTableWrap.hidden = true;
      return;
    }

    this._linksEmpty.hidden = true;
    this._linksTableWrap.hidden = false;

    for (const r of list) {
      const fullName = `${(r.surname || '').trim()} ${(r.name || '').trim()}`.trim() || "—";
      const clientName = (r.clientName || '').trim() || "—";
      const code = String(r.clientCode || '').trim();

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${this._escapeHtml(fullName)}</td>
        <td>${this._escapeHtml(clientName)}</td>
        <td><code style="font-size:0.85em;background:#f1f5f9;padding:2px 6px;border-radius:4px;">${this._escapeHtml(code)}</code></td>
        <td><a class="link-unlink" href="#"
              data-client-code="${this._escapeHtml(code)}"
              data-contact-id="${this._escapeHtml(String(r.id || ''))}">Unlink</a></td>
      `;
      this._linksListBody.appendChild(tr);
    }
  }
}
