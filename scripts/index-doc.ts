#!/usr/bin/env node

/**
 * CLI script to index a PDF document into Supabase.
 * 
 * Usage:
 *   npm run index-doc -- --path=./documents/example.pdf --title="Example Document"
 *   npm run index-doc -- --path=./documents/example.pdf --title="Example Document" --slug=example-doc
 * 
 * Or with tsx:
 *   npx tsx scripts/index-doc.ts --path=./documents/example.pdf --title="Example Document"
 */

import { readFileSync } from 'fs';
import { resolve } from 'path';
import { parsePdf } from '../lib/pdf/parsePdf';
import { splitTextIntoChunks } from '../lib/rag/chunking';
import { embedTexts } from '../lib/rag/embeddings';
import { supabaseAdmin } from '../lib/supabase';

interface CliArgs {
  path?: string;
  title?: string;
  slug?: string;
}

/**
 * Parses command line arguments.
 */
function parseArgs(): CliArgs {
  const args: CliArgs = {};
  
  process.argv.slice(2).forEach(arg => {
    if (arg.startsWith('--path=')) {
      args.path = arg.split('=')[1];
    } else if (arg.startsWith('--title=')) {
      args.title = arg.split('=')[1];
    } else if (arg.startsWith('--slug=')) {
      args.slug = arg.split('=')[1];
    }
  });

  return args;
}

/**
 * Main indexing function.
 */
async function indexDocument() {
  const args = parseArgs();
  const isMockMode = process.env.MOCK_MODE === 'true';

  // Validate required arguments
  if (!args.path) {
    console.error('❌ Error: --path is required');
    console.log('Usage: npm run index-doc -- --path=./file.pdf --title="Document Title"');
    process.exit(1);
  }

  if (!args.title) {
    console.error('❌ Error: --title is required');
    console.log('Usage: npm run index-doc -- --path=./file.pdf --title="Document Title"');
    process.exit(1);
  }

  // Validate environment variables
  if (!isMockMode && !process.env.OPENAI_API_KEY) {
    console.error('❌ Error: OPENAI_API_KEY environment variable is not set');
    process.exit(1);
  }

  // Check for Supabase URL
  if (!process.env.SUPABASE_URL) {
    console.error('❌ Error: SUPABASE_URL environment variable is not set');
    console.error('Find it in: Supabase Dashboard > Settings > API > Project URL');
    process.exit(1);
  }

  // Check for secret key (supports both new and legacy names)
  const hasSecretKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!hasSecretKey) {
    console.error('❌ Error: Supabase secret key is not set');
    console.error('Required: SUPABASE_SECRET_KEY (or legacy SUPABASE_SERVICE_ROLE_KEY)');
    console.error('Find it in: Supabase Dashboard > Settings > API > "Publishable and secret API keys" > Secret key');
    console.error('');
    console.error('Note: Supabase now uses "publishable" and "secret" keys instead of legacy "anon" and "service_role" keys.');
    process.exit(1);
  }

  try {
    if (isMockMode) {
      console.log('🧪 MOCK_MODE enabled: using deterministic mock embeddings');
    }

    console.log('📄 Reading PDF file...');
    const filePath = resolve(process.cwd(), args.path);
    const pdfBuffer = readFileSync(filePath);
    console.log(`✅ Read ${pdfBuffer.length} bytes from ${filePath}`);

    console.log('🔍 Parsing PDF...');
    const text = await parsePdf(pdfBuffer);
    console.log(`✅ Extracted ${text.length} characters of text`);

    if (text.trim().length === 0) {
      console.error('❌ Error: PDF appears to be empty or contains no extractable text');
      process.exit(1);
    }

    console.log('✂️  Chunking text...');
    const chunks = splitTextIntoChunks(text);
    console.log(`✅ Created ${chunks.length} chunks`);

    if (chunks.length === 0) {
      console.error('❌ Error: No chunks created from text');
      process.exit(1);
    }

    console.log('🧮 Creating embeddings...');
    const embeddings = await embedTexts(chunks);
    console.log(`✅ Created ${embeddings.length} embeddings`);

    console.log('💾 Saving to Supabase...');
    
    // Insert document record
    const { data: document, error: docError } = await supabaseAdmin
      .from('documents')
      .insert({
        title: args.title,
        slug: args.slug || null,
      })
      .select()
      .single();

    if (docError) {
      throw new Error(`Failed to insert document: ${docError.message}`);
    }

    console.log(`✅ Created document record: ${document.id}`);

    // Insert chunks with embeddings
    const chunksToInsert = chunks.map((content, index) => ({
      document_id: document.id,
      chunk_index: index,
      content,
      embedding: embeddings[index],
    }));

    const { error: chunksError } = await supabaseAdmin
      .from('document_chunks')
      .insert(chunksToInsert);

    if (chunksError) {
      throw new Error(`Failed to insert chunks: ${chunksError.message}`);
    }

    console.log(`✅ Inserted ${chunksToInsert.length} chunks`);
    console.log('\n🎉 Document indexed successfully!');
    console.log(`   Document ID: ${document.id}`);
    console.log(`   Title: ${args.title}`);
    console.log(`   Chunks: ${chunks.length}`);
    
  } catch (error) {
    console.error('❌ Error indexing document:');
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

// Run the script
indexDocument();

