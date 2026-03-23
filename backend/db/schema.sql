
-- CREATE TABLE IF NOT EXISTS customers (
--     id INTEGER PRIMARY KEY AUTOINCREMENT,
--     name TEXT NOT NULL,
--     email TEXT,
--     customer_id INTEGER,
--     phone TEXT,
--     address TEXT,
--     created_at DATETIME DEFAULT CURRENT_TIMESTAMP
--   );

-- CREATE TABLE IF NOT EXISTS products (
--   id INTEGER PRIMARY KEY AUTOINCREMENT,
--   name TEXT NOT NULL,
--   price REAL NOT NULL,
--   gst_percent REAL DEFAULT 18,
--   stock INTEGER DEFAULT 0,
--   is_active INTEGER DEFAULT 1, 
--   created_at DATETIME DEFAULT CURRENT_TIMESTAMP
-- );


 
-- CREATE TABLE IF NOT EXISTS invoices (
--   id INTEGER PRIMARY KEY AUTOINCREMENT,
--   invoice_no TEXT UNIQUE,
--   customer_id INTEGER,
--   customer_name TEXT,
--   subtotal REAL,
--   cgst REAL DEFAULT 0,
--   sgst REAL DEFAULT 0,
--   gst REAL,
--   total REAL,
--   phone TEXT,
--   address TEXT,
--   round_off REAL DEFAULT 0,
--   status TEXT DEFAULT 'PAID',
--   gst_enabled INTEGER DEFAULT 1,
--   is_deleted INTEGER DEFAULT 0,
--   created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
--   updated_at DATETIME
-- );



-- CREATE TABLE IF NOT EXISTS invoice_items (
--   id INTEGER PRIMARY KEY AUTOINCREMENT,
--   invoice_id INTEGER,
--   product_id INTEGER NOT NULL,
--   product_name TEXT,
--   qty INTEGER,
--   price REAL,
--   gst_percent REAL DEFAULT 0,
--   cgst REAL DEFAULT 0,
--   sgst REAL DEFAULT 0,
--   total REAL,

--   FOREIGN KEY (invoice_id) REFERENCES invoices(id),
--   FOREIGN KEY (product_id) REFERENCES products(id)
-- );


-- CREATE TABLE IF NOT EXISTS settings (
--   id INTEGER PRIMARY KEY CHECK (id = 1),
--   company_name TEXT NOT NULL,
--   address TEXT,
--   mobile TEXT,
--   gst_number TEXT,
--   gst_enabled INTEGER DEFAULT 1,
--   logo TEXT,
  
--   -- 🆕 Ye do lines add karni hain
--   is_activated INTEGER DEFAULT 0,
--   license_key TEXT
-- );

-- -- INSERT OR IGNORE INTO settings (
-- --   id,
-- --   company_name,
-- --   gst_enabled
-- -- )
-- -- VALUES (
-- --   1,
-- --   'My Company',
-- --   1
-- -- );


-- CREATE TABLE IF NOT EXISTS users (
--   id INTEGER PRIMARY KEY AUTOINCREMENT,
--   username TEXT UNIQUE,
--   password_hash TEXT,
--   role TEXT DEFAULT 'staff'
-- );



-- -- SELECT 
-- --   c.id,
-- --   c.name,
-- --   c.phone,
-- --   c.email,
-- --   COUNT(i.id) AS invoice_count
-- -- FROM customers c
-- -- LEFT JOIN invoices i 
-- --   ON c.id = i.customer_id
-- --   AND i.is_deleted = 0
-- -- GROUP BY c.id
-- -- ORDER BY c.created_at DESC;


-- -- SELECT SUM(total)
-- -- FROM invoices
-- -- WHERE DATE(created_at) = DATE('now')
-- -- AND is_deleted = 0;

-- -- SELECT 
-- --   strftime('%m-%Y', created_at) AS month,
-- --   SUM(total) AS total
-- -- FROM invoices
-- -- WHERE is_deleted = 0
-- -- GROUP BY month;



-- -- SELECT *
-- -- FROM products
-- -- WHERE stock <= 5;

-- -- SELECT * FROM products
-- -- WHERE is_active = 1
-- -- ORDER BY created_at DESC;





-- CREATE TABLE IF NOT EXISTS stock_movements (
--   id INTEGER PRIMARY KEY AUTOINCREMENT,
--   product_id INTEGER,
--   change INTEGER,
--   reason TEXT,
--   reference_id INTEGER,
--   created_at DATETIME DEFAULT CURRENT_TIMESTAMP
-- );



-- schema.sql

CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    customer_id INTEGER,
    phone TEXT,
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    gst_percent REAL DEFAULT 18,
    stock INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1, 
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_no TEXT UNIQUE,
    customer_id INTEGER,
    customer_name TEXT,
    subtotal REAL,
    cgst REAL DEFAULT 0,
    sgst REAL DEFAULT 0,
    gst REAL,
    total REAL,
    phone TEXT,
    address TEXT,
    round_off REAL DEFAULT 0,
    status TEXT DEFAULT 'PAID',
    gst_enabled INTEGER DEFAULT 1,
    is_deleted INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME
);

CREATE TABLE IF NOT EXISTS invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER,
    product_id INTEGER NOT NULL,
    product_name TEXT,
    qty INTEGER,
    price REAL,
    gst_percent REAL DEFAULT 0,
    cgst REAL DEFAULT 0,
    sgst REAL DEFAULT 0,
    total REAL,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    company_name TEXT NOT NULL,
    address TEXT,
    mobile TEXT,
    gst_number TEXT,
    gst_enabled INTEGER DEFAULT 1,
    logo TEXT,
    is_activated INTEGER DEFAULT 0, -- Activation Status
    license_key TEXT               -- Saved License Key
);

-- Default Row for Settings (Very Important)
INSERT OR IGNORE INTO settings (id, company_name, gst_enabled, is_activated)
VALUES (1, 'My Company', 1, 0);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password_hash TEXT,
    role TEXT DEFAULT 'staff'
);

CREATE TABLE IF NOT EXISTS stock_movements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    change INTEGER,
    reason TEXT,
    reference_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
