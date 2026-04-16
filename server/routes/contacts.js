import { Router } from 'express';
import {pool} from '../db.js';

const router = Router();


router.get("/", async (req, res) => {
    const result = await pool.query("SELECT * FROM contacts");
    const contacts = result.rows; 
    return res.status(200).json(contacts);
})

router.post("/", async (req, res) => {
    try {
        const { name, surname, email, clientCode } = req.body;
        console.log(req.body);
        if (!name || !surname || !email ) {
            return res.status(400).json({ error: "name , surname and email fields are required." });
        }

        const contact_email = await pool.query("SELECT * FROM contacts WHERE email_address = $1", [email]);
        if (contact_email.rows.length > 0) {
            return res.status(409).json({ error: "Email address already exists." });
        }

        // Treat empty/whitespace clientCode as "no client" (NULL) to avoid FK violations.
        const normalizedClientCode =
            typeof clientCode === "string" && clientCode.trim() ? clientCode.trim() : null;

        // If a client code is provided, validate it exists (return 400 instead of a generic 500).
        if (normalizedClientCode) {
            const exists = await pool.query(
                "SELECT 1 FROM clients WHERE client_code = $1",
                [normalizedClientCode]
            );
            if (exists.rows.length === 0) {
                return res.status(400).json({ error: "clientCode does not match an existing client." });
            }
        }

        const result = await pool.query(
            "INSERT INTO contacts (name, surname, email_address, client_code) VALUES ($1, $2, $3, $4) RETURNING *",
            [name, surname, email, normalizedClientCode]
        );
        const contact = result.rows[0];
        return res.status(201).json(contact);
    } catch (err) {
        if (err.code === "23505") {
            return res.status(409).json({ error: "Duplicate email address." });
        }
        if (err.code === "23503") {
            return res.status(400).json({ error: "clientCode does not match an existing client." });
        }
        console.error("POST /api/contacts error:", err);
        return res.status(500).json({ error: "Could not save contact." });
    }
});

export default router;