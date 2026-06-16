const router = require('express').Router();
const { pool } = require('../config/mysql');
const { Log, Notification } = require('../models/Log');
const { auth, role } = require('../middleware/auth');

// GET dashboard stats
router.get('/dashboard', auth, async (req, res) => {
  try {
    let data = {};
    if (req.user.role === 'admin') {
      const [[totalLoans]] = await pool.query('SELECT COUNT(*) as count, SUM(amount) as volume FROM loans');
      const [[pending]] = await pool.query('SELECT COUNT(*) as count FROM loans WHERE status = "pending"');
      const [[users]] = await pool.query('SELECT COUNT(*) as count FROM users');
      const [byStatus] = await pool.query('SELECT status, COUNT(*) as count FROM loans GROUP BY status');
      const [byRisk] = await pool.query('SELECT risk_level, COUNT(*) as count FROM loans GROUP BY risk_level');
      const [recent] = await pool.query('SELECT l.*, u.name as borrower_name FROM loans l JOIN users u ON l.borrower_id = u.id ORDER BY l.created_at DESC LIMIT 5');
      data = { totalLoans: totalLoans.count, totalVolume: totalLoans.volume, pendingApprovals: pending.count, totalUsers: users.count, byStatus, byRisk, recentLoans: recent };
    } else if (req.user.role === 'borrower') {
      const [[myLoans]] = await pool.query('SELECT COUNT(*) as count, SUM(amount) as total FROM loans WHERE borrower_id = ?', [req.user.id]);
      const [[activeLoans]] = await pool.query('SELECT COUNT(*) as count FROM loans WHERE borrower_id = ? AND status IN ("active","funded")', [req.user.id]);
      const [[pendingEMI]] = await pool.query('SELECT COUNT(*) as count, SUM(amount) as total FROM repayments WHERE borrower_id = ? AND status = "pending"', [req.user.id]);
      const [myLoansList] = await pool.query('SELECT * FROM loans WHERE borrower_id = ? ORDER BY created_at DESC LIMIT 5', [req.user.id]);
      data = { myLoans: myLoans.count, totalBorrowed: myLoans.total, activeLoans: activeLoans.count, pendingEMI: pendingEMI.count, pendingEMIAmount: pendingEMI.total, recentLoans: myLoansList };
    } else if (req.user.role === 'lender') {
      const [[funded]] = await pool.query('SELECT COUNT(*) as count, SUM(amount) as total FROM loan_funding WHERE lender_id = ?', [req.user.id]);
      const [[available]] = await pool.query('SELECT COUNT(*) as count FROM loans WHERE status = "approved"');
      const [myFunding] = await pool.query('SELECT lf.*, l.purpose, l.tenure_months, u.name as borrower_name FROM loan_funding lf JOIN loans l ON lf.loan_id = l.id JOIN users u ON l.borrower_id = u.id WHERE lf.lender_id = ? ORDER BY lf.funded_at DESC LIMIT 5', [req.user.id]);
      data = { loansForunded: funded.count, totalLent: funded.total, availableLoans: available.count, myFunding };
    }
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET notifications
router.get('/notifications', auth, async (req, res) => {
  const notifs = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(20);
  res.json(notifs);
});

// PATCH mark notification read
router.patch('/notifications/:id/read', auth, async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { read: true });
  res.json({ message: 'Marked as read' });
});

// GET activity logs (admin)
router.get('/logs', auth, role('admin'), async (req, res) => {
  const logs = await Log.find().sort({ timestamp: -1 }).limit(50);
  res.json(logs);
});

// GET users (admin)
router.get('/users', auth, role('admin'), async (req, res) => {
  const [users] = await pool.query('SELECT id, name, email, role, credit_score, total_borrowed, total_lent, created_at FROM users ORDER BY created_at DESC');
  res.json(users);
});

module.exports = router;
