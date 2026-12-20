import { supabase } from './supabase'

async function testConnection() {
  const { data, error } = await supabase
    .from('greetings')
    .select('id')
    .limit(1)

  if (error) {
    console.error('Supabase connection failed:', error.message)
    return
  }

  console.log('Supabase connection successful!', data)
}

testConnection()