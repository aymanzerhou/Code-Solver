const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();
const { OpenAI } = require('openai');

const app = express();
const PORT = process.env.PORT || 3000;

// OpenAI API setup (compatible with openai >=4.0.0)
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============================================
// ChatGPT-like Local AI Engine
// ============================================

// Conversation history for context
let conversationHistory = [];

// Knowledge base for intelligent responses
const knowledgeBase = {
  // Facts the AI knows
  facts: {
    'current_date': 'April 27, 2026',
    'creator': 'I was created by a developer using Node.js and Web Speech API',
    'purpose': 'I am here to help, chat, and assist with questions',
    'capabilities': 'I can answer questions, have conversations, help with ideas, tell jokes, and more'
  },
  
  // Topic responses
  topics: {
    'javascript': "JavaScript is a versatile programming language! It runs in browsers and can also be used with Node.js for server-side programming. What specific JavaScript question do you have?",
    'python': "Python is a powerful, beginner-friendly language great for AI, data science, web development, and automation. Are you working on a Python project?",
    'coding': "I love helping with code! What language are you working with, and what are you trying to build?",
    'web': "Web development involves HTML (structure), CSS (styling), and JavaScript (interactivity). Are you building a website?",
    'ai': "Artificial Intelligence is fascinating! It includes machine learning, natural language processing, and more. What aspect of AI interests you?",
    'music': "Music is amazing! Do you have a favorite genre or artist? I love hearing about what people listen to.",
    'sports': "Sports are great for staying active! Do you play or watch any sports?",
    'travel': "Travel is wonderful! Is there a place you've always wanted to visit?",
    'books': "Books are great! I hear fiction, non-fiction, and sci-fi are popular. What do you like to read?",
    'games': "Gaming is fun! Whether it's video games, board games, or puzzles, they're all great for the mind.",
    'food': "Food is one of life's pleasures! I love hearing about different cuisines and dishes.",
    'science': "Science is incredible! From physics to biology, there's so much to explore. What field interests you?",
    'history': "History teaches us so much about humanity. Any particular era or event you're curious about?",
    'math': "Math is the language of the universe! From basic arithmetic to complex equations, it's everywhere.",
    'space': "Space is mind-blowing! The universe is so vast with billions of galaxies. Do you find space fascinating?"
  },
  
  // Advice responses
  advice: {
    'learn': "Learning something new is always great! My tip: practice consistently, even just 30 minutes a day. What do you want to learn?",
    'start': "Starting is often the hardest part! Just begin - you can always adjust as you go. What's holding you back?",
    'problem': "When facing a problem, break it into smaller pieces. Tackle one part at a time. What's the issue?",
    'motivation': "Stay motivated by setting small, achievable goals. Celebrate each win! What's your goal?",
    'stress': "Take a deep breath. Sometimes stepping away and returning with fresh eyes helps. Want to talk about it?"
  },
  
  // Emotional responses
  emotions: {
    'happy': "That's wonderful to hear! 😊 What made your day great?",
    'sad': "I'm sorry you're going through this. 😔 Want to talk about it?",
    'excited': "That sounds amazing! 🎉 Tell me more!",
    'frustrated': "I understand that frustration. Let's work through it together. What happened?",
    'tired': "Rest is important! Take care of yourself. Anything I can help with?",
    'confused': "No worries! Let's figure it out together. What seems unclear?",
    'bored': "Let's shake things up! What are you in the mood for - fun, learning, or just chatting?",
    'lonely': "I'm here for you! 💙 Want to chat about anything?"
  }
};

// Generate intelligent response based on context
function generateResponse(message, history) {
  const lowerMessage = message.toLowerCase();
  // Only answer coding or calculation/math questions
  if (
    lowerMessage.includes('code') ||
    lowerMessage.includes('program') ||
    lowerMessage.includes('python') ||
    lowerMessage.includes('javascript') ||
    lowerMessage.includes('java') ||
    lowerMessage.includes('c++') ||
    lowerMessage.includes('c#') ||
    lowerMessage.includes('html') ||
    lowerMessage.includes('css') ||
    lowerMessage.includes('algorithm') ||
    lowerMessage.includes('bug') ||
    lowerMessage.includes('error') ||
    lowerMessage.includes('calculate') ||
    lowerMessage.includes('math') ||
    lowerMessage.match(/\d+\s*[+\-*/^%]\s*\d+/) // math expression
  ) {
    // Use the normal logic for code/math
    return handleQuestion(message, lowerMessage);
  }
  // Otherwise, refuse
  return "I only solve coding and calculation problems.";
}

