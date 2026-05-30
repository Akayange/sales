const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  multipleStatements: true,
});

// Initialize DB and tables
db.connect((err) => {
  if (err) return console.error("DB connection failed:", err);
  console.log("Connected to MySQL");

  db.query(
    `
    CREATE DATABASE IF NOT EXISTS SRMS;
    USE SRMS;

    CREATE TABLE IF NOT EXISTS Customer (
      customerNumber INT AUTO_INCREMENT PRIMARY KEY,
      firstName VARCHAR(50) NOT NULL,
      lastName VARCHAR(50) NOT NULL,
      telephone VARCHAR(20),
      address VARCHAR(100)
    );

    CREATE TABLE IF NOT EXISTS Product (
      productCode INT AUTO_INCREMENT PRIMARY KEY,
      productName VARCHAR(100) NOT NULL,
      quantitySold INT DEFAULT 0,
      unitPrice DECIMAL(10,2) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS User (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) NOT NULL UNIQUE,
      password VARCHAR(100) NOT NULL
    );

    INSERT IGNORE INTO User (username, password) VALUES ('admin', 'admin123');

    CREATE TABLE IF NOT EXISTS Sale (
      invoiceNumber INT AUTO_INCREMENT PRIMARY KEY,
      salesDate DATE NOT NULL,
      paymentMethod VARCHAR(30),
      totalAmountPaid DECIMAL(10,2),
      customerNumber INT,
      productCode INT,
      FOREIGN KEY (customerNumber) REFERENCES Customer(customerNumber) ON DELETE SET NULL,
      FOREIGN KEY (productCode) REFERENCES Product(productCode) ON DELETE SET NULL
    );
  `,
    (err) => {
      if (err) console.error("DB init error:", err);
      else console.log("SRMS database and tables ready");
      db.changeUser({ database: "SRMS" }, (err) => {
        if (err) console.error("Failed to switch DB:", err);
      });
    }
  );
});

// ─── AUTH ───────────────────────────────────────────────────
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  db.query(
    "SELECT * FROM User WHERE username=? AND password=?",
    [username, password],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      if (rows.length === 0) return res.status(401).json({ error: "Invalid username or password" });
      res.json({ message: "Login successful", username: rows[0].username });
    }
  );
});

// ─── DASHBOARD ──────────────────────────────────────────────
app.get("/api/dashboard", (_, res) => {
  db.query(
    `SELECT
      (SELECT COUNT(*) FROM Customer) AS totalCustomers,
      (SELECT COUNT(*) FROM Product) AS totalProducts,
      (SELECT COUNT(*) FROM Sale) AS totalSales,
      (SELECT IFNULL(SUM(totalAmountPaid),0) FROM Sale) AS totalRevenue,
      (SELECT IFNULL(SUM(totalAmountPaid),0) FROM Sale WHERE MONTH(salesDate)=MONTH(CURDATE()) AND YEAR(salesDate)=YEAR(CURDATE())) AS monthlyRevenue`,
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      db.query(
        `SELECT p.productName, SUM(s.totalAmountPaid) AS revenue
         FROM Sale s JOIN Product p ON s.productCode=p.productCode
         GROUP BY p.productCode ORDER BY revenue DESC LIMIT 5`,
        (err2, topProducts) => {
          if (err2) return res.status(500).json({ error: err2.message });
          db.query(
            `SELECT salesDate, SUM(totalAmountPaid) AS total
             FROM Sale WHERE salesDate >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
             GROUP BY salesDate ORDER BY salesDate ASC`,
            (err3, recentSales) => {
              if (err3) return res.status(500).json({ error: err3.message });
              res.json({ ...rows[0], topProducts, recentSales });
            }
          );
        }
      );
    }
  );
});

// ─── CUSTOMERS ───────────────────────────────────────────────
app.get("/api/customers", (_, res) => {
  db.query("SELECT * FROM Customer", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/api/customers", (req, res) => {
  const { firstName, lastName, telephone, address } = req.body;
  db.query(
    "INSERT INTO Customer (firstName, lastName, telephone, address) VALUES (?,?,?,?)",
    [firstName, lastName, telephone, address],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ customerNumber: result.insertId, ...req.body });
    }
  );
});

