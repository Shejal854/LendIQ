const nodemailer = require('nodemailer');

let transporter = null;
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT),
    secure: false, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

async function sendEmail(to, subject, html) {
  if (!transporter) { console.log('Email skipped (not configured)'); return; }
  try { await transporter.sendMail({ from: process.env.ALERT_FROM, to, subject, html }); }
  catch (e) { console.error('Email error:', e.message); }
}

async function sendLoanStatusEmail(to, name, loanId, amount, status) {
  const colors = { approved:'#1D9E75', rejected:'#E24B4A', funded:'#378ADD', completed:'#1D9E75' };
  const color = colors[status] || '#666';
  await sendEmail(to, `LendIQ — Loan #${loanId} ${status.toUpperCase()}`, `
    <div style="font-family:sans-serif;max-width:500px;margin:0 auto;border:1px solid #eee;border-radius:8px;overflow:hidden">
      <div style="background:${color};padding:16px 20px"><h2 style="color:#fff;margin:0">LendIQ — Loan Update</h2></div>
      <div style="padding:20px">
        <p>Hi <strong>${name}</strong>,</p>
        <p>Your loan <strong>#${loanId}</strong> for <strong>Rs.${Number(amount).toLocaleString()}</strong> has been <strong style="color:${color}">${status.toUpperCase()}</strong>.</p>
        <p style="color:#999;font-size:12px">Log in to LendIQ dashboard for details.</p>
      </div>
    </div>
  `);
}

module.exports = { sendEmail, sendLoanStatusEmail };
