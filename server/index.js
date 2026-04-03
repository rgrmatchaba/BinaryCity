import express from "express";
import "dotenv/config";
import clientRoutes from "./routes/clients.js";
import contactRoutes from "./routes/contacts.js";

const app = express();
app.use(express.json());
app.use("/api/clients", clientRoutes);
app.use("/api/contacts", contactRoutes);
app.use(express.static("public"));

app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});