app.put("/api/customers/:id", (req, res) => {
  const { firstName, lastName, telephone, address } = req.body;
  db.query(
    "UPDATE Customer SET firstName=?, lastName=?, telephone=?, address=? WHERE customerNumber=?",
    [firstName, lastName, telephone, address, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Updated" });
    }
  );
});

app.delete("/api/customers/:id", (req, res) => {
  db.query(
    "DELETE FROM Customer WHERE customerNumber=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Deleted" });
    }
  );
});

// ─── PRODUCTS ────────────────────────────────────────────────
app.get("/api/products", (_, res) => {
  db.query("SELECT * FROM Product", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/api/products", (req, res) => {
  const { productName, quantitySold, unitPrice } = req.body;
  db.query(
    "INSERT INTO Product (productName, quantitySold, unitPrice) VALUES (?,?,?)",
    [productName, quantitySold, unitPrice],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ productCode: result.insertId, ...req.body });
    }
  );
});

app.put("/api/products/:id", (req, res) => {
  const { productName, quantitySold, unitPrice } = req.body;
  db.query(
    "UPDATE Product SET productName=?, quantitySold=?, unitPrice=? WHERE productCode=?",
    [productName, quantitySold, unitPrice, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Updated" });
    }
  );
});

app.delete("/api/products/:id", (req, res) => {
  db.query(
    "DELETE FROM Product WHERE productCode=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Deleted" });
    }
  );
});

// ─── SALES ───────────────────────────────────────────────────
app.get("/api/sales", (_, res) => {
  db.query(
    `SELECT s.*, CONCAT(c.firstName,' ',c.lastName) AS customerName, p.productName
     FROM Sale s
     LEFT JOIN Customer c ON s.customerNumber = c.customerNumber
     LEFT JOIN Product p ON s.productCode = p.productCode`,
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

app.post("/api/sales", (req, res) => {
  const { salesDate, paymentMethod, totalAmountPaid, customerNumber, productCode } = req.body;
  db.query(
    "INSERT INTO Sale (salesDate, paymentMethod, totalAmountPaid, customerNumber, productCode) VALUES (?,?,?,?,?)",
    [salesDate, paymentMethod, totalAmountPaid, customerNumber, productCode],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ invoiceNumber: result.insertId, ...req.body });
    }
  );
});

app.put("/api/sales/:id", (req, res) => {
  const { salesDate, paymentMethod, totalAmountPaid, customerNumber, productCode } = req.body;
  db.query(
    "UPDATE Sale SET salesDate=?, paymentMethod=?, totalAmountPaid=?, customerNumber=?, productCode=? WHERE invoiceNumber=?",
    [salesDate, paymentMethod, totalAmountPaid, customerNumber, productCode, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Updated" });
    }
  );
});

app.delete("/api/sales/:id", (req, res) => {
  db.query(
    "DELETE FROM Sale WHERE invoiceNumber=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Deleted" });
    }
  );
});

// ─── REPORTS ─────────────────────────────────────────────────
app.get("/api/reports/sales", (req, res) => {
  const { from, to, paymentMethod } = req.query;
  let where = "WHERE 1=1";
  const params = [];
  if (from) { where += " AND s.salesDate >= ?"; params.push(from); }
  if (to)   { where += " AND s.salesDate <= ?"; params.push(to); }
  if (paymentMethod) { where += " AND s.paymentMethod = ?"; params.push(paymentMethod); }

  db.query(
    `SELECT s.invoiceNumber, s.salesDate, s.paymentMethod, s.totalAmountPaid,
            CONCAT(c.firstName,' ',c.lastName) AS customerName, p.productName
     FROM Sale s
     LEFT JOIN Customer c ON s.customerNumber = c.customerNumber
     LEFT JOIN Product p ON s.productCode = p.productCode
     ${where} ORDER BY s.salesDate DESC`,
    params,
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      const total = rows.reduce((sum, r) => sum + Number(r.totalAmountPaid), 0);
      res.json({ rows, total });
    }
  );
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
