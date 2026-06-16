import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import api from '../utils/api';
import { formatCurrency, formatDate } from '../utils/format';
import { Loan } from '../types';

export default function Loans() {
  const { user }           = useAuth();
  const [loans, setLoans]  = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);

  const fetch = async () => {
    const { data } = await api.get('/loans');
    setLoans(data); setLoading(false);
  };
  useEffect(() => { fetch(); }, []);
  useSocket({ 'loan:new': fetch, 'loan:updated': fetch, 'loan:funded': fetch });

  const updateStatus = async (id: number, status: string) => {
    setUpdating(id);
    try { await api.patch(`/loans/${id}/status`, { status }); await fetch(); }
    catch (e: any) { alert(e.response?.data?.error || 'Failed'); }
    finally { setUpdating(null); }
  };

  const fundLoan = async (id: number, amount: number) => {
    try { await api.post(`/loans/${id}/fund`, { amount }); await fetch(); alert('Loan funded!'); }
    catch (e: any) { alert(e.response?.data?.error || 'Failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{user?.role === 'borrower' ? 'My Loans' : user?.role === 'lender' ? 'Available Loans' : 'All Loans'}</h1>
        {user?.role === 'borrower' && <Link to="/apply" className="btn btn-primary">+ Apply</Link>}
      </div>
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {loading ? <p style={{ padding:20, color:'#94A3B8' }}>Loading...</p> : loans.length === 0 ? (
          <div className="empty-state"><div className="icon">📋</div><p>No loans found</p></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th><th>Amount</th><th>Purpose</th><th>Tenure</th>
                <th>EMI</th><th>Rate</th><th>Risk</th><th>Status</th>
                {user?.role !== 'borrower' && <th>Borrower</th>}
                <th>Date</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loans.map(loan => (
                <tr key={loan.id}>
                  <td style={{ fontFamily:'monospace', color:'#94A3B8' }}>#{loan.id}</td>
                  <td style={{ fontWeight:600 }}>{formatCurrency(loan.amount)}</td>
                  <td>{loan.purpose}</td>
                  <td>{loan.tenure_months}m</td>
                  <td style={{ fontFamily:'monospace' }}>{formatCurrency(loan.emi)}</td>
                  <td>{loan.interest_rate}%</td>
                  <td><span className={`badge badge-${loan.risk_level}`}>{loan.risk_level}</span></td>
                  <td><span className={`badge badge-${loan.status}`}>{loan.status}</span></td>
                  {user?.role !== 'borrower' && <td>{loan.borrower_name}</td>}
                  <td style={{ color:'#94A3B8', fontSize:12 }}>{formatDate(loan.created_at)}</td>
                  <td>
                    <div style={{ display:'flex', gap:6 }}>
                      <Link to={`/loans/${loan.id}`} style={{ fontSize:12, color:'#2563EB', textDecoration:'none' }}>View</Link>
                      {user?.role === 'admin' && loan.status === 'pending' && (
                        <>
                          <button onClick={() => updateStatus(loan.id, 'approved')} disabled={updating === loan.id} style={{ fontSize:11, padding:'2px 8px', background:'#F0FDF4', color:'#16A34A', border:'1px solid #BBF7D0', borderRadius:4, cursor:'pointer' }}>Approve</button>
                          <button onClick={() => updateStatus(loan.id, 'rejected')} disabled={updating === loan.id} style={{ fontSize:11, padding:'2px 8px', background:'#FEF2F2', color:'#DC2626', border:'1px solid #FECACA', borderRadius:4, cursor:'pointer' }}>Reject</button>
                        </>
                      )}
                      {user?.role === 'lender' && loan.status === 'approved' && (
                        <button onClick={() => fundLoan(loan.id, loan.amount)} style={{ fontSize:11, padding:'2px 8px', background:'#EFF6FF', color:'#2563EB', border:'1px solid #BFDBFE', borderRadius:4, cursor:'pointer' }}>Fund</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
