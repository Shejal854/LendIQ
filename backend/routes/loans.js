const router = require('express').Router();
const axios = require('axios');
const { pool } = require('../config/mysql');
const { Log, Notification } = require('../models/Log');
const { auth, role } = require('../middleware/auth');
const { sendLoanStatusEmail } = require('../utils/emailService');

// Calculate EMI
function calcEMI(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  if (r === 0) return principal / months;
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

// GET all loans (filtered by role)
router.get('/', auth, async (req, res) => {
  try {
    let query, params = [];
    if (req.user.role === 'borrower') {
      query = 'SELECT l.*, u.name as borrower_name FROM loans l JOIN users u ON l.borrower_id = u.id WHERE l.borrower_id = ? ORDER BY l.created_at DESC';
      params = [req.user.id];
    } else if (req.user.role === 'lender') {
      query = 'SELECT l.*, u.name as borrower_name FROM loans l JOIN users u ON l.borrower_id = u.id WHERE l.status IN ("approved","funded","active","completed") ORDER BY l.created_at DESC';
    } else {
      query = 'SELECT l.*, u.name as borrower_name FROM loans l JOIN users u ON l.borrower_id = u.id ORDER BY l.created_at DESC';
    }
    const [loans] = await pool.query(query, params);
    res.json(loans);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET single loan
router.get('/:id', auth, async (req, res) => {
  try {
    const [loans] = await pool.query('SELECT l.*, u.name as borrower_name, u.email as borrower_email, u.credit_score FROM loans l JOIN users u ON l.borrower_id = u.id WHERE l.id = ?', [req.params.id]);
    if (!loans.length) return res.status(404).json({ error: 'Loan not found' });
    const [repayments] = await pool.query('SELECT * FROM repayments WHERE loan_id = ? ORDER BY installment_no', [req.params.id]);
    const [funding] = await pool.query('SELECT lf.*, u.name as lender_name FROM loan_funding lf JOIN users u ON lf.lender_id = u.id WHERE lf.loan_id = ?', [req.params.id]);
    res.json({ ...loans[0], repayments, funding });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST apply for loan (borrower)
router.post('/', auth, role('borrower'), async (req, res) => {
  try {
    const { amount, purpose, tenure_months, description } = req.body;
    // Get ML credit score
    const [userRows] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    const user = userRows[0];
    let mlScore = 0.5, riskLevel = 'medium', interestRate = 14;
    try {
      const mlRes = await axios.post(`${process.env.ML_SERVICE_URL}/predict`, {
        amount, tenure_months, credit_score: user.credit_score,
        total_borrowed: user.total_borrowed, income_estimate: amount * 3
      }, { timeout: 3000 });
      mlScore = mlRes.data.risk_score;
      riskLevel = mlRes.data.risk_level;
      interestRate = mlRes.data.interest_rate;
    } catch { console.log('ML service unavailable, using defaults'); }

    const emi = calcEMI(amount, interestRate, tenure_months);
    const [result] = await pool.query(
      'INSERT INTO loans (borrower_id, amount, purpose, tenure_months, interest_rate, emi, ml_score, risk_level, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, amount, purpose, tenure_months, interestRate, emi.toFixed(2), mlScore, riskLevel, description]
    );
    await Log.create({ userId: req.user.id, action: 'LOAN_APPLY', entity: 'loan', entityId: result.insertId, details: { amount, purpose } });
    await Notification.create({ userId: req.user.id, title: 'Loan Application Submitted', message: `Your loan application for Rs.${amount} is under review.`, type: 'info' });
    req.io.emit('loan:new', { id: result.insertId, amount, purpose, riskLevel });
    res.status(201).json({ id: result.insertId, emi: emi.toFixed(2), interestRate, riskLevel, mlScore });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PATCH approve/reject (admin)
router.patch('/:id/status', auth, role('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const [loans] = await pool.query('SELECT l.*, u.email, u.name FROM loans l JOIN users u ON l.borrower_id = u.id WHERE l.id = ?', [req.params.id]);
    if (!loans.length) return res.status(404).json({ error: 'Loan not found' });
    await pool.query('UPDATE loans SET status = ? WHERE id = ?', [status, req.params.id]);

    // Generate repayment schedule on approval
    if (status === 'approved') {
      const loan = loans[0];
      const schedules = [];
      for (let i = 1; i <= loan.tenure_months; i++) {
        const dueDate = new Date();
        dueDate.setMonth(dueDate.getMonth() + i);
        schedules.push([loan.id, loan.borrower_id, i, loan.emi, dueDate.toISOString().split('T')[0]]);
      }
      await pool.query('INSERT INTO repayments (loan_id, borrower_id, installment_no, amount, due_date) VALUES ?', [schedules]);
    }

    await sendLoanStatusEmail(loans[0].email, loans[0].name, req.params.id, loans[0].amount, status);
    await Notification.create({ userId: loans[0].borrower_id, title: `Loan ${status}`, message: `Your loan #${req.params.id} has been ${status}.`, type: status === 'approved' ? 'success' : 'error' });
    req.io.emit('loan:updated', { id: Number(req.params.id), status });
    res.json({ message: `Loan ${status} successfully` });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST fund a loan (lender)
router.post('/:id/fund', auth, role('lender'), async (req, res) => {
  try {
    const { amount } = req.body;
    const [loans] = await pool.query('SELECT * FROM loans WHERE id = ? AND status = "approved"', [req.params.id]);
    if (!loans.length) return res.status(404).json({ error: 'Loan not available for funding' });
    await pool.query('INSERT INTO loan_funding (loan_id, lender_id, amount) VALUES (?, ?, ?)', [req.params.id, req.user.id, amount]);
    await pool.query('UPDATE loans SET status = "funded", funded_at = NOW() WHERE id = ?', [req.params.id]);
    await pool.query('UPDATE users SET total_lent = total_lent + ? WHERE id = ?', [amount, req.user.id]);
    await pool.query('UPDATE users SET total_borrowed = total_borrowed + ?, status = "active" WHERE id = ?', [loans[0].amount, loans[0].borrower_id]);
    await pool.query('INSERT INTO transactions (user_id, type, amount, description) VALUES (?, ?, ?, ?)', [req.user.id, 'loan_funded', amount, `Funded loan #${req.params.id}`]);
    await Notification.create({ userId: loans[0].borrower_id, title: 'Loan Funded!', message: `Your loan #${req.params.id} has been funded by a lender.`, type: 'success' });
    req.io.emit('loan:funded', { id: Number(req.params.id) });
    res.json({ message: 'Loan funded successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST repay installment
router.post('/:id/repay/:installmentId', auth, role('borrower'), async (req, res) => {
  try {
    await pool.query('UPDATE repayments SET status = "paid", paid_date = CURDATE() WHERE id = ? AND loan_id = ?', [req.params.installmentId, req.params.id]);
    await pool.query('INSERT INTO transactions (user_id, type, amount, description) VALUES (?, ?, ?, ?)', [req.user.id, 'repayment', req.body.amount, `Repayment for loan #${req.params.id}`]);
    const [pending] = await pool.query('SELECT COUNT(*) as cnt FROM repayments WHERE loan_id = ? AND status = "pending"', [req.params.id]);
    if (pending[0].cnt === 0) await pool.query('UPDATE loans SET status = "completed" WHERE id = ?', [req.params.id]);
    req.io.emit('repayment:made', { loanId: Number(req.params.id) });
    res.json({ message: 'Repayment recorded' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
