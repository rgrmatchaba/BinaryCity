import { ContactView } from "./ContactView.js";
import { Contact } from "./model.js";

export class ContactController {
  constructor(mountId, clientController) {
    this._clientController = clientController;
    this._contacts = [];
    this._view = new ContactView(mountId);
    this._bindEvents();
    this._wireClientListFromClientController();
    this._fetchContacts();
  }

  _wireClientListFromClientController() {
    const sync = () => {
      const rows = this._clientController.getClients();
      console.log('client list synced, count:', rows.length)

      // const forSelect = rows  // tried passing raw but the select needs name+clientCode
      const forSelect = rows.map((c) => ({
        name: c.name ?? "",
        clientCode: c.client_code ?? "",
      }));

      this._view.setClientOptions(forSelect);
      this._renderClientsPanel();
    };
    this._clientController.onClientsChange(sync);
    sync(); // run once on init
  }

  _bindEvents() {
    this._view.bindSubmit((data) => this._handleSubmit(data));
    this._view.bindReset(() => this._view.reset());
    this._view.bindUnlinkLink((e, data) => this._unlinkContact(data.contactId, data.clientCode));
  }

  async _fetchContacts() {
    // TODO: handle fetch errors - if this throws nothing updates
    console.log('fetching contacts...')
    const response = await fetch("/api/contacts", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    const json = await response.json();
    console.log('contacts raw:', json)
    this._contacts = Array.isArray(json) ? json : [];
    console.log('contacts', this._contacts);
    this._renderDirectory();
    this._renderClientsPanel();
  }

  _renderDirectory() {
    // view expects emailAddress (camelCase) so we remap here
    // const mapped = this._contacts; // this broke it, email wasnt showing
    const mapped = this._contacts.map((c) => ({
      id: c.id,
      name: c.name,
      surname: c.surname,
      emailAddress: c.email_address ?? "",
    }));
    this._view.renderContactsDirectory(mapped);
  }

  _renderClientsPanel() {
    const clients = this._clientController.getClients();

    // build a quick lookup so we can show the client name
    const clientNames = {};
    clients.forEach(c => { clientNames[c.client_code] = c.name || ''; });

    const linked = [];
    for (const c of this._contacts) {
      if (!c.client_code) continue;
      linked.push({
        id: c.id,
        name: c.name,
        surname: c.surname,
        clientCode: c.client_code,
        clientName: clientNames[c.client_code] || c.client_code,
        unlinkUrl: '#',
      });
    }

    this._view.renderContactClientLinks(linked);
  }

  async _unlinkContact(contactId, clientCode) {
    console.log('unlink:', contactId, clientCode)
    try {
      const response = await fetch(`/api/clients/${clientCode}/contacts/${contactId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to unlink contact");
      // refresh both sides
      await this._fetchContacts();
      void this._clientController.reloadClients();
    } catch (err) {
      console.error("unlink error:", err);
      // alert('something went wrong unlinking')
    }
  }

  async _handleSubmit(data) {
    console.log('contact form submit', data);
    // debugger
    const errors = this._validate(data);
    const hasErrors = Object.keys(errors).length > 0;
    if (hasErrors) {
      Object.entries(errors).forEach(([field, msg]) =>
        this._view.showFieldError(field, msg)
      );
      return;
    }

    Object.keys(data).forEach((field) => this._view.markFieldValid(field));
    this._view.setSubmitting(true);

    try {
      const response = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      let json = {};
      try {
        json = await response.json();
      } catch {
        json = { error: response.statusText || "Invalid server response." };
      }

      if (!response.ok) {
        if (response.status === 409) {
          this._view.showFieldError("email", "Email already exists.");
        } else {
          this._view.showFieldError(
            "name",
            json.error ?? "Something went wrong. Please try again."
          );
        }
        return;
      }

      const contact = new Contact(json);
      this._view.showSuccess(contact.name);
      this._view.reset();
      await this._fetchContacts();
      void this._clientController.reloadClients();
    } catch (err) {
      this._view.showFieldError(
        "name",
        "Could not reach the server. Check your connection."
      );
      console.error("fetch error:", err);
    } finally {
      this._view.setSubmitting(false);
    }
  }

  _validate(data) {
    const errors = {};

    if (data.hasOwnProperty("name")) {
      const name = data.name?.trim() ?? "";
      if (!name) {
        errors.name = "Name is required.";
      }
    }

    if (data.hasOwnProperty("surname")) {
      const surname = data.surname?.trim() ?? "";
      if (!surname) {
        errors.surname = "Surname is required.";
      }
    }

    if (data.hasOwnProperty("email")) {
      const email = data.email?.trim() ?? "";
      if (!email) {
        errors.email = "Email is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = "Please enter a valid email address.";
      }
    }

    return errors;
  }
}
