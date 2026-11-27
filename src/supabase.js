import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://xlmfxbsroxjqmwvwtqoh.supabase.co';

const supabasePublishableKey = 'sb_publishable_L-Z3g6RvVym4Ru9lPTwRyg_axf9t42P';

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);