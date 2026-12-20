#!/usr/bin/env node
/**
 * Seed script for Raunaq backend
 * Run with: node backend/seed.js
 * Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
import 'dotenv/config';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runMigration(filename) {
  const sql = readFileSync(join(__dirname, 'migrations', filename), 'utf-8');
  console.log(`Running migration: ${filename}`);
  
  const { error } = await supabase.rpc('exec_sql', { sql });
  
  if (error) {
    console.error(`Error running ${filename}:`, error.message);
    throw error;
  }
  
  console.log(`✓ ${filename} completed`);
}

async function main() {
  try {
    console.log('🌱 Starting Raunaq database seed...\n');
    
    // Run migrations in order
    await runMigration('001_initial_schema.sql');
    await runMigration('002_seed_data.sql');
    await runMigration('003_account_rls.sql');
    await runMigration('004_banner_url.sql');
    
    console.log('\n✅ Seed completed successfully!');
    console.log('📊 Inserted:');
    console.log('   - 8 organizers');
    console.log('   - 30 events (27 approved, 3 pending)');
    console.log('   - 3 private submissions');
    console.log('   - 8 organizer contacts');
    
  } catch (error) {
    console.error('\n❌ Seed failed:', error.message);
    process.exit(1);
  }
}

main();