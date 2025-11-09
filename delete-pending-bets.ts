import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://btteqktyhnymeyccmognox.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseKey) {
  console.error('SUPABASE_SERVICE_ROLE_KEY not found in environment');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function deletePendingBets() {
  try {
    // Get count first
    const { count, error: countError } = await supabase
      .from('bets')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');

    if (countError) {
      console.error('Error counting pending bets:', countError);
      process.exit(1);
    }

    console.log(`Found ${count} pending bets to delete`);

    if (!count || count === 0) {
      console.log('No pending bets to delete');
      return;
    }

    // Delete all pending bets
    const { error } = await supabase
      .from('bets')
      .delete()
      .eq('status', 'pending');

    if (error) {
      console.error('Error deleting bets:', error);
      process.exit(1);
    }

    console.log(`Successfully deleted ${count} pending bets`);
  } catch (err) {
    console.error('Unexpected error:', err);
    process.exit(1);
  }
}

deletePendingBets();
