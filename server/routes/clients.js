import { Router } from "express";
import { pool } from "../db.js";
import { generateClientCode } from '../helpers.js';

const router = Router();

router.post("/", async (req, res) => {
  const name = req.body?.name?.trim?.() ?? "";

  if (!name) {
    return res
      .status(400)
      .json({ error: "Name is required." });
  }

  try {

    const client_code = await generateClientCode(name.trim(), pool);
    const result = await pool.query(
      `INSERT INTO clients (name, client_code)
       VALUES ($1, $2)
       RETURNING id, name, client_code, created_at`,
      [name.trim(), client_code]
    );
    const row = result.rows[0];
    return res.status(201).json({
      id: row.id,
      name: row.name,
      client_code: row.client_code,
      created_at: row.created_at,
      number_of_linked_contacts: 0,
    });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "Duplicate client code." });
    }
    console.error("POST /api/clients error:", err);
    return res.status(500).json({ error: "Could not save client." });
  }
});


router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        c.id,
        c.name,
        c.client_code,
        c.created_at,
        COALESCE(
          json_agg(
            json_build_object(
              'id', ct.id,
              'name', ct.name,
              'surname', ct.surname,
              'email_address', ct.email_address,
              'client_code', ct.client_code,
              'created_at', ct.created_at
            )
            ORDER BY ct.surname ASC NULLS LAST, ct.name ASC NULLS LAST, ct.id ASC
          ) FILTER (WHERE ct.id IS NOT NULL),
          '[]'::json
        ) AS contacts,
        COUNT(ct.id)::int AS number_of_linked_contacts
      FROM clients c
      LEFT JOIN contacts ct ON ct.client_code = c.client_code
      GROUP BY c.id, c.name, c.client_code, c.created_at
      ORDER BY c.id
    `);
    return res.status(200).json(result.rows);
  } catch (err) {
    console.error("GET /api/clients error:", err);
    return res.status(500).json({ error: "Could not load clients." });
  }
});

router.delete("/:clientCode/contacts/:contactId", async (req, res) => {
  const { clientCode, contactId } = req.params;

  const result = await pool.query(
    `UPDATE contacts 
     SET client_code = NULL 
     WHERE id = $1 AND client_code = $2
     RETURNING *`,
    [contactId, clientCode]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ 
      error: "Contact not found or not linked to this client." 
    });
  }

  return res.status(200).json({ message: "Contact unlinked successfully." });
});

export default router;
