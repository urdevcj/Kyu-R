import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const ROLES = ['Developer', 'Researcher', 'Teacher', 'Student'];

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