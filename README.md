# SRMS - Sales Record Management System

## Stack
- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express (single `server.js`)
- **Database**: MySQL (auto-creates `SRMS` DB and tables on startup)

## ERD Summary
```
Customer (customerNumber PK, firstName, lastName, telephone, address)
    |
    | 1 ──── M
    |
  Sale (invoiceNumber PK, salesDate, paymentMethod, totalAmountPaid,
        customerNumber FK → Customer, productCode FK → Product)
    |
    | M ──── 1
    |
Product (productCode PK, productName, quantitySold, unitPrice)
```
- A **Customer** can have many **Sales**
- A **Product** can appear in many **Sales**
- A **Sale** belongs to one Customer and one Product

## Setup & Run

### 1. Configure MySQL
Edit `backend/.env`:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
PORT=5000
```

### 2. Start Backend
```bash
cd backend
npm install
npm start
```
> The server auto-creates the `SRMS` database and all tables.

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173
