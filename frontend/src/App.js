
import React, { useState, useRef, useEffect } from "react";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([
    { role: "System", content: "You are a helpful assistant." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    inputRef.current?.focus();
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
  const newMessages = [...messages, { role: "User", content: input }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await res.json();
      if (data.response) {
        setMessages([...newMessages, { role: "Chatbot", content: data.response }]);
      } else {
        setMessages([...newMessages, { role: "Chatbot", content: "Error: " + (data.error || "Unknown error") }]);
      }
    } catch (err) {
  setMessages([...newMessages, { role: "Chatbot", content: "Network error." }]);
    }
    setLoading(false);
  };

  return (
    <div className="main-layout">
      <aside className={`sidebar${sidebarOpen ? " open" : ""}`}>
        <div className="sidebar-header">
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? "⟨" : "⟩"}
          </button>
          <span>Chats</span>
        </div>
        <div className="sidebar-content">
          <button className="new-chat">+ New Chat</button>
          <div className="history-list">
            {/* Example history */}
            <div className="history-item active">Today’s Chat</div>
            <div className="history-item">Previous Chat</div>
          </div>
        </div>
        <div className="sidebar-footer">
          <button className="settings">⚙️ Settings</button>
        </div>
      </aside>
      <div className="chat-outer">
        <div className="chat-center-col">
          <header className="top-bar">
            <span className="model-name">GPT-5</span>
            <span className="conversation-title">Chatbot</span>
            <button className="options">⋮</button>
          </header>
          <div className="chat-area">
            <div className="chat-messages">
              {messages.filter(m => m.role !== "System").map((msg, idx) => (
                <div key={idx} className={`chat-message ${msg.role}`}>
                  <div className={`avatar ${msg.role === "Chatbot" ? "bot" : "user"}`}>
                    {msg.role === "User" ? (
                      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="14" cy="14" r="14" fill="#44495A"/>
                        <ellipse cx="14" cy="11" rx="5" ry="5.5" fill="#b3cdfa"/>
                        <ellipse cx="14" cy="21" rx="8" ry="4" fill="#232a36"/>
                      </svg>
                    ) : (
                      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="14" cy="14" r="14" fill="#fff"/>
                        <circle cx="14" cy="14" r="10" fill="#2d7ff9"/>
                        <path d="M14 7.5a6.5 6.5 0 1 1 0 13a6.5 6.5 0 0 1 0-13zm0 2a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9z" fill="#fff"/>
                      </svg>
                    )}
                  </div>
                  <div className="bubble">
                    {/* Render code blocks if present */}
                    {msg.content.split(/(```[\s\S]*?```)/g).map((part, i) =>
                      part.startsWith("```") ? (
                        <pre className="code-block" key={i}>
                          <code>{part.replace(/```/g, "")}</code>
                          <button className="copy-btn" onClick={() => navigator.clipboard.writeText(part.replace(/```/g, ""))}>📋</button>
                        </pre>
                      ) : (
                        <span key={i}>{part}</span>
                      )
                    )}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form className="chat-input" onSubmit={sendMessage}>
              <label className="file-upload">
                <input type="file" style={{ display: "none" }} />
                <span role="img" aria-label="upload">📎</span>
              </label>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Message…"
                disabled={loading}
                autoFocus
              />
              <button type="submit" className="send-btn" disabled={loading || !input.trim()}>
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 22L22 14L6 6V12L18 14L6 16V22Z" fill="#7bb6ff"/>
                  <path d="M6 22L22 14L6 6V12L18 14L6 16V22Z" stroke="#7bb6ff" strokeWidth="2" strokeLinejoin="round"/>
                </svg>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
