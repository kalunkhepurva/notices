'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function Home() {
  const [message, setMessage] = useState('Loading...');

  useEffect(() => {
    const fetchNotice = async () => {
      try {
        const { data, error } = await supabase
          .from('notices')
          .select('*');

        console.log("ALL DATA:", data);
        console.log("ERROR:", error);

        if (error) {
          setMessage('Error fetching data');
          return;
        }

        if (data && data.length > 0) {
          const latest = data[data.length - 1];
          setMessage(latest.message);
        } else {
          setMessage('No notices found');
        }
      } catch (err) {
        console.log("FETCH FAILED:", err);
        setMessage('Fetch failed');
      }
    };

    fetchNotice();
  }, []);

  return (
    <div className="h-screen flex items-center justify-center text-3xl font-bold">
      {message}
    </div>
  );
}