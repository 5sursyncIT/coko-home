-- AlterTable
ALTER TABLE "products"
  ADD COLUMN "sku" TEXT,
  ADD COLUMN "origin_country" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "products_sku_key" ON "products"("sku");

-- CreateIndex
CREATE INDEX "products_origin_country_is_published_idx" ON "products"("origin_country", "is_published");
