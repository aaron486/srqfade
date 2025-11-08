import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('Missing required environment variables');
}

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function cleanupUsers() {
  try {
    console.log('🔍 Finding user with email aaron@fadebet.co...');
    
    // Find the user with email aaron@fadebet.co
    const { data: targetUser, error: findError } = await supabaseAdmin.auth.admin.listUsers();
    
    if (findError) {
      console.error('❌ Error listing users:', findError);
      return;
    }

    const aaronUser = targetUser.users.find(u => u.email === 'aaron@fadebet.co');
    
    if (!aaronUser) {
      console.log('⚠️  User aaron@fadebet.co not found. No users will be deleted.');
      return;
    }

    console.log(`✅ Found aaron@fadebet.co with user_id: ${aaronUser.id}`);
    
    // Get all users except Aaron
    const usersToDelete = targetUser.users.filter(u => u.email !== 'aaron@fadebet.co');
    
    console.log(`📊 Total users: ${targetUser.users.length}`);
    console.log(`🗑️  Users to delete: ${usersToDelete.length}`);
    
    if (usersToDelete.length === 0) {
      console.log('✅ No users to delete. Database is already clean.');
      return;
    }

    // Delete associated data first (bets, profiles)
    for (const user of usersToDelete) {
      console.log(`🗑️  Deleting data for user: ${user.email || user.id}`);
      
      // Delete bets
      const { error: betsError } = await supabaseAdmin
        .from('bets')
        .delete()
        .eq('user_id', user.id);
      
      if (betsError) {
        console.error(`❌ Error deleting bets for ${user.id}:`, betsError);
      }
      
      // Delete profile
      const { error: profileError } = await supabaseAdmin
        .from('profiles')
        .delete()
        .eq('user_id', user.id);
      
      if (profileError) {
        console.error(`❌ Error deleting profile for ${user.id}:`, profileError);
      }
      
      // Delete from auth.users
      const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(user.id);
      
      if (deleteError) {
        console.error(`❌ Error deleting user ${user.id}:`, deleteError);
      } else {
        console.log(`✅ Successfully deleted user: ${user.email || user.id}`);
      }
    }
    
    console.log('🎉 Cleanup complete! Only aaron@fadebet.co remains.');
    
  } catch (error) {
    console.error('❌ Unexpected error during cleanup:', error);
  }
}

cleanupUsers();
