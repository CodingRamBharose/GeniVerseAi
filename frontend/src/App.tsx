import React, { useState, useEffect, useRef } from 'react';
import './index.css';

const API_BASE_URL = 'http://localhost:8000/api';

type TaskType = "Summarization" | "Q&A" | "Quiz" | "Study Plan";

function App() {
  const [task, setTask] = useState<TaskType>("Summarization");
  const [sourceText, setSourceText] = useState("");
  const [question, setQuestion] = useState("");
  const [topic, setTopic] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [result, setResult] = useState<{title: string, content: string} | null>(null);
  const [notification, setNotification] = useState<{type: 'error'|'success', message: string} | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  const handleTextareaInput = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 400)}px`;
    }
  };

  const showNotification = (type: 'error'|'success', msg: string) => {
    setNotification({ type, message: msg });
    setTimeout(() => setNotification(null), 4000);
  };

  const clearMemory = async () => {
    try {
      await fetch(`${API_BASE_URL}/clear-memory`, { method: 'POST' });
      showNotification('success', 'Conversation memory cleared.');
      setResult(null);
      setHasGenerated(false);
    } catch (err) {
      console.error(err);
      showNotification('error', 'Failed to clear memory.');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setSourceText(event.target.result as string);
          showNotification('success', `Loaded text from ${file.name}`);
          setTimeout(() => handleTextareaInput(), 100);
        }
      };
      reader.readAsText(file);
    } else {
      showNotification('error', 'Please upload a .txt or .md file.');
    }
  };

  const generateResponse = async () => {
    setLoading(true);
    setResult(null);

    try {
      let endpoint = '';
      let payload: any = {};
      let title = '';

      if (task === "Summarization") {
        if (!sourceText.trim()) throw new Error("Please provide source text.");
        endpoint = '/summarize';
        payload = { text: sourceText };
        title = "Summary";
      } else if (task === "Q&A") {
        if (!sourceText.trim()) throw new Error("Please provide source text context.");
        if (!question.trim()) throw new Error("Please enter a question.");
        endpoint = '/qa';
        payload = { context: sourceText, question: question.trim() };
        title = "Answer";
      } else if (task === "Quiz") {
        if (!sourceText.trim()) throw new Error("Please provide source text.");
        endpoint = '/quiz';
        payload = { text: sourceText };
        title = "Quiz";
      } else if (task === "Study Plan") {
        if (!topic.trim()) throw new Error("Please enter a topic.");
        endpoint = '/study-plan';
        payload = { topic: topic.trim() };
        title = "Study Plan";
      }

      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Server error occurred");
      }

      const data = await res.json();
      setResult({ title, content: data.result });
      setHasGenerated(true);
      
      // Auto-scroll to bottom
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      
    } catch (err: any) {
      showNotification('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadResult = () => {
    if (!result) return;
    const blob = new Blob([result.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.title.toLowerCase().replace(' ', '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Convert simple markdown to html roughly for display (bold, lists, code)
  const formatAIResponse = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n- /g, '<br/>• ')
      .replace(/\n\* /g, '<br/>• ')
      .replace(/(\d+\.)\s/g, '<br/><strong>$1</strong> ');
  };

  return (
    <div className="app-container">
      <nav className="top-nav">
        <div className="logo-area">
          <div className="logo-icon">✨</div>
          <span>GeniVerse AI</span>
        </div>
        <div className="nav-actions">
          <button className="btn-icon" onClick={clearMemory} title="Clear Context Flow">
             Clear Context
          </button>
        </div>
      </nav>

      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      <main className="main-content">
        
        {/* Task Selection */}
        <div className="task-tabs">
          {(["Summarization", "Q&A", "Quiz", "Study Plan"] as TaskType[]).map(t => (
            <button 
              key={t}
              className={`tab ${task === t ? 'active' : ''}`}
              onClick={() => { setTask(t); setHasGenerated(false); }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Chat / Agent Flow Area */}
        <div className="flow-container">
          
          {/* User Input Block */}
          <div className="message-block">
            <div className="avatar user">U</div>
            <div className="message-content">
              <div className="message-header">Your Prompt</div>
              
              <div className="input-composer">
                
                {task !== "Study Plan" && (
                  <textarea
                    ref={textareaRef}
                    className="textarea-clean"
                    placeholder="Paste your source text, document, or article context here..."
                    value={sourceText}
                    onChange={(e) => {
                      setSourceText(e.target.value);
                      handleTextareaInput();
                    }}
                    onInput={handleTextareaInput}
                  />
                )}

                {task === "Q&A" && (
                  <div style={{marginTop: '1rem', borderTop: '1px solid var(--surface-border)', paddingTop: '1rem'}}>
                    <input 
                      type="text" 
                      className="input-clean"
                      placeholder="Ask a question about the text above..."
                      value={question}
                      onChange={e => setQuestion(e.target.value)}
                    />
                  </div>
                )}

                {task === "Study Plan" && (
                  <input 
                    type="text" 
                    className="input-clean"
                    placeholder="Enter the topic (e.g., Quantum Mechanics, React.js)..."
                    value={topic}
                    onChange={e => setTopic(e.target.value)}
                  />
                )}

                {/* Toolbar */}
                <div className="composer-toolbar">
                  <div className="file-upload-wrapper">
                    <button className="btn-upload" type="button">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
                      {task !== "Study Plan" ? "Attach Context" : ""}
                    </button>
                    <input type="file" accept=".txt,.md" onChange={handleFileUpload} />
                  </div>
                  
                  <button 
                    className="btn-generate"
                    onClick={generateResponse}
                    disabled={loading}
                  >
                    Generate ✨
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* AI Response Block */}
          {(loading || hasGenerated) && (
            <div className="message-block">
              <div className="avatar ai">✨</div>
              <div className="message-content">
                <div className="message-header">GeniVerse AI</div>
                
                {loading ? (
                  <div className="typing-indicator">
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                  </div>
                ) : result ? (
                  <>
                    <div 
                      className="ai-response" 
                      dangerouslySetInnerHTML={{__html: formatAIResponse(result.content)}}
                    />
                    <div className="action-bar">
                      <button className="btn-outline" onClick={downloadResult}>
                        Download {result.title}
                      </button>
                      <button className="btn-outline" onClick={() => navigator.clipboard.writeText(result.content)}>
                        Copy Text
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default App;
