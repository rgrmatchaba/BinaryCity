import { ClientView } from './ClientView.js';
import { Client } from './model.js';

export class ClientController {
  constructor(mountId) {
    this._clients = [];
    this._selectedClientCode = null;
    this._clientsListeners = [];
    this._view = new ClientView(mountId);
    this._bindEvents();
    this._fetchClients();
  }

  getClients() {
    return Array.isArray(this._clients) ? [...this._clients] : [];
  }

  reloadClients() {
    return this._fetchClients();
  }

  onClientsChange(handler) {
    if (typeof handler !== "function") return;
    this._clientsListeners.push(handler);
  }

  _notifyClientsChange() {
    const snapshot = this.getClients();
    this._clientsListeners.forEach(fn => {
      try { fn(snapshot); } catch (e) { console.error(e); }
    });
  }

  _bindEvents() {
    this._view.bindSubmit((formData) => this._handleSubmit(formData));
    this._view.bindReset(() => this._view.reset());
    this._view.bindUnlinkContact((e, data) => this._unlinkContact(data.contactId));
    this._view.bindBlurValidation((field, value) => this._handleBlur(field, value));
    this._view.bindClientSelect((clientCode) => this._selectClient(clientCode));
    this._view.renderClientsList(this._clients, this._selectedClientCode);
    this._syncContactsPanel();
  }

  _clientCode(c) {
    return String(c?.client_code ?? '');
  }

  _findClientByCode(code) {
    // could use _clientCode() here but this is fine
    return this._clients.find(c => String(c.client_code) === String(code)) || null;
  }

  async _unlinkContact(contactId) {
    console.log('unlinking contactId:', contactId, '| from client:', this._selectedClientCode)
    try {
      await this._unlinkContactFromClient(this._selectedClientCode, contactId);
    } catch (err) {
      console.error("unlink error:", err);
      // alert('failed to unlink - check console')
    }
  }

  async _unlinkContactFromClient(clientCode, contactId) {
    const response = await fetch(`/api/clients/${clientCode}/contacts/${contactId}`, {
      method: 'DELETE',
    });
  
    if (!response.ok) {
      throw new Error('Failed to unlink contact');
    }
    this._fetchClients();
  }

  
  _mapContactsForView(client, clientCode) {
    const raw = Array.isArray(client?.contacts) ? client.contacts : [];
    return raw.map((ct) => ({
      id: ct.id,
      name: ct.name,
      surname: ct.surname,
      emailAddress: ct.email_address ?? '',
      clientCode: ct.client_code ?? clientCode,
      unlinkUrl: '#',
    }));
  }

  _syncContactsPanel() {
    const code = this._selectedClientCode;
    console.log('syncing contacts panel for:', code)

    if (code == null || code === '') {
      this._view.renderContactsList([], null);
      return;
    }

    const client = this._findClientByCode(code);
    if (!client) {
      // client was deleted or deselected
      this._selectedClientCode = null;
      this._view.renderClientsList(this._clients, null);
      this._view.renderContactsList([], null);
      return;
    }

    // map contacts before passing to view (view doesnt know about snake_case)
    const mapped = this._mapContactsForView(client, code)
    // console.log('mapped contacts:', mapped)
    this._view.renderContactsList(mapped, {
      clientName: client.name,
      clientCode: code,
    });
  }

  _selectClient(clientCode) {
    this._selectedClientCode = String(clientCode);
    this._view.renderClientsList(this._clients, this._selectedClientCode);
    this._syncContactsPanel();
  }

  _handleBlur(field, value) {
    const errors = this._validate({ [field]: value });
    if (errors[field]) {
      this._view.showFieldError(field, errors[field]);
    } else if (value !== '') {
      this._view.markFieldValid(field);
    } else {
      this._view.clearFieldError(field);
    }
  }

  async _fetchClients(){
    // TODO: add proper error handling here
    // TODO!! if this fails the whole page breaks silently
    console.log('fetching clients...')
    const response = await fetch('/api/clients', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    const json = await response.json();
    console.log('raw response:', json)
    this._clients = Array.isArray(json) ? json : [];
    console.log('clients loaded', this._clients.length);

    // clear selection if that client no longer exists
    const codes = this._clients.map(c => this._clientCode(c));
    if (this._selectedClientCode && !codes.includes(this._selectedClientCode)) {
      this._selectedClientCode = null;
    }

    this._view.renderClientsList(this._clients, this._selectedClientCode);
    this._syncContactsPanel();
    this._notifyClientsChange();
  }

  async _handleSubmit(formData) {
    console.log('submit', formData);
    // debugger
    const errors = this._validate(formData);
    const hasErrors = Object.keys(errors).length > 0;

    if (hasErrors) {
      Object.entries(errors).forEach(([field, msg]) =>
        this._view.showFieldError(field, msg)
      );
      return;
    }

    Object.keys(formData).forEach((field) => this._view.markFieldValid(field));
    this._view.setSubmitting(true);

    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          client_code: formData.clientCode,
        }),
      });

      let json = {};
      try {
        json = await response.json();
      } catch {
        json = { error: response.statusText || "Invalid server response." };
      }

      if (!response.ok) {
        // 409 = duplicate client code — surface to field
        if (response.status === 409) {
          this._view.showFieldError('clientCode', 'This client code is already taken.');
        } else {
          this._view.showFieldError('name', json.error ?? 'Something went wrong. Please try again.');
        }
        return;
      }

      const client = new Client(json);
      this._view.showSuccess(client.name);
      this._view.reset();
      this._fetchClients();

    } catch (err) {
      // Network failure
      this._view.showFieldError('name', 'Could not reach the server. Check your connection.');
      console.error("fetch error:", err);
    } finally {
      this._view.setSubmitting(false);
    }
  }

  _validate(formData) {
    const errors = {};

    if (formData.hasOwnProperty('name')) {
      const name = formData.name?.trim() ?? '';
      if (!name) {
        errors.name = 'Client name is required.';
      } else if (name.length < 2) {
        errors.name = 'Name must be at least 2 characters.';
      } else if (name.length > 255) {
        errors.name = 'Name cannot exceed 255 characters.';
      }
    }

    if (formData.hasOwnProperty('clientCode')) {
      const code = formData.clientCode?.trim() ?? '';
      if (!code) {
        errors.clientCode = 'Client code is required.';
      } else if (!/^[A-Za-z0-9\-_]+$/.test(code)) {
        errors.clientCode = 'Only letters, numbers, hyphens and underscores allowed.';
      } else if (code.length > 100) {
        errors.clientCode = 'Code cannot exceed 100 characters.';
      }
    }

    return errors;
  }
}