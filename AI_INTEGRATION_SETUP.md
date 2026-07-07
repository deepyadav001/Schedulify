# AI Integration Setup Guide

This guide will help you set up ChatGPT and Gemini integration for the Schedulify chatbot.

## Prerequisites

- Node.js installed
- OpenAI API key (for ChatGPT)
- Google AI API key (for Gemini)

## Step 1: Get API Keys

### OpenAI API Key (ChatGPT)
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key (starts with `sk-`)

### Google AI API Key (Gemini)
1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Sign in with your Google account
3. Click "Get API Key"
4. Create a new API key
5. Copy the key

## Step 2: Configure Environment Variables

1. Open `config.env` file
2. Replace the placeholder values:

```env
# AI Service Configuration
OPENAI_API_KEY=sk-your-actual-openai-key-here
GEMINI_API_KEY=your-actual-gemini-key-here
```

## Step 3: Install Dependencies

```bash
npm install axios
```

## Step 4: Test the Integration

1. Start the backend server:
```bash
npm start
```

2. Test AI services:
```bash
curl http://localhost:3000/api/chatbot/test-services
```

3. Test chatbot chat:
```bash
curl -X POST http://localhost:3000/api/chatbot/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello, help me with timetable management", "context": {"userRole": "admin"}}'
```

## Step 5: Verify Integration

1. Open the website (index.html or student.html)
2. Click the chatbot button (💬)
3. Send a message
4. Check the response - it should show which AI service was used

## Features

### AI Service Integration
- **ChatGPT Integration**: Uses OpenAI's GPT-3.5-turbo model
- **Gemini Integration**: Uses Google's Gemini Pro model
- **Automatic Fallback**: If one service fails, automatically tries the other
- **Rate Limiting**: Built-in rate limiting to prevent API overuse
- **Service Status**: Real-time monitoring of AI service availability

### Smart Responses
- **Context-Aware**: Responses are tailored based on user role and current page
- **Timetable-Specific**: Specialized knowledge about scheduling and academic management
- **Professional Tone**: Appropriate for educational institutions
- **Emoji Support**: Engaging responses with relevant emojis

### API Endpoints

- `POST /api/chatbot/chat` - Send a message and get AI response
- `GET /api/chatbot/status` - Get chatbot and AI service status
- `GET /api/chatbot/test-services` - Test AI service connectivity
- `GET /api/chatbot/config` - Get AI service configuration
- `GET /api/chatbot/suggestions` - Get suggested questions

## Troubleshooting

### Common Issues

1. **"AI services not configured"**
   - Check that API keys are set in config.env
   - Restart the server after updating config.env

2. **"Rate limit exceeded"**
   - Wait a few minutes before trying again
   - Check your API usage in OpenAI/Google AI dashboards

3. **"Service unavailable"**
   - Check your internet connection
   - Verify API keys are correct
   - Check API service status

### Debug Mode

Enable debug logging by setting:
```env
NODE_ENV=development
```

This will show detailed logs of AI service requests and responses.

## Cost Management

### OpenAI Pricing
- GPT-3.5-turbo: ~$0.002 per 1K tokens
- Monitor usage at [OpenAI Usage Dashboard](https://platform.openai.com/usage)

### Gemini Pricing
- Gemini Pro: Free tier available
- Check [Google AI Pricing](https://ai.google.dev/pricing)

### Optimization Tips
- Responses are limited to 500 tokens to control costs
- Rate limiting prevents excessive API calls
- Fallback responses reduce API usage

## Security

- API keys are stored in environment variables
- No API keys are exposed in client-side code
- Rate limiting prevents abuse
- Input validation and sanitization

## Support

If you encounter issues:
1. Check the server logs for error messages
2. Verify API keys are correct
3. Test individual services using the test endpoint
4. Check your API usage and billing

For additional help, check the console logs or contact support.
