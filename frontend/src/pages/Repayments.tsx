import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { formatCurrency, formatDate } from '../utils/format';
import { Loan, Repayment } from '../types';

export default function Repayments() {
  const [loans, setLoans]     = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/loans').then(r => { setLoans(r.data); setLoading(false); });
  }, []);

  const activeLoans = loans.filter(l => ['funded','active'].includes(l.status));

  return (
    <div>
      <div className="page-header"><h1 className="page-title">Repayments</h1></div>
      {loading ? <p style={{ color:'#94A3B8' }}>Loading...</p> : activeLoans.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="icon">✅</div><p>No active loans with pending repayments</p><Link to="/loans" style={{ color:'#2563EB', fontSize:13 }}>View all loans →</Link></div></div>
      ) : activeLoans.map(loan => (
        <div key={loan.id} className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
            <div>
              <div style={{ fontWeight:600 }}>Loan #{loan.id} — {loan.purpose}</div>
              <div style={{ fontSize:12, color:'#94A3B8' }}>{formatCurrency(loan.amount)} · {loan.tenure_months} months · {loan.interest_rate}%</div>
            </div>
            <Link to={`/loans/${loan.id}`} style={{ fontSize:13, color:'#2563EB' }}>View details →</Link>
          </div>
          {(loan.repayments || []).length > 0 ? (
            <table>
              <thead><tr><th>Installment</th><th>Amount</th><th>Due Date</th><th>Paid On</th><th>Status</th></tr></thead>
              <tbody>
                {loan.repayments!.slice(0,5).map(r => (
                  <tr key={r.id}>
                    <td>EMI #{r.installment_no}</td>
                    <td style={{ fontWeight:600 }}>{formatCurrency(r.amount)}</td>
                    <td>{formatDate(r.due_date)}</td>
                    <td style={{ color:'#94A3B8' }}>{r.paid_date ? formatDate(r.paid_date) : '—'}</td>
                    <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p style={{ color:'#94A3B8', fontSize:13 }}>Repayment schedule not generated yet</p>}
        </div>
      ))}
    </div>
  );
}
