import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail]     = useState('');
  const [pass, setPass]       = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await login(email, pass); navigate('/'); }
    catch (err: any) { setError(err.response?.data?.error || 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.logo}>💰 LendIQ</div>
        <p style={S.sub}>Sign in to your account</p>
        <form onSubmit={handleSubmit}>
          <div style={S.field}><label style={S.label}>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoFocus placeholder="admin@lendiq.com" /></div>
          <div style={S.field}><label style={S.label}>Password</label><input type="password" value={pass} onChange={e=>setPass(e.target.value)} required placeholder="••••••••" /></div>
          {error && <p style={S.error}>{error}</p>}
          <button type="submit" style={S.btn} disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
        </form>
        <p style={S.footer}>Don't have an account? <Link to="/register" style={{ color:'#2563EB' }}>Register</Link></p>
        <div style={S.demo}>
          <p style={{ fontSize:11, color:'#94A3B8', marginBottom:6, fontWeight:600 }}>DEMO ACCOUNTS</p>
          <p style={{ fontSize:12, color:'#64748B' }}>Admin: admin@lendiq.com / admin123</p>
          <p style={{ fontSize:12, color:'#64748B' }}>Borrower: borrower@lendiq.com / test123</p>
          <p style={{ fontSize:12, color:'#64748B' }}>Lender: lender@lendiq.com / test123</p>
        </div>
      </div>
    </div>
  );
}

const S: Record<string,React.CSSProperties> = {
  page:  { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#F8FAFC' },
  card:  { background:'#fff', border:'1px solid #E2E8F0', borderRadius:16, padding:'32px 28px', width:'100%', maxWidth:400, boxShadow:'0 4px 24px rgba(0,0,0,0.08)' },
  logo:  { fontSize:22, fontWeight:700, color:'#2563EB', marginBottom:6 },
  sub:   { fontSize:14, color:'#64748B', marginBottom:24 },
  field: { marginBottom:14 },
  label: { display:'block', fontSize:13, fontWeight:500, color:'#475569', marginBottom:5 },
  error: { fontSize:12, color:'#DC2626', background:'#FEF2F2', padding:'8px 12px', borderRadius:6, marginBottom:12 },
  btn:   { width:'100%', padding:'11px', background:'#2563EB', color:'#fff', border:'none', borderRadius:8, fontSize:14, fontWeight:600, marginTop:4 },
  footer:{ fontSize:13, color:'#64748B', textAlign:'center', marginTop:16 },
  demo:  { marginTop:20, padding:12, background:'#F8FAFC', borderRadius:8, border:'1px solid #E2E8F0' }
};