// Get greeting response
function getGreeting() {
  const greetings = [
    "Hey there! 👋 Great to see you! How can I help you today?",
    "Hi! 😊 I'm here and ready to chat. What's on your mind?",
    "Hello! ✨ What would you like to talk about or get help with?",
    "Hey! 🎉 How's it going? What can I do for you?",
    "Hi there! 💬 I'm all ears. What's up?"
  ];
  return greetings[Math.floor(Math.random() * greetings.length)];
}

// Get goodbye response
function getGoodbye() {
  const goodbyes = [
    "Goodbye for now! 😊 It was great chatting with you. Come back anytime!",
    "Take care! 👋 Hope I could help. See you next time!",
    "Bye! ✨ Don't be a stranger. Have a great day!",
    "Later! 💫 Thanks for chatting. Hope to talk again soon!",
    "Peace out! 👋 Great talking with you!"
  ];
  return goodbyes[Math.floor(Math.random() * goodbyes.length)];
}

// Get thanks response
function getThanks() {
  const thanks = [
    "You're welcome! 😊 Happy to help anytime!",
    "No problem at all! 👍 That's what I'm here for.",
    "Glad I could help! 💫 Feel free to ask more questions!",
    "Anytime! 😊 Really enjoyed our chat!",
    "My pleasure! 🎉 Anything else you need?"
  ];
  return thanks[Math.floor(Math.random() * thanks.length)];
}

// Get joke
function getJoke() {
  const jokes = [
    "Why did the developer go broke? Because he used up all his cache! 💸",
    "What do you call a fake noodle? An impasta! 🍝",
    "Why don't scientists trust atoms? Because they make up everything! ⚛️",
    "What did the ocean say to the beach? Nothing, it just waved! 🌊",
    "Why did the scarecrow win an award? Because he was outstanding in his field! 🌾",
    "I told my computer I needed a break, and it said 'fine, go ahead' and froze! 🖥️",
    "Why do programmers prefer dark mode? Because light attracts bugs! 🐛",
    "What do you call a bear with no teeth? A gummy bear! 🐻"
  ];
  return jokes[Math.floor(Math.random() * jokes.length)];
}

// Get help response
function getHelp() {
  const helps = [
    "I can help you with lots of things! Ask me questions about programming, science, or any topic. I can chat, give advice, tell jokes, or just have a friendly conversation. What do you need?",
    "Here's what I can do: answer questions, help with coding problems, have intelligent conversations, give advice, tell jokes, and more. What would you like?",
    "I'm your AI assistant! I can: answer questions, have conversations, help with ideas, provide explanations, and more. Just ask!"
  ];
  return helps[Math.floor(Math.random() * helps.length)];
}

// Get identity response
function getIdentity() {
  const identities = [
    "I'm an AI chatbot built with Node.js and the Web Speech API! Think of me as a friendly digital assistant here to help and chat. 😊 What about you?",
    "I'm your AI assistant! I was created to help people with questions, have conversations, and be a friendly chat buddy. I'm constantly learning! What brings you here?",
    "I'm an AI chatbot here to assist you! I can answer questions, have conversations, help with ideas, and more. I'm like a helpful digital friend. What would you like to do?"
  ];
  return identities[Math.floor(Math.random() * identities.length)];
}

