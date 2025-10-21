# Hiya Prototype - Speech-to-Idea Capture System

A real-time conversation capture tool that turns speech into live transcripts, auto-summarizes ideas, and suggests follow-ups with two-phase AI processing.

## 🚀 Features

- **Real-time Speech Transcription**: Web Speech API captures voice in real-time
- **Two-Phase AI Processing**: 
  - Phase 1: Fast idea generation (immediate feedback)
  - Phase 2: Background enrichment (answers + conversation extensions)
- **Three-Column Layout**: Transcript, Idea Nodes, Actions Panel
- **Smart Batching**: Processes every 2 sentences or 3 seconds
- **Visual Indicators**: Loading states and completion markers

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, shadcn-ui
- **Backend**: Node.js, Express, OpenAI GPT-4o-mini
- **Speech**: Web Speech API (browser-native)
- **State**: React Context, TanStack Query

## 📦 Setup Instructions

1. **Clone and Install**:
   ```bash
   git clone <your-repo-url>
   cd Hiya-Prototype
   npm install
   ```

2. **Environment Setup**:
   ```bash
   cp .env.example .env
   # Edit .env and add your OpenAI API key:
   # OPENAI_API_KEY=your_actual_api_key_here
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```

4. **Open Application**:
   - Frontend: http://localhost:8080
   - Backend: http://localhost:3000

## 🎯 How It Works

1. **Speak** → Web Speech API captures voice
2. **Transcribe** → Text appears in real-time
3. **Process** → AI generates fast ideas immediately
4. **Enrich** → Background processing adds answers + extensions
5. **Interact** → Click ideas to see responses and conversation starters

## 🔧 API Endpoints

- `POST /api/ideas/fast` - Fast idea generation
- `POST /api/ideas/enrich` - Background enrichment

## 🌐 Browser Compatibility

- ✅ Chrome/Edge (recommended)
- ✅ Safari (good support)
- ⚠️ Firefox (limited support)
- ❌ Arc Browser (known issues)

## 📝 Notes

- Requires microphone permission
- Needs internet connection for AI processing
- Works best in Chrome/Edge browsers
- OpenAI API key required for AI features
