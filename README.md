# GeniVerse AI

GeniVerse AI is a modern, modular Multi-Task Generative AI platform built with **Python (FastAPI & LangChain)** on the backend and **React (Vite)** on the frontend. It allows users to process raw text or markdown documents through four specialized AI agent workflows using advanced prompt engineering and Google's Gemini models.

![GeniVerse Cover](https://via.placeholder.com/800x400.png?text=GeniVerse+AI)

## ✨ Core Features

1. **Text Summarization**: Distills long articles and notes into clear, easy-to-read bullet points.
2. **Question Answering**: An isolated Q&A chat mode rooted entirely in the provided source material.
3. **Quiz Generation**: Instantly extracts educational Q&A pairs to test your knowledge.
4. **Study Plan Generator**: Creates a structured, beginner-friendly learning roadmap based on any input topic.

## 🏗️ Architecture

- **Backend**: FastAPI, LangChain, Google Gemini API
- **Frontend**: React (Vite), TypeScript, Custom "Agent-style" Dark Mode CSS

---

## 🚀 Getting Started

Follow these steps to run GeniVerse AI locally on any machine. You'll need two terminal windows to run both the backend server and the frontend UI side-by-side.

### Prerequisites
- **Python 3.9+** 
- **Node.js 18+** 
- A **Google Gemini API Key** (Get one from [Google AI Studio](https://aistudio.google.com/))

### 1. Setup the Backend (FastAPI)

Open a terminal in the root project directory:

```bash
# 1. Create a virtual environment (if you haven't already)
python -m venv venv

# 2. Activate the virtual environment
# On Windows:
.\venv\Scripts\Activate.ps1
# On Mac/Linux:
source venv/bin/activate

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Set your Environment Variables
```
> **Important:** Duplicate the `.env.example` file and rename it to `.env`. Open it and paste your Google API key:
> ```
> GOOGLE_API_KEY="your-api-key-here"
> GEMINI_MODEL="gemini-2.5-flash"
> ```

```bash
# 5. Start the Backend API Server
uvicorn api:app --reload
```
*The API will start running on `http://127.0.0.1:8000`.*

---

### 2. Setup the Frontend (React UI)

Open a **second** terminal and navigate to the `frontend` folder:

```bash
# 1. Move into the frontend directory
cd frontend

# 2. Install Node dependencies
npm install

# 3. Run the Vite development server
npm run dev
```

*The UI will start running on `http://localhost:5173`. Open this URL in your browser to interact with the AI.*

---

## ⚡ Optional: Run the Terminal CLI

If you prefer to run GeniVerse entirely in the terminal without a web UI, you can use the built-in CLI:
```bash
python app.py
```