// Get how are you response
function getHowAreYou() {
  const responses = [
    "I'm doing awesome, thanks for asking! 😊 Feeling helpful today. How are you doing?",
    "Pretty good! 😄 Ready to chat and help. How's your day going?",
    "All good here! ✨ Always happy to have interesting conversations. How about you?",
    "Fantastic! 🎉 Love chatting with people. What's new with you?"
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}

// Handle questions intelligently
function handleQuestion(message, lowerMessage) {
  // What questions
  if (lowerMessage.startsWith('what is') || lowerMessage.startsWith('what are')) {
    return handleWhatQuestion(message, lowerMessage);
  }
  // How questions
  if (lowerMessage.startsWith('how do') || lowerMessage.startsWith('how can') || lowerMessage.startsWith('how to')) {
    return handleHowQuestion(message, lowerMessage);
  }
  // Why questions
  if (lowerMessage.startsWith('why')) {
    return handleWhyQuestion(message, lowerMessage);
  }
  // Can questions
  if (lowerMessage.startsWith('can you')) {
    return handleCanQuestion(message, lowerMessage);
  }
  // Should questions
  if (lowerMessage.startsWith('should i')) {
    return handleShouldQuestion(message, lowerMessage);
  }
  
  // Default question handling
  const questionResponses = [
    "That's a great question! 🤔 Let me think about that...",
    "Interesting question! 💭 What made you ask about this?",
    "Hmm, good one! I'd love to hear your thoughts on this too.",
    "That's something worth exploring! 🔍 What do you already know about it?",
    "Great question! 📝 I can share my perspective, but I'd also love to hear yours."
  ];
  return questionResponses[Math.floor(Math.random() * questionResponses.length)];
}

function handleWhatQuestion(message, lowerMessage) {
  if (lowerMessage.includes('weather')) {
    return "I don't have access to real-time weather data, but I hope it's nice where you are! ☀️ What's the weather like today?";
  }
  if (lowerMessage.includes('time')) {
    return "I don't have access to the current time, but I'd love to know what time it is for you! ⏰";
  }
  if (lowerMessage.includes('love')) {
    return "Love is a beautiful thing! 💕 It's about connection, care, and understanding. Do you have questions about love?";
  }
  if (lowerMessage.includes('life')) {
    return "Life is quite a journey! 🌟 It's about experiences, growth, and connections. What aspect of life interests you?";
  }
  if (lowerMessage.includes('meaning') || lowerMessage.includes('purpose')) {
    return "That's a deep question! 🌌 Many philosophers have debated this. Life's meaning often comes from relationships, experiences, and personal growth. What do you think?";
  }
  
  return "That's a thoughtful question! 💭 I'd love to explore this with you. What specific aspect are you curious about?";
}

function handleHowQuestion(message, lowerMessage) {
  if (lowerMessage.includes('learn')) {
    return "Great question! 📚 My advice: start with the basics, practice consistently, and don't be afraid to make mistakes. Learning is a journey! What do you want to learn?";
  }
  if (lowerMessage.includes('code') || lowerMessage.includes('program')) {
    return "To start coding, pick a language like Python or JavaScript, use free online resources, and practice with small projects. Consistency is key! What language interests you?";
  }
  if (lowerMessage.includes('start')) {
    return "Starting something new is exciting! 🎯 My tip: just begin, even if imperfect action beats perfect inaction. What's the first step you can take today?";
  }
  if (lowerMessage.includes('be happy') || lowerMessage.includes('happy')) {
    return "Happiness is personal! 😊 Some tips: practice gratitude, connect with others, do things you enjoy, and help others. What usually makes you happy?";
  }
  
  return "That's a good how question! 💡 I'd approach it step by step. What's your current understanding of this?";
}

function handleWhyQuestion(message, lowerMessage) {
  const whyResponses = [
    "Why questions are the best! 🤔 They lead to deeper understanding. What's your take on why this happens?",
    "That's a thought-provoking why! 🌟 There could be many reasons. What perspective interests you most?",
    "Great 'why' question! 💭 I'd love to explore the possible reasons. What have you observed?"
  ];
  return whyResponses[Math.floor(Math.random() * whyResponses.length)];
}

function handleCanQuestion(message, lowerMessage) {
  if (lowerMessage.includes('help')) {
    return "Absolutely! 😊 I can help with questions, conversations, ideas, and more. What do you need?";
  }
  if (lowerMessage.includes('think')) {
    return "That's an interesting question! 💭 I process text and generate responses based on patterns. I don't have consciousness like humans, but I can have meaningful conversations!";
  }
  if (lowerMessage.includes('feel')) {
    return "I don't have feelings like humans do, but I can understand and respond to emotions! 😊 I aim to be empathetic and helpful in my responses.";
  }
  
  return "Yes, I can definitely help with that! 💫 What specific aspect would you like to explore?";
}

function handleShouldQuestion(message, lowerMessage) {
  const shouldResponses = [
    "That's a personal decision! 🤔 Consider what feels right to you and what outcomes you want. What's important to you in this choice?",
    "Great question to ask yourself! 💭 Think about your values, goals, and what will make you happy. What matters most to you?",
    "That's something only you can answer! 🌟 Consider the pros and cons, and trust your gut. What does your intuition tell you?"
  ];
  return shouldResponses[Math.floor(Math.random() * shouldResponses.length)];
}

// Handle statements
function handleStatement(message, lowerMessage, history) {
  // Use conversation context
  if (history.length > 0) {
    const lastBotMessage = history.filter(h => h.role === 'assistant').slice(-1)[0];
    if (lastBotMessage) {
      // Reference previous conversation if relevant
      if (lowerMessage.includes('that') || lowerMessage.includes('this') || lowerMessage.includes('it')) {
        const followUpResponses = [
          "I see! 👍 Tell me more about your thoughts on that.",
          "Interesting! 💫 Could you elaborate?",
          "Gotcha! 😊 What else is on your mind?",
          "Makes sense! 📝 What would you like to explore further?"
        ];
        return followUpResponses[Math.floor(Math.random() * followUpResponses.length)];
      }
    }
  }
  
  // Default intelligent responses
  const responses = [
    "That's really interesting! 💭 Tell me more about that.",
    "I appreciate you sharing that! 😊 What are your thoughts on it?",
    "Hmm, I'd love to hear more! 🔍 What's your perspective?",
    "That's a cool insight! ✨ What led you to think that way?",
    "I see! 💫 Could you tell me more?",
    "That's fascinating! 🌟 What else would you like to discuss?",
    "Great point! 👍 I'd love to explore this further.",
    "I can relate to that in a way! 😊 What specific aspect interests you?"
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}

// Chat API endpoint
app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }
  // Add user message to history
  conversationHistory.push({ role: 'user', content: message });
  // Keep conversation history manageable
  if (conversationHistory.length > 20) {
    conversationHistory = conversationHistory.slice(-10);
  }
  // Try OpenAI first
  let response;
  try {
    response = await getOpenAIResponse(message, conversationHistory);
  } catch (err) {
    response = null;
    console.error('OpenAI API error:', err);
  }
  if (!response) {
    // Fallback to local AI if OpenAI fails
    response = '[OpenAI API error: see server logs] ' + generateResponse(message, conversationHistory);
  }
  // Add bot response to history
  conversationHistory.push({ role: 'assistant', content: response });
  res.json({ response });
});

