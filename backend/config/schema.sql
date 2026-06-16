-- LendIQ MySQL Schema

CREATE DATABASE IF NOT EXISTS lendiq;
USE lendiq;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('borrower', 'lender', 'admin') DEFAULT 'borrower',
  phone VARCHAR(20),
  credit_score INT DEFAULT 600,
  total_borrowed DECIMAL(12,2) DEFAULT 0,
  total_lent DECIMAL(12,2) DEFAULT 0,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Loan applications
CREATE TABLE IF NOT EXISTS loans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  borrower_id INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  purpose VARCHAR(255) NOT NULL,
  tenure_months INT NOT NULL,
  interest_rate DECIMAL(5,2),
  emi DECIMAL(12,2),
  status ENUM('pending','approved','rejected','funded','active','completed','defaulted') DEFAULT 'pending',
  risk_level ENUM('low','medium','high') DEFAULT 'medium',
  ml_score DECIMAL(5,4),
  description TEXT,
  funded_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (borrower_id) REFERENCES users(id)
);

-- Loan funding by lenders
CREATE TABLE IF NOT EXISTS loan_funding (
  id INT AUTO_INCREMENT PRIMARY KEY,
  loan_id INT NOT NULL,
  lender_id INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  funded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (loan_id) REFERENCES loans(id),
  FOREIGN KEY (lender_id) REFERENCES users(id)
);

-- Repayment schedule
CREATE TABLE IF NOT EXISTS repayments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  loan_id INT NOT NULL,
  borrower_id INT NOT NULL,
  installment_no INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  due_date DATE NOT NULL,
  paid_date DATE NULL,
  status ENUM('pending','paid','overdue') DEFAULT 'pending',
  FOREIGN KEY (loan_id) REFERENCES loans(id),
  FOREIGN KEY (borrower_id) REFERENCES users(id)
);

-- Transactions
CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type ENUM('loan_funded','repayment','withdrawal','deposit') NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  description VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Seed admin user (password: admin123)
INSERT IGNORE INTO users (name, email, password, role, is_verified) VALUES
('Admin', 'admin@lendiq.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQyCgCM.aEYz1X/h3K2k.H/Ge', 'admin', TRUE),
('Test Borrower', 'borrower@lendiq.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQyCgCM.aEYz1X/h3K2k.H/Ge', 'borrower', TRUE),
('Test Lender', 'lender@lendiq.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQyCgCM.aEYz1X/h3K2k.H/Ge', 'lender', TRUE);
