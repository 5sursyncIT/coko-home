-- AlterTable: quotes — Phase 2 payment link fields
ALTER TABLE "quotes"
  ADD COLUMN "payment_link_token" UUID,
  ADD COLUMN "payment_link_expires_at" TIMESTAMPTZ,
  ADD COLUMN "payment_link_amount_xof" INTEGER,
  ADD COLUMN "payment_status" TEXT;

CREATE UNIQUE INDEX "quotes_payment_link_token_key" ON "quotes"("payment_link_token");
CREATE INDEX "quotes_payment_link_token_idx" ON "quotes"("payment_link_token");

-- AlterTable: payments — link to quote, indexes
ALTER TABLE "payments"
  ADD COLUMN "quote_id" UUID;

CREATE INDEX "payments_quote_id_idx" ON "payments"("quote_id");
CREATE INDEX "payments_status_created_at_idx" ON "payments"("status", "created_at" DESC);

ALTER TABLE "payments"
  ADD CONSTRAINT "payments_quote_id_fkey"
  FOREIGN KEY ("quote_id") REFERENCES "quotes"("id") ON DELETE SET NULL;
