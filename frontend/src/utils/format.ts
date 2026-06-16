export const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export const formatDate = (date: string): string =>
  new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

export const riskColor = (risk: string): string =>
  ({ low: '#1D9E75', medium: '#EF9F27', high: '#E24B4A' }[risk] || '#888');

export const statusColor = (status: string): string =>
  ({ approved:'#1D9E75', funded:'#378ADD', active:'#1D9E75', completed:'#5DCAA5',
     pending:'#EF9F27', rejected:'#E24B4A', defaulted:'#A32D2D' }[status] || '#888');
