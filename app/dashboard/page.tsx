'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';

type Notice = {
  id: number;
  message: string;
  created_at: string;
};

export default function Dashboard() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();

  const fetchNotices = async () => {
    const { data } = await supabase
      .from('notices')
      .select('*')
      .order('created_at', { ascending: false });

    setNotices(data || []);
  };

  useEffect(() => {
    fetchNotices();
    inputRef.current?.focus();

    const channel = supabase
      .channel('realtime-notices')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notices',
        },
        () => {
          fetchNotices();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const addNotice = async () => {
    if (!message.trim()) return;

    setLoading(true);
    await supabase.from('notices').insert([{ message }]);

    setMessage('');
    setLoading(false);
    showToast('Notice published 🚀');
  };

  const deleteNotice = async (id: number) => {
    await supabase.from('notices').delete().eq('id', id);
    showToast('Notice deleted ❌');
  };

  const getRelativeTime = (dateString: string) => {
    const now = new Date();
    const past = new Date(dateString);
    const diff = Math.floor((now.getTime() - past.getTime()) / 1000);

    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div className="min-h-screen flex bg-[#0B0F19] text-white">

      {/* Sidebar */}
      <aside className="w-64 bg-[#111827] border-r border-white/10 p-6 flex flex-col justify-between">
        <div>
          <h1 className="text-xl font-bold mb-10 text-cyan-400">
            ⚡ NoticeOS
          </h1>

          <nav className="space-y-3 text-sm">

            <Link href="/dashboard">
              <p className={pathname === '/dashboard'
                ? "text-cyan-400 font-medium"
                : "text-gray-400 hover:text-cyan-400 transition cursor-pointer"}>
                Dashboard
              </p>
            </Link>

            <Link href="/analytics">
              <p className={pathname === '/analytics'
                ? "text-cyan-400 font-medium"
                : "text-gray-400 hover:text-cyan-400 transition cursor-pointer"}>
                Analytics
              </p>
            </Link>

            <Link href="/settings">
              <p className={pathname === '/settings'
                ? "text-cyan-400 font-medium"
                : "text-gray-400 hover:text-cyan-400 transition cursor-pointer"}>
                Settings
              </p>
            </Link>

          </nav>
        </div>

        <div className="text-xs text-gray-500">
          System Status
          <div className="flex items-center gap-2 mt-2">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
            <span className="text-cyan-400">Live</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-10">

        {/* Header */}
        <div className="mb-10">
          <h2 className="text-3xl font-semibold">Dashboard</h2>
          <p className="text-gray-400 text-sm mt-1">
            Manage and broadcast notices in real-time
          </p>
        </div>

        {/* Input */}
        <div className="bg-[#111827] border border-white/10 rounded-xl p-6 mb-10 shadow-lg">
          <h3 className="text-lg mb-4 text-cyan-400">Create Notice</h3>

          <div className="flex gap-3">
            <input
              ref={inputRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addNotice()}
              placeholder="Type something important..."
              className="flex-1 px-4 py-2 bg-[#0B0F19] border border-white/10 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-400 placeholder-gray-500"
            />

            <button
              onClick={addNotice}
              disabled={loading}
              className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-black rounded-md font-semibold transition active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </div>

        {/* Notices */}
        <div className="space-y-4">
          {notices.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <p className="text-lg text-white">No notices yet</p>
              <p className="text-sm">Create your first notice 🚀</p>
            </div>
          ) : (
            notices.map((notice, index) => (
              <div
                key={notice.id}
                className={`p-5 rounded-xl border flex justify-between items-center transition 
                ${
                  index === 0
                    ? 'bg-cyan-500/10 border-cyan-400 shadow-md'
                    : 'bg-[#111827] border-white/10 hover:border-cyan-400'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-lg font-medium">
                      {notice.message}
                    </p>

                    {index === 0 && (
                      <span className="text-xs bg-cyan-400 text-black px-2 py-1 rounded font-medium">
                        Latest
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-gray-400 mt-1">
                    {getRelativeTime(notice.created_at)}
                  </p>
                </div>

                <button
                  onClick={() => deleteNotice(notice.id)}
                  className="text-sm px-3 py-1 bg-red-500 hover:bg-red-400 text-black rounded-md transition active:scale-95"
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>

        {/* Toast */}
        {toast && (
          <div className="fixed top-5 right-5 bg-[#111827] border border-cyan-400 px-4 py-2 rounded-lg shadow-lg text-sm text-cyan-400">
            {toast}
          </div>
        )}

      </main>
    </div>
  );
}