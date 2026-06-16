import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { formatCurrency, formatDate } from '../utils/format';
import { Loan, Repayment } from '../types';

export default function LoanDetail() {
  const { id }           = useParams<{ id: string }>();
  const { user }         = useAuth();
  const navigate         = useNavigate();
  const [loan, setLoan]  = useState<Loan & { repayments?: Repayment[], borrower_email?: string, credit_score?: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying]   = useState<number | null>(null);

  const fetch = async () => {
    const { data } = await api.get(`/loans/${id}`);
    setLoan(data); setLoading(false);
  };
  useEffect(() => { fetch(); }, [id]);

  const pay = async (repaymentId: number, amount: number) => {
    setPaying(repaymentId);
    try { await api.post(`/loans/${id}/repay/${repaymentId}`, { amount }); await fetch(); }
    catch (e: any) { alert(e.response?.data?.error || 'Failed'); }
    finally { setPaying(null); }
  };

  if (loading) return <div style={{ padding:40, color:'#94A3B8' }}>Loading...</div>;
  if (!loan) return <div style={{ padding:40 }}>Loan not found</div>;

  const paidCount = loan.repayments?.filter(r => r.status === 'paid').length || 0;
  const totalCount = loan.repayments?.length || 0;
  const progress = totalCount > 0 ? (paidCount / totalCount) * 100 : 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <button onClick={() => navigate(-1)} style={{ fontSize:13, color:'#2563EB', background:'none', border:'none', marginBottom:6, cursor:'pointer' }}>← Back</button>
          <h1 className="page-title">Loan #{loan.id}</h1>
        </div>
        <span className={`badge badge-${loan.status}`} style={{ fontSize:13, padding:'6px 14px' }}>{loan.status}</span>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16 }}>
        <div>
          <div className="card">
            <div className="card-title">Loan Details</div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              {[['Amount', formatCurrency(loan.amount)],['Purpose', loan.purpose],['Tenure', `${loan.tenure_months} months`],['Monthly EMI', formatCurrency(loan.emi)],['Interest Rate', `${loan.interest_rate}%`],['Applied On', formatDate(loan.created_at)]].map(([k,v]) => (
                <div key={k} style={{ padding:'10px 12px', background:'#F8FAFC', borderRadius:8 }}>
                  <div style={{ fontSize:11, color:'#94A3B8', marginBottom:3 }}>{k}</div>
                  <div style={{ fontWeight:600, fontSize:14 }}>{v}</div>
                </div>
              ))}
            </div>
            {loan.description && <p style={{ marginTop:12, fontSize:13, color:'#64748B', padding:'10px 12px', background:'#F8FAFC', borderRadius:8 }}>{loan.description}</p>}
          </div>

          {/* Repayment schedule */}
          {(loan.repayments || []).length > 0 && (
            <div className="card">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
                <div className="card-title" style={{ marginBottom:0 }}>Repayment Schedule</div>
                <span style={{ fontSize:12, color:'#64748B' }}>{paidCount}/{totalCount} paid</span>
              </div>
              <div style={{ background:'#F1F5F9', borderRadius:8, height:8, marginBottom:14 }}>
                <div style={{ width:`${progress}%`, height:'100%', background:'#16A34A', borderRadius:8, transition:'width .3s' }} />
              </div>
              <table>
                <thead><tr><th>#</th><th>Amount</th><th>Due Date</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {loan.repayments!.map(r => (
                    <tr key={r.id}>
                      <td style={{ color:'#94A3B8' }}>{r.installment_no}</td>
                      <td style={{ fontWeight:600 }}>{formatCurrency(r.amount)}</td>
                      <td>{formatDate(r.due_date)}</td>
                      <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                      <td>
                        {user?.role === 'borrower' && r.status === 'pending' && (
                          <button onClick={() => pay(r.id, r.amount)} disabled={paying === r.id} style={{ fontSize:11, padding:'3px 10px', background:'#EFF6FF', color:'#2563EB', border:'1px solid #BFDBFE', borderRadius:4, cursor:'pointer' }}>
                            {paying === r.id ? 'Paying...' : 'Pay'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div>
          <div className="card">
            <div className="card-title">AI Credit Score</div>
            <div style={{ textAlign:'center', padding:'12px 0' }}>
              <div style={{ fontSize:48, fontWeight:800, color: loan.risk_level === 'low' ? '#16A34A' : loan.risk_level === 'medium' ? '#D97706' : '#DC2626' }}>
                {loan.ml_score != null ? (loan.ml_score * 100).toFixed(0) : '—'}
              </div>
              <div style={{ fontSize:12, color:'#94A3B8', marginBottom:8 }}>ML Risk Score</div>
              <span className={`badge badge-${loan.risk_level}`} style={{ fontSize:13 }}>{loan.risk_level} risk</span>
            </div>
          </div>
          {loan.credit_score && (
            <div className="card">
              <div className="card-title">Borrower Info</div>
              <div><div style={{ fontSize:11, color:'#94A3B8' }}>Credit Score</div><div style={{ fontSize:22, fontWeight:700 }}>{loan.credit_score}</div></div>
              <div style={{ marginTop:8 }}><div style={{ fontSize:11, color:'#94A3B8' }}>Email</div><div style={{ fontSize:13 }}>{loan.borrower_email}</div></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
