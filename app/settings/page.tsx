'use client';

import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function Settings() {
  const [name, setName] = useState('Admin');
  const [theme, setTheme] = useState('dark');
  const [loading, setLoading] = useState(false);

  const clearAllNotices = async () => {
    const confirmDelete = confirm('Delete ALL notices?');
    if (!confirmDelete) return;

    setLoading(true);

    await supabase.from('notices').delete().neq('id', 0);

    setLoading(false);
    alert('All notices deleted');
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white p-10">

      <h1 className="text-3xl font-semibold mb-10">Settings</h1>

      {/* Profile */}
      <div className="bg-[#111827] border border-white/10 p-6 rounded-xl mb-8">
        <h2 className="text-lg text-cyan-400 mb-4">Profile</h2>

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="px-4 py-2 bg-[#0B0F19] border border-white/10 rounded-md w-full"
        />

        <p className="text-sm text-gray-400 mt-2">
          Your display name in dashboard
        </p>
      </div>

      {/* Theme */}
      <div className="bg-[#111827] border border-white/10 p-6 rounded-xl mb-8">
        <h2 className="text-lg text-cyan-400 mb-4">Theme</h2>

        <div className="flex gap-4">
          <button
            onClick={() => setTheme('dark')}
            className={`px-4 py-2 rounded-md ${
              theme === 'dark'
                ? 'bg-cyan-500 text-black'
                : 'bg-white/10'
            }`}
          >
            Dark
          </button>

          <button
            onClick={() => setTheme('light')}
            className={`px-4 py-2 rounded-md ${
              theme === 'light'
                ? 'bg-cyan-500 text-black'
                : 'bg-white/10'
            }`}
          >
            Light
          </button>
        </div>

        <p className="text-sm text-gray-400 mt-2">
          (UI toggle demo — can expand later)
        </p>
      </div>

      {/* Danger Zone */}
      <div className="bg-[#111827] border border-red-500/30 p-6 rounded-xl mb-8">
        <h2 className="text-lg text-red-400 mb-4">Danger Zone</h2>

        <button
          onClick={clearAllNotices}
          disabled={loading}
          className="px-4 py-2 bg-red-500 hover:bg-red-400 text-black rounded-md"
        >
          {loading ? 'Deleting...' : 'Delete All Notices'}
        </button>

        <p className="text-sm text-gray-400 mt-2">
          This action cannot be undone
        </p>
      </div>

      {/* System Info */}
      <div className="bg-[#111827] border border-white/10 p-6 rounded-xl">
        <h2 className="text-lg text-cyan-400 mb-4">System Info</h2>

        <div className="text-sm text-gray-300 space-y-2">
          <p>Frontend: Next.js</p>
          <p>Database: Supabase</p>
          <p>Status: 🟢 Online</p>
        </div>
      </div>

    </div>
  );
}