# OpenAI API Key Setup Guide

## ChatGPT Subscription vs OpenAI API

**Important:** A ChatGPT subscription (ChatGPT Plus) and OpenAI API are **separate services**.

- **ChatGPT Plus subscription**: Gives you access to the ChatGPT web interface with GPT-4
- **OpenAI API**: A separate service for developers to use OpenAI models in applications
- **They are NOT the same** - you need to set up API access separately

## Getting Your OpenAI API Key

### Step 1: Create/Login to OpenAI Account

1. Go to [OpenAI Platform](https://platform.openai.com)
2. Sign up or log in (you can use the same account as ChatGPT, but it's separate)

### Step 2: Add Payment Method (Required)

**Yes, you need to add a payment method**, even for the free tier:

1. Go to [Billing Settings](https://platform.openai.com/account/billing)
2. Click "Add payment method"
3. Add a credit card (required even for free credits)

### Step 3: Get Free Credits (If Available)

OpenAI sometimes offers:
- **Free trial credits** for new accounts (e.g., $5-10 in credits)
- Check your [Usage page](https://platform.openai.com/usage) to see available credits

### Step 4: Create API Key

1. Go to [API Keys page](https://platform.openai.com/api-keys)
2. Click **"Create new secret key"**
3. Give it a name (e.g., "PDF Chatbot")
4. **Copy the key immediately** - you won't be able to see it again!
5. Paste it into your `.env.local` file as `OPENAI_API_KEY`

## Pricing Information

### Current Pricing (as of 2024):

- **gpt-4o-mini** (recommended for this project):
  - Input: ~$0.15 per 1M tokens
  - Output: ~$0.60 per 1M tokens
  - Very affordable for most use cases

- **gpt-4o**:
  - Input: ~$2.50 per 1M tokens
  - Output: ~$10.00 per 1M tokens
  - More expensive but more capable

- **Embeddings** (text-embedding-3-small):
  - ~$0.02 per 1M tokens
  - Very cheap

### Cost Estimation for This Project

For a typical document chatbot:
- **Indexing a document**: ~$0.01-0.05 per document (one-time)
- **Each chat query**: ~$0.001-0.01 per query (depends on document size and response length)

**Example:** 
- Index 5 documents: ~$0.05-0.25 (one-time)
- 100 chat queries: ~$0.10-1.00

## Free Tier / Credits

### What's Available:

1. **New Account Credits**: 
   - OpenAI sometimes gives $5-10 in free credits to new accounts
   - Check your usage dashboard

2. **No Permanent Free Tier**: 
   - Unlike some services, OpenAI doesn't have a permanent free tier
   - You need to add payment method and pay for usage
   - However, costs are very low for small projects

### Setting Usage Limits

You can set spending limits to avoid unexpected charges:

1. Go to [Usage Limits](https://platform.openai.com/account/limits)
2. Set a **hard limit** (e.g., $10/month)
3. Set a **soft limit** with email alerts

## Adding API Key to Project

Once you have your API key:

1. Open `.env.local` file
2. Add:
   ```env
   OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxx
   ```
3. Save the file
4. Restart your dev server if running

## Testing Your API Key

You can test if your API key works:

```bash
# Test with curl (replace YOUR_KEY with your actual key)
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer YOUR_KEY"
```

Or just try running the indexing script - it will show an error if the key is invalid.

## Security Notes

- **Never commit your API key to git**
- Keep it in `.env.local` (which should be in `.gitignore`)
- If you accidentally commit it, **regenerate the key immediately** in OpenAI dashboard
- Use different keys for different projects
- Rotate keys periodically

## Troubleshooting

### "Insufficient quota" error:
- You've used up your free credits
- Add payment method and purchase credits
- Or wait for new free credits (if available)

### "Invalid API key" error:
- Check if key is copied correctly (no extra spaces)
- Make sure you're using the key from platform.openai.com (not ChatGPT)
- Regenerate the key if needed

### "Rate limit exceeded":
- You're making too many requests too quickly
- Add a small delay between requests
- Consider upgrading your tier if needed

## Alternative Options

If you want to avoid costs initially:

1. **Use a different model provider** (requires code changes):
   - Anthropic Claude API
   - Google Gemini API
   - Local models (Ollama, etc.)

2. **Start with very small documents** to minimize costs

3. **Set strict usage limits** to control spending

## Summary

- ✅ You can get an API key for free (with free credits)
- ⚠️ You need to add a payment method (even for free credits)
- 💰 Costs are very low for small projects (~$0.01-0.10 per day)
- 🔒 Set usage limits to avoid surprises
- 📊 Monitor usage in OpenAI dashboard

The good news: For a document chatbot with a few documents and moderate usage, costs are typically **under $10/month**, often much less.

