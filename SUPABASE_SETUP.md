# Supabase Setup Guide

## Finding Your Supabase Keys

### Step 1: Go to Your Supabase Project

1. Log in to [Supabase Dashboard](https://app.supabase.com)
2. Select your project (or create a new one)

### Step 2: Navigate to Project Settings

1. Click on the **Settings** icon (gear icon) in the left sidebar
2. Click on **API** in the settings menu

### Step 3: Find Your Keys

You'll see several keys on the API settings page:

#### **SUPABASE_URL**
- Located at the top under **"Project URL"**
- Format: `https://xxxxxxxxxxxxx.supabase.co`
- Copy this value

#### **SUPABASE_PUBLISHABLE_KEY** (Publishable API Key)
- Located under **"Publishable and secret API keys"** section
- Look for the key labeled **"publishable"**
- Format: Starts with `sb_publishable_...`
- This is safe to expose in client-side code
- Replaces the legacy "anon" key
- Copy this value

#### **SUPABASE_SECRET_KEY** ⚠️ SECRET
- Located under **"Publishable and secret API keys"** section
- Look for the key labeled **"secret"**
- Format: Starts with `sb_secret_...`
- **⚠️ WARNING: This key has full database access!**
- **NEVER expose this in client-side code**
- **Only use in server-side code (API routes, server components)**
- Replaces the legacy "service_role" key
- Copy this value

> **Important:** Supabase now uses **"publishable"** and **"secret"** keys instead of the legacy "anon" and "service_role" keys. The code supports both for backward compatibility, but you should use the new keys.

> **Can't find the keys?** Make sure you're looking under **"Publishable and secret API keys"** (not the legacy "anon, service_role API keys" section).

### Step 4: Add to Your Environment Variables

Add these to your `.env.local` file:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_PUBLISHABLE_KEY=your-publishable-key-here
SUPABASE_SECRET_KEY=your-secret-key-here
```

## Visual Guide

```
Supabase Dashboard
├── Settings (gear icon)
    └── API
        ├── Project URL → SUPABASE_URL
        └── Publishable and secret API keys
            ├── publishable → SUPABASE_PUBLISHABLE_KEY
            └── secret → SUPABASE_SECRET_KEY ⚠️
```

## Security Notes

- **SUPABASE_SECRET_KEY**: 
  - Bypasses Row Level Security (RLS)
  - Has full database access
  - Only use in server-side code
  - Never commit to git
  - Never expose in client-side JavaScript
  - Replaces legacy `SUPABASE_SERVICE_ROLE_KEY`

- **SUPABASE_PUBLISHABLE_KEY**:
  - Respects Row Level Security
  - Safe for client-side use (if needed)
  - Can be exposed in public code
  - Replaces legacy `SUPABASE_ANON_KEY`

## Setting Up the Database

After getting your keys:

1. Go to **SQL Editor** in Supabase dashboard
2. Copy the contents of `prisma-or-sql/schema.sql`
3. Paste and run it in the SQL Editor
4. This will create:
   - `documents` table
   - `document_chunks` table
   - Vector search RPC function
   - Required indexes

## Testing the Connection

Once you've added the keys to `.env.local`, you can test by running:

```bash
npm run index-doc -- --path=test.pdf --title="Test"
```

If the connection works, the document will be indexed successfully.

