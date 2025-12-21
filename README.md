# Voice to Text – Real-time Speech Transcription

A **cross-platform desktop application** for **real-time speech-to-text transcription**, powered by **Deepgram’s Nova-3 AI model**.  
Built with **Tauri**, **React**, and **TypeScript** to deliver a fast, lightweight, and native desktop experience using modern web technologies.

---

## Features

- Real-time speech-to-text transcription
- Low-latency and high-accuracy recognition (Deepgram Nova-3)
- Cross-platform support (macOS, Windows, Linux)
- Live microphone recording / push-to-talk
- Interim and final transcript handling
- Secure, local-first desktop application
- Modern UI with React + TypeScript

---

## Tech Stack

- **Frontend:** React, TypeScript, Vite  
- **Desktop Framework:** Tauri  
- **Speech Recognition:** Deepgram Nova-3  
- **Styling:** CSS / Tailwind CSS (optional)  
- **Audio Processing:** Web Audio API  
- **Backend (Native):** Rust (Tauri)

---

## Project Folder Structure

```bash
voice-to-text/
├── src/                              # React frontend
│   ├── lib/
│   │   ├── AudioCapture.ts           # Microphone capture using AudioWorklet
│   │   ├── DeepgramTranscriber.ts    # Deepgram WebSocket client
│   │   └── TranscriptionManager.ts   # Transcription state orchestration
│   │
│   ├── components/
│   │   └── TranscriptionDemo.tsx     # Main UI component
│   │
│   ├── App.tsx                       # Root React component
│   └── main.tsx                      # Application entry point
│
├── src-tauri/                        # Tauri (Rust backend)
│   ├── src/
│   │   └── main.rs                   # Tauri commands & API key management
│   │
│   ├── capabilities/
│   │   └── default.json              # Tauri v2 permission configuration
│   │
│   ├── Info.plist                    # macOS microphone permission settings
│   ├── Cargo.toml                    # Rust dependencies
│   └── tauri.conf.json               # Tauri app configuration
│
├── public/
│   └── audio-processor.worklet.js    # Audio processing AudioWorklet
│
├── .env                              # Environment variables (Deepgram API key)
├── package.json                      # Node.js dependencies & scripts
└── vite.config.ts                    # Vite configuration



## 🔑 Environment Variables

Create a `.env` file in the project root directory and add the following variables:

```env
# Required: Your Deepgram API key
DEEPGRAM_API_KEY=6e820097402e894878ec0e55299cc758f0f1426e

# Optional: Used for browser / Vite development mode
VITE_DEEPGRAM_API_KEY=6e820097402e894878ec0e55299cc758f0f1426e

## Usage

 Start the Tauri desktop application:
   ```bash
 npm run tauri dev

