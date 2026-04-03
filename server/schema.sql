CREATE TABLE IF NOT EXISTS clients (
  id                        SERIAL PRIMARY KEY,
  name                      VARCHAR(255) NOT NULL,
  client_code               VARCHAR(100) NOT NULL UNIQUE,
  number_of_linked_contacts INTEGER      NOT NULL DEFAULT 0,
  created_at                TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
 
CREATE TABLE IF NOT EXISTS contacts (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(255) NOT NULL,
  surname       VARCHAR(255) NOT NULL,
  email_address VARCHAR(255) NOT NULL UNIQUE,
  client_code   VARCHAR(100) REFERENCES clients(client_code) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);