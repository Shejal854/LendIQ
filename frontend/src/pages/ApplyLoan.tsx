import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { formatCurrency } from '../utils/format';

const PURPOSES = ['Home Renovation','Medical Emergency','Education','Business Expansion','Vehicle Purchase','Debt Consolidation','Wedding','Travel','Electronics','Other'];

export default function ApplyLoan() {
  const [form, setForm] = useState({ amount:'', purpose:'', tenure_months:'12', description:'' });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const navigate = useNavigate();

  const calcEMI = () => {
    const p = Number(form.amount), r = 14/12/100, n = Number(form.tenure_months);
    if (!p || !n) return 0;
    return (p * r * Math.pow(1+r,n)) / (Math.pow(1+r,n)-1);
  };
  const emi = calcEMI();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const { data } = await api.post('/loans', { ...form, amount: Number(form.amount), tenure_months: Number(form.tenure_months) });
      setResult(data);
    } catch (err: any) { setError(err.response?.data?.error || 'Application failed'); }
    finally { setLoading(false); }
  };

  if (result) return (
    <div style={{ maxWidth:500, margin:'0 auto' }}>
      <div className="card" style={{ textAlign:'center', padding:32 }}>
        <div style={{ fontSize:48, marginBottom:12 }}>{result.riskLevel === 'low' ? '✅' : result.riskLevel === 'medium' ? '⚠️' : '⛔'}</div>
        <h2 style={{ fontSize:20, fontWeight:700, marginBottom:8 }}>Application Submitted!</h2>
        <p style={{ color:'#64748B', marginBottom:20 }}>Your loan application is under review by our admin team.</p>
        <div style={{ background:'#F8FAFC', borderRadius:8, padding:16, marginBottom:20, textAlign:'left' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            {[['Monthly EMI', formatCurrency(result.emi)],['Interest Rate', `${result.interestRate}%`],['Risk Level', result.riskLevel.toUpperCase()],['ML Score', result.mlScore?.toFixed(3) || 'N/A']].map(([k,v]) => (
              <div key={k}><div style={{ fontSize:11, color:'#94A3B8', marginBottom:2 }}>{k}</div><div style={{ fontWeight:600 }}>{v}</div></div>
            ))}
          </div>
        </div>
        <button className="btn btn-primary" style={{ width:'100%' }} onClick={() => navigate('/loans')}>View My Loans</button>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth:600, margin:'0 auto' }}>
      <div className="page-header"><h1 className="page-title">Apply for a Loan</h1></div>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Loan Amount (₹)</label>
              <input type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="50000" min="5000" max="1000000" required />
            </div>
            <div className="form-group">
              <label className="form-label">Tenure (months)</label>
              <select value={form.tenure_months} onChange={e=>setForm({...form,tenure_months:e.target.value})}>
                {[6,12,18,24,36,48,60].map(m => <option key={m} value={m}>{m} months</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Purpose</label>
            <select value={form.purpose} onChange={e=>setForm({...form,purpose:e.target.value})} required>
              <option value="">Select purpose</option>
              {PURPOSES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Description (optional)</label>
            <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={3} placeholder="Tell lenders why you need this loan..." style={{ resize:'vertical' }} />
          </div>

          {/* EMI Preview */}
          {emi > 0 && (
            <div style={{ background:'#EFF6FF', border:'1px solid #BFDBFE', borderRadius:8, padding:14, marginBottom:16 }}>
              <p style={{ fontSize:12, color:'#1D4ED8', fontWeight:600, marginBottom:6 }}>📊 Estimated EMI Preview (at ~14% rate)</p>
              <div style={{ display:'flex', gap:20 }}>
                <div><div style={{ fontSize:11, color:'#64748B' }}>Monthly EMI</div><div style={{ fontSize:18, fontWeight:700, color:'#1D4ED8' }}>{formatCurrency(emi)}</div></div>
                <div><div style={{ fontSize:11, color:'#64748B' }}>Total Payable</div><div style={{ fontSize:18, fontWeight:700 }}>{formatCurrency(emi * Number(form.tenure_months))}</div></div>
                <div><div style={{ fontSize:11, color:'#64748B' }}>Interest</div><div style={{ fontSize:18, fontWeight:700, color:'#D97706' }}>{formatCurrency((emi * Number(form.tenure_months)) - Number(form.amount))}</div></div>
              </div>
              <p style={{ fontSize:11, color:'#64748B', marginTop:8 }}>⚡ Actual rate determined by AI credit scoring after submission</p>
            </div>
          )}

          {error && <p style={{ fontSize:13, color:'#DC2626', background:'#FEF2F2', padding:'8px 12px', borderRadius:6, marginBottom:12 }}>{error}</p>}
          <button type="submit" className="btn btn-primary" style={{ width:'100%' }} disabled={loading}>
            {loading ? '🤖 AI scoring your application...' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
}
