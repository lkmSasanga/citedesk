# Testing Without API Keys

You can test most of the UI and components without OpenAI API keys! Here's what you can test:

## ✅ What You CAN Test Without API Keys

### 1. **UI Components & Layout**
- ✅ Chat interface renders correctly
- ✅ Header with logo and app name
- ✅ Message input field
- ✅ Send button
- ✅ Footer
- ✅ Responsive design
- ✅ Dark mode (if configured)
- ✅ Branding (colors, logo, welcome message)

### 2. **UI Interactions**
- ✅ Typing in the input field
- ✅ Auto-resizing textarea
- ✅ Enter key to submit (Shift+Enter for new line)
- ✅ Button states (disabled when loading/empty)
- ✅ Loading indicators

### 3. **Error Handling**
- ✅ Error messages display when API key is missing
- ✅ Helpful error messages with tips

### 4. **Authentication (if enabled)**
- ✅ Password form renders
- ✅ Auth guard works
- ✅ Cookie-based authentication

### 5. **Configuration**
- ✅ APP_CONFIG values display correctly
- ✅ Logo shows (if present)
- ✅ Welcome message displays
- ✅ App name in header

## ❌ What You CANNOT Test Without API Keys

- ❌ Actual chat responses
- ❌ Document indexing (requires OpenAI for embeddings)
- ❌ RAG query functionality
- ❌ Streaming responses

## 🚀 How to Test Locally

### Step 1: Start the Dev Server

```bash
npm run dev
```

The server should start even without API keys!

### Step 2: Open the App

Go to [http://localhost:3000](http://localhost:3000)

You should see:
- ✅ The chat interface loads
- ✅ Welcome message displays
- ✅ Input field is ready
- ✅ Logo and branding show correctly

### Step 3: Try Sending a Message

1. Type a message in the input field
2. Click "Send" or press Enter
3. You'll see an error message (expected!)
4. The error should say: "OpenAI API key is not configured"

### Step 4: Test UI Features

- ✅ Type multiple lines (Shift+Enter)
- ✅ See the textarea auto-resize
- ✅ Try submitting empty message (button should be disabled)
- ✅ Check responsive design (resize browser window)
- ✅ Test dark mode (if your system uses it)

## 🎨 Testing Branding

You can test branding by editing `lib/config.ts`:

```typescript
export const APP_CONFIG = {
  appName: 'My Test Chatbot',
  primaryColor: '#ff6b6b', // Try different colors
  logoUrl: '/logo-default.svg',
  welcomeHeadline: 'How can we help?',
  welcomeSubtext: 'Responses are drawn from your uploaded materials.',
  authRequired: false,
};
```

Then refresh the page to see changes!

## 🔐 Testing Authentication

To test the password protection:

1. Set `AUTH_PASSWORD=test123` in `.env.local`
2. The app will show a password form
3. Try wrong password (should show error)
4. Try correct password (should access chat)

## 📝 What to Check

### Visual Checks:
- [ ] Header displays correctly with logo
- [ ] App name shows in header
- [ ] Welcome message appears when no messages
- [ ] Input field is styled correctly
- [ ] Send button has correct color (from APP_CONFIG.primaryColor)
- [ ] Footer text displays
- [ ] Error messages are readable
- [ ] Loading states work (spinner shows)

### Functional Checks:
- [ ] Can type in input field
- [ ] Textarea auto-resizes
- [ ] Enter submits, Shift+Enter adds new line
- [ ] Button disabled when input is empty
- [ ] Button disabled when loading
- [ ] Error message shows when API key missing
- [ ] Page doesn't crash on errors

### Responsive Checks:
- [ ] Works on mobile width (< 640px)
- [ ] Works on tablet width (640px - 1024px)
- [ ] Works on desktop width (> 1024px)
- [ ] Messages wrap correctly
- [ ] Input field doesn't overflow

## 🐛 Common Issues

### "Module not found" errors
- Run `npm install` to ensure all dependencies are installed

### "Port 3000 already in use"
- Stop other Next.js dev servers
- Or use: `npm run dev -- -p 3001`

### Logo not showing
- Check if `public/logo-default.svg` exists
- Check browser console for 404 errors
- Verify the path in `APP_CONFIG.logoUrl`

### Styling looks broken
- Make sure Tailwind CSS is working
- Check browser console for CSS errors
- Try hard refresh (Cmd+Shift+R / Ctrl+Shift+R)

## ✅ Expected Behavior

When you try to send a message without API keys:

1. Message appears in the chat (user message)
2. Loading indicator shows briefly
3. Error message appears: "OpenAI API key is not configured"
4. Error includes helpful tip about setup
5. You can try again (error doesn't break the UI)

## 🎯 Next Steps

Once you're happy with the UI:

1. Get OpenAI API key (see `OPENAI_API_SETUP.md`)
2. Add it to `.env.local`
3. Set up Supabase (see `SUPABASE_SETUP.md`)
4. Index a test document
5. Test full chat functionality!

## 💡 Pro Tips

- Use browser DevTools to inspect elements
- Test in different browsers (Chrome, Firefox, Safari)
- Test on mobile devices (use browser dev tools device emulation)
- Check console for any JavaScript errors
- Test with very long messages to see how UI handles them

