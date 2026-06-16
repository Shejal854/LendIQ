import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { formatCurrency, formatDate } from '../utils/format';

export default function AdminUsers() {
  const [users, setUsers]     = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stats/users').then(r => { setUsers(r.data); setLoading(false); });
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Manage Users</h1>
        <span style={{ fontSize:13, color:'#94A3B8' }}>{users.length} total users</span>
      </div>
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {loading ? <p style={{ padding:20, color:'#94A3B8' }}>Loading...</p> : (
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Credit Score</th><th>Total Borrowed</th><th>Total Lent</th><th>Joined</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight:600, color:'#0F172A' }}>{u.name}</td>
                  <td style={{ color:'#64748B' }}>{u.email}</td>
                  <td><span style={{ padding:'2px 8px', borderRadius:20, fontSize:11, fontWeight:600, background: u.role==='admin'?'#F3E8FF':u.role==='lender'?'#F0FDF4':'#EFF6FF', color: u.role==='admin'?'#7C3AED':u.role==='lender'?'#16A34A':'#2563EB' }}>{u.role}</span></td>
                  <td style={{ fontFamily:'monospace' }}>{u.credit_score}</td>
                  <td>{formatCurrency(u.total_borrowed || 0)}</td>
                  <td>{formatCurrency(u.total_lent || 0)}</td>
                  <td style={{ color:'#94A3B8', fontSize:12 }}>{formatDate(u.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
