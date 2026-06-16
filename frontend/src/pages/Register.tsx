import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';

export default function Register() {
  const [form, setForm]       = useState({ name:'', email:'', password:'', role:'borrower', phone:'' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const navigate              = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      localStorage.setItem('token', data.token);
      navigate('/');
    } catch (err: any) { setError(err.response?.data?.error || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.logo}>💰 LendIQ</div>
        <p style={S.sub}>Create your account</p>
        <form onSubmit={handleSubmit}>
          <div style={S.field}><label style={S.label}>Full Name</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required placeholder="John Doe" /></div>
          <div style={S.field}><label style={S.label}>Email</label><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required placeholder="john@example.com" /></div>
          <div style={S.field}><label style={S.label}>Phone</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+91 9876543210" /></div>
          <div style={S.field}><label style={S.label}>Password</label><input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required placeholder="Min 6 characters" /></div>
          <div style={S.field}>
            <label style={S.label}>I want to</label>
            <select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
              <option value="borrower">Borrow Money</option>
              <option value="lender">Lend Money</option>
            </select>
          </div>
          {error && <p style={S.error}>{error}</p>}
          <button type="submit" style={S.btn} disabled={loading}>{loading ? 'Creating account...' : 'Create account'}</button>
        </form>
        <p style={S.footer}>Already have an account? <Link to="/login" style={{ color:'#2563EB' }}>Sign in</Link></p>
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
  footer:{ fontSize:13, color:'#64748B', textAlign:'center', marginTop:16 }
};
