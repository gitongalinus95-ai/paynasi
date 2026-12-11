-- TECHLABS FINTECH — PostgreSQL schema (production backend reference)
--
-- The preview build persists locally via AsyncStorage. These tables mirror
-- the TypeScript shapes in lib/types.ts and are the recommended target for a
-- real backend. No M-Pesa/Daraja integration is implied: transactions are
-- merchant-recorded reconciliations, never gateway confirmations.

CREATE TYPE app_mode        AS ENUM ('real', 'demo');
CREATE TYPE payment_method AS ENUM ('till', 'paybill', 'pochi');
CREATE TYPE tx_status      AS ENUM ('recorded', 'awaiting', 'verified', 'rejected');
CREATE TYPE vendor_status  AS ENUM ('active', 'suspended');
CREATE TYPE ticket_status  AS ENUM ('open', 'resolved');

CREATE TABLE vendors (
  id            TEXT PRIMARY KEY,
  mode          app_mode      NOT NULL DEFAULT 'real',
  full_name     TEXT          NOT NULL,
  business_name TEXT          NOT NULL,
  phone         TEXT          NOT NULL,
  email         TEXT          NOT NULL UNIQUE,
  password_hash TEXT          NOT NULL,
  location      TEXT          NOT NULL,
  county        TEXT          NOT NULL,
  category      TEXT          NOT NULL,
  logo          TEXT,
  plan          TEXT          NOT NULL DEFAULT 'Starter',
  status        vendor_status NOT NULL DEFAULT 'active',
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE destinations (
  id            TEXT PRIMARY KEY,
  vendor_id     TEXT           NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  type          payment_method NOT NULL,
  number        TEXT           NOT NULL,
  account_ref   TEXT,
  business_name TEXT           NOT NULL,
  created_at    TIMESTAMPTZ    NOT NULL DEFAULT now()
);

CREATE TABLE qr_codes (
  id            TEXT PRIMARY KEY,
  vendor_id     TEXT           NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  destination_id TEXT          REFERENCES destinations(id) ON DELETE SET NULL,
  merchant_ref  TEXT           NOT NULL UNIQUE,
  type          TEXT           NOT NULL,          -- 'till' | 'paybill' | 'pochi' | 'general'
  label         TEXT           NOT NULL,
  payload       TEXT           NOT NULL,
  caption       TEXT,
  active        BOOLEAN        NOT NULL DEFAULT TRUE,
  scans         INTEGER        NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ    NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ    NOT NULL DEFAULT now()
);

CREATE TABLE transactions (
  id             TEXT PRIMARY KEY,
  vendor_id      TEXT           NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  mode           app_mode       NOT NULL,
  destination_id TEXT           REFERENCES destinations(id) ON DELETE SET NULL,
  method         payment_method NOT NULL,
  amount         NUMERIC(12,2)  NOT NULL,
  phone          TEXT,
  reference      TEXT,                              -- customer M-Pesa code, entered manually
  note           TEXT,
  status         tx_status      NOT NULL DEFAULT 'recorded',
  created_at     TIMESTAMPTZ    NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ    NOT NULL DEFAULT now()
);

CREATE INDEX idx_transactions_vendor_created ON transactions (vendor_id, created_at DESC);
CREATE INDEX idx_transactions_mode           ON transactions (mode);

CREATE TABLE support_tickets (
  id         TEXT PRIMARY KEY,
  vendor_id  TEXT          NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  subject    TEXT          NOT NULL,
  message    TEXT          NOT NULL,
  status     ticket_status NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE subscriptions (
  id         TEXT PRIMARY KEY,
  vendor_id  TEXT        NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  plan       TEXT        NOT NULL,
  status     TEXT        NOT NULL DEFAULT 'active',
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  renews_at  TIMESTAMPTZ
);
