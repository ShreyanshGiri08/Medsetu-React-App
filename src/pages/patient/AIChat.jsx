import { useState, useEffect, useRef } from "react";
import api from "../../services/api";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LoadingSpinner from "../../components/LoadingSpinner";

const primaryBlue = "#0a5cc2";

function ChatBubble({ msg }) {
  const isAI = msg.sender === "AI";
  const isAgent = msg.sender === "AGENT";
  const isPatient = msg.sender === "PATIENT";

  const bg = isPatient ? primaryBlue : isAgent ? "#10b981" : "#f0f8ff";
  const color = isPatient ? "white" : "#333";
  const align = isPatient ? "flex-end" : "flex-start";

  return (
    <div style={{ display: "flex", justifyContent: align, marginBottom: "12px" }}>
      {!isPatient && (
        <div style={{ width: "32px", height: "32px", borderRadius: "50%",
          background: isAgent ? "#10b981" : "#caf0f8", display: "flex", alignItems: "center",
          justifyContent: "center", fontSize: "1rem", marginRight: "8px", flexShrink: 0 }}>
          {isAgent ? "🩺" : "🤖"}
        </div>
      )}
      <div style={{
        maxWidth: "72%", padding: "12px 16px", borderRadius: isPatient ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
        background: bg, color, fontFamily: "Poppins, sans-serif", fontSize: "0.9rem",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)", lineHeight: 1.5,
      }}>
        <div>{msg.content}</div>
        {msg.isEscalationTrigger && (
          <div style={{ marginTop: "8px", padding: "6px 10px", background: "#fef3c7",
            borderRadius: "6px", color: "#d97706", fontSize: "0.78rem", fontWeight: 600 }}>
            ⚠️ Escalated to a doctor — check back later
          </div>
        )}
        <div style={{ fontSize: "0.7rem", opacity: 0.6, marginTop: "4px", textAlign: "right" }}>
          {new Date(msg.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </div>
      </div>
    </div>
  );
}

export default function AIChat() {
  const [sessionId, setSessionId]   = useState(null);
  const [messages, setMessages]     = useState([]);
  const [input, setInput]           = useState("");
  const [sessionStatus, setSessionStatus] = useState("AI_HANDLING");
  const [loading, setLoading]       = useState(false);
  const [creating, setCreating]     = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const startSession = async () => {
    setCreating(true);
    try {
      const { data } = await api.post("/api/chat/sessions");
      setSessionId(data.data.id);
      setMessages([{
        id: 0, sender: "AI",
        content: "Hello! I'm your MedSetu Health Assistant powered by AI. How can I help you today? I can answer general health questions, explain symptoms, or help you find a doctor.",
        sentAt: new Date().toISOString(), isEscalationTrigger: false,
      }]);
    } catch {
      alert("Failed to start session.");
    } finally { setCreating(false); }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { id: Date.now(), sender: "PATIENT", content: input, sentAt: new Date().toISOString(), isEscalationTrigger: false };
    setMessages(prev => [...prev, userMsg]);
    setInput(""); setLoading(true);
    try {
      const { data } = await api.post(`/api/chat/sessions/${sessionId}/messages`, { content: userMsg.content });
      setSessionStatus(data.data.sessionStatus);
      setMessages(prev => [...prev, {
        id: Date.now() + 1, sender: "AI", content: data.data.aiResponse,
        sentAt: new Date().toISOString(), isEscalationTrigger: data.data.isEscalated,
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now() + 1, sender: "AI",
        content: "Sorry, I couldn't process your request. Please try again.",
        sentAt: new Date().toISOString(), isEscalationTrigger: false,
      }]);
    } finally { setLoading(false); }
  };

  const handleKeyDown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "760px", margin: "0 auto", padding: "40px 20px" }}>
        <div style={{ marginBottom: "24px" }}>
          <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f", margin: 0 }}>
            🤖 AI Health Assistant
          </h1>
          <p style={{ color: "#004f7a", fontFamily: "Poppins, sans-serif", marginTop: "6px" }}>
            Get instant health information — powered by Claude AI
          </p>
          {sessionId && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px",
              padding: "4px 14px", borderRadius: "20px", fontSize: "0.8rem",
              fontFamily: "Poppins, sans-serif", fontWeight: 600, marginTop: "8px",
              background: sessionStatus === "ESCALATED" ? "#fef3c7" : "#d1fae5",
              color: sessionStatus === "ESCALATED" ? "#d97706" : "#065f46" }}>
              <span style={{ width: "7px", height: "7px", borderRadius: "50%",
                background: sessionStatus === "ESCALATED" ? "#d97706" : "#10b981" }} />
              {sessionStatus === "ESCALATED" ? "Awaiting doctor response" : "AI is active"}
            </span>
          )}
        </div>

        {/* Chat Window */}
        <div style={{ background: "white", borderRadius: "20px",
          boxShadow: "0 4px 24px rgba(0,0,0,0.12)", overflow: "hidden",
          display: "flex", flexDirection: "column", height: "72vh" }}>

          {/* Header */}
          <div style={{ padding: "16px 20px", background: "linear-gradient(90deg, #001f3f, #0077b6)",
            display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "50%",
              background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: "1.4rem" }}>
              🤖
            </div>
            <div>
              <div style={{ color: "white", fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
                MedSetu AI
              </div>
              <div style={{ color: "#caf0f8", fontSize: "0.78rem", fontFamily: "Poppins, sans-serif" }}>
                Powered by Claude · General health info only
              </div>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px",
            background: "linear-gradient(180deg, #f0f8ff 0%, #fafeff 100%)" }}>
            {!sessionId ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center",
                justifyContent: "center", height: "100%", gap: "16px" }}>
                <div style={{ fontSize: "3rem" }}>🩺</div>
                <p style={{ fontFamily: "Poppins, sans-serif", color: "#555", textAlign: "center", maxWidth: "300px" }}>
                  Start a conversation with your AI health assistant
                </p>
                <button onClick={startSession} disabled={creating}
                  style={{ padding: "14px 32px", background: "linear-gradient(90deg, #0a5cc2, #0077b6)",
                    color: "white", border: "none", borderRadius: "10px", cursor: creating ? "not-allowed" : "pointer",
                    fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "1rem" }}>
                  {creating ? "Starting..." : "Start Conversation"}
                </button>
              </div>
            ) : (
              <>
                {messages.map(msg => <ChatBubble key={msg.id} msg={msg} />)}
                {loading && (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#caf0f8",
                      display: "flex", alignItems: "center", justifyContent: "center" }}>🤖</div>
                    <div style={{ background: "#f0f8ff", padding: "12px 16px", borderRadius: "18px 18px 18px 4px",
                      display: "flex", gap: "4px", alignItems: "center" }}>
                      {[0, 150, 300].map(delay => (
                        <div key={delay} style={{ width: "8px", height: "8px", borderRadius: "50%",
                          background: "#0a5cc2", animation: "bounce 0.8s infinite",
                          animationDelay: `${delay}ms` }} />
                      ))}
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </>
            )}
          </div>

          {/* Input Bar */}
          {sessionId && sessionStatus !== "ESCALATED" && (
            <div style={{ padding: "16px 20px", borderTop: "1px solid #e8f4fd",
              display: "flex", gap: "12px", background: "white" }}>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your health question... (Enter to send)"
                rows={1}
                style={{ flex: 1, padding: "12px 16px", borderRadius: "12px",
                  border: "1px solid #dee2e6", fontFamily: "Poppins, sans-serif",
                  fontSize: "0.9rem", resize: "none", outline: "none",
                  transition: "border-color 0.3s" }}
              />
              <button onClick={sendMessage} disabled={!input.trim() || loading}
                style={{ width: "46px", height: "46px", borderRadius: "50%",
                  background: input.trim() ? "linear-gradient(135deg, #0a5cc2, #00b4d8)" : "#dee2e6",
                  color: "white", border: "none", cursor: input.trim() ? "pointer" : "default",
                  fontSize: "1.2rem", transition: "background 0.3s",
                  display: "flex", alignItems: "center", justifyContent: "center" }}>
                ➤
              </button>
            </div>
          )}

          {sessionStatus === "ESCALATED" && sessionId && (
            <div style={{ padding: "16px 20px", borderTop: "1px solid #e8f4fd",
              textAlign: "center", background: "#fef3c7" }}>
              <p style={{ fontFamily: "Poppins, sans-serif", color: "#d97706", fontWeight: 600, margin: 0 }}>
                ⚠️ This chat has been escalated to a medical professional. Please wait for their response.
              </p>
            </div>
          )}
        </div>

        <p style={{ textAlign: "center", marginTop: "16px", color: "#666", fontSize: "0.78rem",
          fontFamily: "Poppins, sans-serif" }}>
          ⚠️ This is for general information only. Always consult a qualified doctor for medical advice.
        </p>
      </div>
      <style>{`@keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }`}</style>
      <Footer />
    </div>
  );
}