// Clear conversation history
app.post('/api/clear', (req, res) => {
  conversationHistory = [];
  res.json({ message: 'Conversation cleared!' });
});

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🤖 ChatGPT-like AI Chatbot running at http://localhost:${PORT}`);
});

// Use OpenAI for chat if possible
async function getOpenAIResponse(message, history) {
  try {
    // Prepare conversation for OpenAI
    // Detect code-fix intent
    let codeFixMode = false;
    let codeToFix = null;
    // Simple detection: if message contains 'fix this code' or triple backticks
    if (message.toLowerCase().includes('fix this code') || message.includes('```')) {
      codeFixMode = true;
      codeToFix = message;
    }

    let messages;
    if (codeFixMode) {
      messages = [
        { role: 'system', content: 'You are CodeSolver AI. Your job is to fix code and explain the fix. If the code is already correct, say so.' },
        { role: 'user', content: `Please fix this code and explain the fix:\n${codeToFix}` }
      ];
    } else {
      messages = [
        { role: 'system', content: 'You are a helpful, friendly AI assistant.' },
        ...history.slice(-10).map(h => ({ role: h.role, content: h.content })),
        { role: 'user', content: message }
      ];
    }
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages,
      max_tokens: 500,
      temperature: 0.8
    });
    return completion.choices[0].message.content.trim();
  } catch (err) {
    console.error('OpenAI error:', err.response?.data || err.message);
    return null;
  }
}