-- 2026-12-04: «فاتورتي» عبر واتساب (البند 136، الجزء 2): بيانات المنشأة ورقم الفاتورة، وسجل الفواتير بأرقامها وحدها.
-- لا يُحفظ هنا اسم العميل ولا عنوانه ولا البنود: المسودة تُمحى عند الإصدار أو الإلغاء.
CREATE TABLE IF NOT EXISTS fatoorati_sellers (
  phone TEXT PRIMARY KEY,
  name TEXT,
  addr TEXT,
  trn TEXT,
  state TEXT DEFAULT 'name',       -- name | addr | trn | ready | buyer | baddr | confirm | off
  draft TEXT,                      -- JSON: الفاتورة قيد الإعداد حتى تصدر أو تُلغى
  inv_year INTEGER,                -- سنة آخر رقم صدر (INV-<السنة>-0001 يبدأ مع كل سنة)
  inv_seq INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS fatoorati_invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phone TEXT NOT NULL,
  no TEXT NOT NULL,
  date TEXT NOT NULL,
  items INTEGER,
  net REAL,
  vat REAL,
  total REAL,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_fatoorati_no ON fatoorati_invoices(phone, no);
