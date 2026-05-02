# 🤖 AI Chatbot with Web Speech API

A simple AI chatbot built with Node.js and the Web Speech API for voice input and text-to-speech output.

## Features

- **Text Input**: Type messages to chat with the AI
- **Voice Input**: Click the microphone button to speak your message
- **Voice Output**: The bot can speak its responses aloud
- **Modern UI**: Beautiful gradient design with smooth animations

## Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher)
- npm (comes with Node.js)

## Installation

1. **Install Node.js**:
   - Download from https://nodejs.org/
   - Run the installer and follow the prompts

2. **Navigate to the project folder**:
   ```bash
   cd "c:\Users\PC\Desktop\Bot ai"
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

## Running the Bot

1. **Start the server**:
   ```bash
   npm start
   ```

2. **Open your browser** and go to:
   ```
   http://localhost:3000
   ```

## How to Use

1. **Type a message** in the text box and press Enter or click Send
2. **Click the microphone** (🎤) button to use voice input
3. **Click the speaker** (🔊) button to toggle voice responses on/off

## Example Commands

- Say "Hello" or "Hi" - Bot will greet you
- Ask "How are you?" - Bot will respond
- Ask "Help" - Bot will explain its capabilities
- Say "Thanks" - Bot will acknowledge
- Say "Goodbye" - Bot will say farewell

## Project Structure

```
Bot ai/
├── package.json       # Project dependencies
├── server.js          # Express server with AI logic
└── public/
    ├── index.html    # Frontend with Speech API
    └── styles.css    # Styling
```

## Troubleshooting

### Voice input not working?
- Make sure you're using a modern browser (Chrome, Edge, Firefox)
- Allow microphone permissions when prompted
- Some browsers require HTTPS for speech recognition

### Voice output not working?
- Click the speaker button to enable voice responses
- Check if your browser supports text-to-speech

### Port already in use?
- Change the port in server.js (line 6)
- Or stop other applications using port 3000

## License

MIT