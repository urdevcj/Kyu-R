import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Panelist is a distinct access role used by Final Defense mode.
const ROLES = ['Developer', 'Researcher', 'Teacher', 'Student', 'Panelist'];

async function seedRoles() {
  const { error } = await supabase
    .from('roles')
    .upsert(
      ROLES.map(name => ({ name })),
      { onConflict: 'name' }
    );

  if (error) {
    console.error('Failed to seed roles:', error.message);
    process.exit(1);
  }

  console.log('Roles seeded successfully.');
}

seedRoles();
