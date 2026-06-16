import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Doughnut, Bar } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import api from '../utils/api';
import { formatCurrency, formatDate, riskColor, statusColor } from '../utils/format';
import { DashboardStats, Loan } from '../types';

Chart.register(...registerables);

export default function Dashboard() {
  const { user }           = useAuth();
  const [stats, setStats]  = useState<DashboardStats>({});
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    try { const { data } = await api.get('/stats/dashboard'); setStats(data); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, []);
  useSocket({ 'loan:new': fetch, 'loan:updated': fetch, 'loan:funded': fetch });

  if (loading) return <div style={{ padding:40, color:'#94A3B8' }}>Loading dashboard...</div>;

  const statusData = {
    labels: (stats.byStatus || []).map(s => s.status),
    datasets: [{ data: (stats.byStatus || []).map(s => s.count), backgroundColor: ['#FCD34D','#34D399','#F87171','#60A5FA','#A78BFA','#FB923C'] }]
  };
  const riskData = {
    labels: ['Low Risk','Medium Risk','High Risk'],
    datasets: [{ data: ['low','medium','high'].map(r => stats.byRisk?.find(b => b.risk_level === r)?.count || 0), backgroundColor: ['#34D399','#FCD34D','#F87171'] }]
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        {user?.role === 'borrower' && <Link to="/apply" className="btn btn-primary">+ Apply for Loan</Link>}
      </div>

      {/* Metrics */}
      {user?.role === 'admin' && (
        <div className="metrics-grid">
          <div className="metric-card"><div className="metric-label">Total Loans</div><div className="metric-value">{stats.totalLoans ?? 0}</div><div className="metric-sub">All time</div></div>
          <div className="metric-card"><div className="metric-label">Total Volume</div><div className="metric-value" style={{fontSize:20}}>{formatCurrency(stats.totalVolume || 0)}</div><div className="metric-sub up">Disbursed</div></div>
          <div className="metric-card"><div className="metric-label">Pending Approvals</div><div className="metric-value" style={{color:'#D97706'}}>{stats.pendingApprovals ?? 0}</div><div className="metric-sub">Needs review</div></div>
          <div className="metric-card"><div className="metric-label">Total Users</div><div className="metric-value">{stats.totalUsers ?? 0}</div><div className="metric-sub">Registered</div></div>
        </div>
      )}
      {user?.role === 'borrower' && (
        <div className="metrics-grid">
          <div className="metric-card"><div className="metric-label">My Loans</div><div className="metric-value">{stats.myLoans ?? 0}</div></div>
          <div className="metric-card"><div className="metric-label">Total Borrowed</div><div className="metric-value" style={{fontSize:20}}>{formatCurrency(stats.totalBorrowed || 0)}</div></div>
          <div className="metric-card"><div className="metric-label">Active Loans</div><div className="metric-value" style={{color:'#16A34A'}}>{stats.activeLoans ?? 0}</div></div>
          <div className="metric-card"><div className="metric-label">Pending EMIs</div><div className="metric-value" style={{color:'#D97706'}}>{stats.pendingEMI ?? 0}</div><div className="metric-sub">{formatCurrency(stats.pendingEMIAmount || 0)} due</div></div>
        </div>
      )}
      {user?.role === 'lender' && (
        <div className="metrics-grid">
          <div className="metric-card"><div className="metric-label">Loans Funded</div><div className="metric-value">{stats.loansForunded ?? 0}</div></div>
          <div className="metric-card"><div className="metric-label">Total Lent</div><div className="metric-value" style={{fontSize:20}}>{formatCurrency(stats.totalLent || 0)}</div></div>
          <div className="metric-card"><div className="metric-label">Available Loans</div><div className="metric-value" style={{color:'#2563EB'}}>{stats.availableLoans ?? 0}</div><div className="metric-sub">Ready to fund</div></div>
        </div>
      )}

      {/* Charts (admin only) */}
      {user?.role === 'admin' && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
          <div className="card">
            <div className="card-title">Loans by Status</div>
            <div style={{ height:200 }}><Doughnut data={statusData} options={{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:'right', labels:{ font:{ size:11 } } } } }} /></div>
          </div>
          <div className="card">
            <div className="card-title">Risk Distribution</div>
            <div style={{ height:200 }}><Doughnut data={riskData} options={{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:'right', labels:{ font:{ size:11 } } } } }} /></div>
          </div>
        </div>
      )}

      {/* Recent loans */}
      <div className="card">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
          <div className="card-title" style={{ marginBottom:0 }}>Recent Loans</div>
          <Link to="/loans" style={{ fontSize:13, color:'#2563EB' }}>View all →</Link>
        </div>
        {(stats.recentLoans || []).length === 0 ? (
          <div className="empty-state"><div className="icon">📋</div><p>No loans yet</p></div>
        ) : (
          <table>
            <thead><tr><th>Borrower</th><th>Amount</th><th>Purpose</th><th>Risk</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {(stats.recentLoans || []).map((loan: Loan) => (
                <tr key={loan.id} style={{ cursor:'pointer' }} onClick={() => window.location.href = `/loans/${loan.id}`}>
                  <td style={{ fontWeight:500, color:'#0F172A' }}>{loan.borrower_name || 'N/A'}</td>
                  <td style={{ fontWeight:600 }}>{formatCurrency(loan.amount)}</td>
                  <td>{loan.purpose}</td>
                  <td><span className={`badge badge-${loan.risk_level}`}>{loan.risk_level}</span></td>
                  <td><span className={`badge badge-${loan.status}`}>{loan.status}</span></td>
                  <td style={{ color:'#94A3B8' }}>{formatDate(loan.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
