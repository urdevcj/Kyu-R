import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const SUBJECTS = [
  'Basic Mathematics',
  'Algebra',
  'Geometry',
  'Pre-Calculus',
  'Calculus',
  'Statistics',
  'Probability',
  'Biology',
  'Chemistry',
  'Physics',
  'General Science',
  'Earth Science',
  'Geology',
  'Weather and Climate',
  'Astronomy',
  'Environmental Science',
  'Philippine History',
  'World History',
  'Geography',
  'Culture and Society',
  'Civics and Social Studies',
  'Araling Panlipunan',
  'Computer Fundamentals',
  'Programming',
  'Information Technology',
  'Digital Literacy',
  'Computing Concepts',
  'English Language Arts',
  'Filipino',
  'Edukasyon sa Pagpapakatao',
  'General Trivia',
  'Current Knowledge',
  'Arts and Literature',
  'Miscellaneous',
];

async function seedSubjects() {
  const { error } = await supabase
    .from('subjects')
    .upsert(
      SUBJECTS.map(name => ({ name, is_active: true })),
      { onConflict: 'name' }
    );

  if (error) {
    console.error('Failed to seed subjects:', error.message);
    process.exit(1);
  }

  console.log(`Seeded ${SUBJECTS.length} subjects successfully.`);
}

seedSubjects();