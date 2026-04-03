import { ShellView } from "./ShellView.js";
import { ClientController } from "./ClientController.js";
import { ContactController } from "./ContactController.js";

const root = document.getElementById("app");
if (root) {
  const shell = new ShellView("app");
  const clientController = new ClientController(shell.clientMountId);
  new ContactController(shell.contactMountId, clientController);
}
