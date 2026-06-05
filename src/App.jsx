import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar, { MobileNav } from './components/Sidebar';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import TransferPage from './pages/TransferPage';
import DepositPage from './pages/DepositPage';
import WithdrawPage from './pages/WithdrawPage';
import TransactionsPage from './pages/TransactionsPage';
import SavingsPage from './pages/SavingsPage';
import ProfilePage from './pages/ProfilePage';
import './index.css';

const PAGES = {
  dashboard:    Dashboard,
  transfer:     TransferPage,
  deposit:      DepositPage,
  withdraw:     WithdrawPage,
  transactions: TransactionsPage,
  savings:      SavingsPage,
  profile:      ProfilePage,
};

const AppShell = () => {
  const { user, loading } = useAuth();
  const [page, setPage] = useState('dashboard');

  if (loading) {
    return (
      <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
        background:'var(--forest)', flexDirection:'column', gap:16 }}>
        <div style={{ fontFamily:'var(--font-display)', fontSize:'2rem', color:'var(--gold-bright)', fontWeight:700 }}>
          NairaVault
        </div>
        <div style={{ width:36, height:36, border:'3px solid rgba(201,168,76,0.2)',
          borderTopColor:'var(--gold)', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
      </div>
    );
  }

  if (!user) {
    return <AuthPage onSuccess={() => setPage('dashboard')} />;
  }

  const PageComponent = PAGES[page] || Dashboard;

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'var(--cream)' }}>
      {/* Sidebar — desktop only */}
      <div className="hide-mobile" style={{ position:'sticky', top:0, height:'100vh', flexShrink:0 }}>
        <Sidebar current={page} navigate={setPage} />
      </div>

      {/* Main content */}
      <main style={{ flex:1, minWidth:0, overflowX:'hidden' }}>
        {/* Top bar */}
        <div style={{ position:'sticky', top:0, zIndex:50, background:'rgba(250,247,240,0.85)',
          backdropFilter:'blur(12px)', borderBottom:'1px solid var(--border)',
          padding:'12px 24px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontFamily:'var(--font-ui)', fontWeight:800, fontSize:'0.72rem',
              textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--text-muted)' }}>
              NairaVault
            </div>
            <div style={{ fontFamily:'var(--font-ui)', fontWeight:700, fontSize:'0.95rem',
              color:'var(--ink)', marginTop:1, textTransform:'capitalize' }}>
              {page}
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ width:36, height:36, borderRadius:'50%', background:'var(--forest)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.9rem',
              color:'var(--gold-bright)', cursor:'pointer' }}
              onClick={() => setPage('profile')}>
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
          </div>
        </div>

        {/* Page content */}
        <div style={{ padding:'28px 24px 100px', maxWidth:900, margin:'0 auto' }} key={page}>
          <PageComponent navigate={setPage} />
        </div>
      </main>

      {/* Mobile bottom nav */}
      <div className="hide-desktop">
        <MobileNav current={page} navigate={setPage} />
      </div>
    </div>
  );
};

const App = () => (
  <AuthProvider>
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          fontFamily:'var(--font-ui)', fontWeight:600, fontSize:'0.875rem',
          borderRadius:12, padding:'12px 16px',
          background:'var(--ink)', color:'white',
          boxShadow:'0 8px 32px rgba(10,46,26,0.2)',
        },
        success: {
          iconTheme: { primary:'#C9A84C', secondary:'white' },
          style: { background:'var(--forest)', color:'var(--gold-pale)' },
        },
        error: {
          iconTheme: { primary:'#e74c3c', secondary:'white' },
        },
      }}
    />
    <AppShell />
  </AuthProvider>
);

export default App;
