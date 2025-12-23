
import React from 'react';
import { APP_NAME, Icons } from '../constants';
import { useLocation, Link } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
  user?: any;
  onLogout?: () => void;
  hideNav?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, hideNav = false }) => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto bg-white shadow-[0_0_50px_rgba(0,0,0,0.05)] relative overflow-hidden">
      {!hideNav && (
        <header className="sticky top-0 z-50 glass-header px-5 py-4 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-indigo-600 to-indigo-500 p-2 rounded-xl text-white shadow-md shadow-indigo-100">
              <Icons.Store />
            </div>
            <h1 className="font-extrabold text-lg tracking-tight text-slate-900">{APP_NAME}</h1>
          </div>
          {user && (
            <button 
              onClick={onLogout}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50 text-slate-400 hover:text-red-500 transition-all border border-slate-100"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </button>
          )}
        </header>
      )}
      
      <main className="flex-1 overflow-y-auto pb-24">
        {children}
      </main>
      
      {user && !hideNav && (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-[380px] z-50">
          <div className="bg-slate-900/95 backdrop-blur-xl border border-white/10 flex justify-around p-3 rounded-2xl shadow-2xl">
             <Link 
               to="/dashboard" 
               className={`flex flex-col items-center gap-1 transition-all px-4 py-1 rounded-xl ${isActive('/dashboard') ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
             >
                <Icons.Dashboard />
                <span className="text-[10px] font-semibold uppercase tracking-wider">Stats</span>
             </Link>
             <Link 
               to="/products" 
               className={`flex flex-col items-center gap-1 transition-all px-4 py-1 rounded-xl ${isActive('/products') ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
             >
                <Icons.Package />
                <span className="text-[10px] font-semibold uppercase tracking-wider">Items</span>
             </Link>
             <Link 
               to={`/s/${user.store_slug}`} 
               target="_blank"
               className={`flex flex-col items-center gap-1 transition-all px-4 py-1 rounded-xl text-slate-500 hover:text-slate-300`}
             >
                <Icons.Share />
                <span className="text-[10px] font-semibold uppercase tracking-wider">Link</span>
             </Link>
          </div>
        </nav>
      )}
    </div>
  );
};
