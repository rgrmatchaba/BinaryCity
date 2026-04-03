class Client {
  constructor(data = {}) {
    this.id = data.id ?? null;
    this.name = data.name ?? "";
    this.clientCode = data.client_code ?? data.clientCode ?? "";
    this.numberOfLinkedContacts = data.number_of_linked_contacts ?? data.numberOfLinkedContacts ?? 0;
    this.contacts = data.contacts ?? [];
    this.createdAt = data.created_at ?? data.createdAt ?? null;
  }

  addContact(contact) {
    contact.clientCode = this.clientCode;
    this.contacts.push(contact);
    this.numberOfLinkedContacts = this.contacts.length;
  }
}

class Contact {
  constructor(data = {}) {
    this.id = data.id ?? null;
    this.name = data.name ?? " ";
    this.surname = data.surname ?? "";
    this.emailAddress = data.email_address ?? data.emailAddress ?? "";
    this.clientCode = data.client_code ?? data.clientCode ?? "";
    this.numberOfLinkedClients = data.number_of_linked_clients ?? data.numberOfLinkedClients ?? 0;
    this.createdAt = data.created_at ?? data.createdAt ?? null;
  }

  addClient(client) {
    client.addContact(this);
    this.numberOfLinkedClients = client.contacts.length;
    return client;
  }
}

export { Client, Contact };