import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from './Layout';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="relative h-full">
      <Layout />
      <button
        onClick={handleLogout}
        className="fixed bottom-5 left-4 z-50 flex items-center gap-2 px-4 py-2 rounded-full
          bg-surface-card border border-outline-variant text-error font-label text-label-md
          hover:bg-error-container transition-colors cb-card-shadow"
      >
        <span className="material-symbols-outlined text-title-md">logout</span> Logout
      </button>
    </div>
  );
}
