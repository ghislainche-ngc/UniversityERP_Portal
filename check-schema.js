const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')

// Read environment variables from .env.local
const envContent = fs.readFileSync('.env.local', 'utf8')
const envVars = {}
envContent.split('\n').forEach(line => {
  const [key, value] = line.split('=')
  if (key && value) {
    envVars[key.trim()] = value.trim()
  }
})

console.log('Environment variables found:')
console.log('URL:', envVars.NEXT_PUBLIC_SUPABASE_URL)
console.log('Anon Key:', envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Found' : 'Missing')

const supabase = createClient(
  envVars.NEXT_PUBLIC_SUPABASE_URL,
  envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

async function checkSchema() {
  try {
    console.log('Checking user_profiles table schema...')
    
    // Try to query the table directly to see what columns exist
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .limit(1)
    
    if (error) {
      console.error('Error querying user_profiles table:', error)
      console.log('This suggests the table may not exist or RLS policies are blocking access.')
      
      // Check if we can access any tables
      console.log('\nTrying to check if any tables exist...')
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('*')
        .limit(1)
      
      if (studentsError) {
        console.error('Students table error:', studentsError)
      } else {
        console.log('Students table accessible:', studentsData)
      }
    } else {
      console.log('Query successful! Data:')
      console.log(data)
      
      if (data && data.length > 0) {
        console.log('\nTable columns found:')
        console.log(Object.keys(data[0]))
      } else {
        console.log('Table exists but is empty. Let me try to insert a test record to see the expected structure.')
        
        // Try to insert with minimal data to see what columns are expected
        const { data: insertData, error: insertError } = await supabase
          .from('user_profiles')
          .insert({
            id: '00000000-0000-0000-0000-000000000000', // dummy UUID
            email: 'test@test.com',
            first_name: 'Test',
            last_name: 'User',
            role: 'student'
          })
          .select()
        
        if (insertError) {
          console.log('\nInsert error (this shows us what columns are missing or invalid):')
          console.error(insertError)
        } else {
          console.log('Insert successful:', insertData)
        }
      }
    }
    
  } catch (error) {
    console.error('Script error:', error)
  }
}

checkSchema()