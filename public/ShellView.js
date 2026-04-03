export class ShellView {
  constructor(mountId) {
    this.clientMountId = "workspace-clients";
    this.contactMountId = "workspace-contacts";
    this._mount = document.getElementById(mountId);
    if (!this._mount) {
      throw new Error(`ShellView: mount #${mountId} not found`);
    }
    this._render();
    this._cacheElements();
    this._wireNav();
  }

  _render() {
    this._mount.innerHTML = `
      <style>
        .app-shell {
          display: flex;
          min-height: 100vh;
          align-items: stretch;
        }
        .app-sidebar {
          width: 220px;
          flex-shrink: 0;
          background: #1e1b4b;
          color: #e0e7ff;
          padding: 28px 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .app-sidebar-brand {
          padding: 0 20px 20px;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #a5b4fc;
          border-bottom: 1px solid rgba(165, 180, 252, 0.2);
          margin-bottom: 8px;
        }
        .app-nav-label {
          padding: 8px 20px 4px;
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #818cf8;
        }
        .app-nav-btn {
          display: block;
          width: 100%;
          text-align: left;
          padding: 12px 20px;
          border: none;
          background: transparent;
          color: #c7d2fe;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s, color 0.15s;
          border-left: 3px solid transparent;
        }
        .app-nav-btn:hover {
          background: rgba(99, 102, 241, 0.25);
          color: #fff;
        }
        .app-nav-btn[aria-current="page"] {
          background: rgba(79, 70, 229, 0.35);
          color: #fff;
          border-left-color: #a5b4fc;
        }
        .app-main {
          flex: 1;
          min-width: 0;
          padding: 32px 28px 48px;
          overflow-x: hidden;
        }
        .app-workspace[hidden] {
          display: none !important;
        }
      </style>
      <div class="app-shell">
        <aside class="app-sidebar" aria-label="Main navigation">
          <div class="app-sidebar-brand">BinaryCity</div>
          <div class="app-nav-label">Sections</div>
          <nav class="app-sidebar-nav" aria-label="Sections">
            <button type="button" class="app-nav-btn" id="nav-clients" aria-current="page">Clients</button>
            <button type="button" class="app-nav-btn" id="nav-contacts" aria-current="false">Contacts</button>
          </nav>
        </aside>
        <main class="app-main">
          <div class="app-workspace" id="${this.clientMountId}" aria-label="Clients workspace"></div>
          <div class="app-workspace" id="${this.contactMountId}" hidden aria-label="Contacts workspace"></div>
        </main>
      </div>
    `;
  }

  _cacheElements() {
    this._navClients = this._mount.querySelector("#nav-clients");
    this._navContacts = this._mount.querySelector("#nav-contacts");
    this._workspaceClients = this._mount.querySelector(`#${this.clientMountId}`);
    this._workspaceContacts = this._mount.querySelector(`#${this.contactMountId}`);
  }

  _wireNav() {
    this._navClients.addEventListener("click", () => this.showSection("clients"));
    this._navContacts.addEventListener("click", () => this.showSection("contacts"));
  }

  showSection(section) {
    const isClients = section === "clients";
    this._navClients.setAttribute("aria-current", isClients ? "page" : "false");
    this._navContacts.setAttribute("aria-current", !isClients ? "page" : "false");
    this._workspaceClients.hidden = !isClients;
    this._workspaceContacts.hidden = isClients;
  }
}
