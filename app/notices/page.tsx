'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function Notices() {
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    const fetchNotices = async () => {
      const { data } = await supabase
        .from('notices')
        .select('*');

      setNotices(data || []);
    };

    fetchNotices();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">All Notices</h1>

      {notices.map((notice: any) => (
        <div key={notice.id} className="border p-3 mb-2">
          {notice.message}
        </div>
      ))}
    </div>
  );
}