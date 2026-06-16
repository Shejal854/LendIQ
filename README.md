# LendIQ 💰

An AI-powered Peer-to-Peer lending platform where borrowers apply for loans, lenders fund them, and an ML model automatically scores credit risk before approval.

## Tech Stack
- Frontend: React.js + TypeScript + Tailwind CSS
- Backend: Node.js + Express.js
- Database: MySQL + MongoDB
- ML: Python + Flask + scikit-learn
- Auth: JWT + bcrypt
- Real-time: Socket.io
- Alerts: Nodemailer

## Quick Start

### 1. MySQL Setup
Create database and run schema:
```bash
mysql -u root -p -e "CREATE DATABASE lendiq;"
mysql -u root -p lendiq < backend/config/schema.sql
```

### 2. Backend
```bash
cd backend && npm install && cp .env.example .env && npm run dev
```

### 3. ML Service
```bash
cd ml && pip install -r requirements.txt && python app.py
```

### 4. Frontend
```bash
cd frontend && npm install && npm start
```

## Default Logins
- Admin: admin@lendiq.com / admin123
- Test Borrower: borrower@lendiq.com / test123
- Test Lender: lender@lendiq.com / test123
