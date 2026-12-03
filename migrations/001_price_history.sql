-- Price history for all products across all tracked AU retailers.
-- offer_id: the numeric id from offers.json (stable across exports).
-- product_slug: denormalised for direct query without a join.
-- date: Sydney-day ISO string 'YYYY-MM-DD' (one row per offer per day).
-- price_aud: the lowest price recorded for this offer on this day.
CREATE TABLE IF NOT EXISTS price_history (
  offer_id     INTEGER NOT NULL,
  product_slug TEXT    NOT NULL,
  date         TEXT    NOT NULL,
  price_aud    REAL    NOT NULL,
  PRIMARY KEY (offer_id, date)
);

CREATE INDEX IF NOT EXISTS idx_product_date
  ON price_history (product_slug, date DESC);
