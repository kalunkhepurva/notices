import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// create supabase client (server-side)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('notices')
      .select('message')
      .order('created_at', { ascending: false })
      .limit(1);

    if (error) {
      return NextResponse.json(
        { message: "Error fetching data" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: data?.[0]?.message || "No notices available"
    });

  } catch (err) {
    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}