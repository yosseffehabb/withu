import React, { useState, useRef, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import {
  Loader2,
  MessageSquare,
  Bot,
  User,
  Trash2,
  AlertTriangle,
  Phone,
} from "lucide-react";

// Utility function for class names
const cn = (...classes) => classes.filter(Boolean).join(" ");

// Medical emergency keywords and responses
const EMERGENCY_KEYWORDS = {
  "chest pain":
    "Chest pain can be serious. If you're experiencing severe chest pain, please call emergency services immediately.",
  "heart attack":
    "If you suspect a heart attack, call emergency services immediately. Time is critical.",
  "difficulty breathing":
    "Severe breathing difficulties require immediate medical attention. Call emergency services if needed.",
  "shortness of breath":
    "If you're having severe breathing problems, seek immediate medical care.",
  unconscious:
    "If someone is unconscious, call emergency services immediately.",
  suicide:
    "If you're having thoughts of suicide, please contact a crisis helpline immediately. Your life matters.",
  overdose: "If you suspect an overdose, call emergency services immediately.",
  "severe bleeding":
    "Severe bleeding requires immediate medical attention. Apply pressure and call for help.",
  stroke:
    "If you suspect a stroke, call emergency services immediately. Remember: Face drooping, Arm weakness, Speech difficulty, Time to call emergency services.",
  "allergic reaction":
    "Severe allergic reactions can be life-threatening. If experiencing difficulty breathing or swelling, call emergency services.",
  "can't breathe":
    "If you cannot breathe properly, call emergency services immediately.",
  "severe pain":
    "Severe pain may indicate a serious condition. Consider seeking immediate medical attention.",
};

// Cohere Configuration
const COHERE_CONFIG = {
  name: "Cohere Medical AI",
  endpoint: "https://api.cohere.ai/v1/chat",
  apiKey: "L35xwHNuZ9CD5BNbluSmnQK5pukXHbNKfdqVu4yl", // Add your Cohere API key here
  description: "Advanced medical AI powered by Cohere",
};

// ========== Emergency Alert Component ==========
const EmergencyAlert = ({ message, onDismiss }) => (
  <div className="mb-4 animate-pulse rounded-lg border-l-4 border-red-500 bg-red-50 p-4 shadow-lg">
    <div className="flex items-start">
      <AlertTriangle className="mr-3 mt-0.5 h-6 w-6 animate-bounce text-red-500" />
      <div className="flex-1">
        <p className="mb-2 text-sm font-bold text-red-800">
          🚨 MEDICAL EMERGENCY ALERT
        </p>
        <p className="mb-3 text-sm font-medium text-red-700">{message}</p>
        <div className="flex flex-wrap gap-2">
          <button className="flex items-center gap-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700">
            <Phone className="h-4 w-4" />
            Call Emergency: 911
          </button>
          <button className="flex items-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700">
            <Phone className="h-4 w-4" />
            Poison Control: 1-800-222-1222
          </button>
          <button
            onClick={onDismiss}
            className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-800 transition-colors hover:bg-gray-200"
          >
            Dismiss Alert
          </button>
        </div>
      </div>
    </div>
  </div>
);

// ========== ChatMessage Component ==========
const ChatMessage = ({ message }) => {
  const isUser = message.role === "user";
  const isEmergency = message.isEmergency;

  return (
    <div
      className={cn(
        "animate-fade-in mb-4 flex w-full transition-all duration-300",
        isUser ? "justify-end" : "justify-start",
      )}
    >
      <div
        className={cn(
          "flex max-w-[85%] rounded-2xl border p-4 shadow-lg md:max-w-[75%]",
          isUser
            ? "rounded-tr-sm border-blue-300 bg-gradient-to-br from-blue-500 to-blue-600 text-white"
            : isEmergency
              ? "rounded-tl-sm border-red-300 bg-gradient-to-br from-red-500 to-red-600 text-white shadow-red-200"
              : "rounded-tl-sm border-purple-300 bg-gradient-to-br from-purple-500 to-purple-600 text-white",
        )}
      >
        <div className="flex w-full gap-3">
          {!isUser && (
            <div
              className={cn(
                "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-white backdrop-blur-sm",
                isEmergency ? "animate-pulse bg-red-200" : "bg-white/20",
              )}
            >
              {isEmergency ? (
                <AlertTriangle className="h-5 w-5" />
              ) : (
                <Bot className="h-5 w-5" />
              )}
            </div>
          )}
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">
              {message.content}
            </div>
            {!isUser && (
              <div className="mt-3 rounded-lg border border-white/20 bg-white/10 p-2 text-xs text-white/90">
                <p className="font-medium">⚠️ Medical Information Disclaimer</p>
                <p className="mt-1">
                  This information is for educational purposes only and should
                  not replace professional medical advice. Always consult
                  healthcare professionals for medical decisions.
                </p>
              </div>
            )}
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-white/70">
                {new Date(message.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              {message.aiProvider && (
                <span className="rounded bg-white/10 px-2 py-1 text-xs text-white/60">
                  {message.aiProvider}
                </span>
              )}
            </div>
          </div>
          {isUser && (
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm">
              <User className="h-5 w-5" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ========== ChatInput Component ==========
const ChatInput = ({ onSendMessage, isLoading }) => {
  const [message, setMessage] = useState("");
  const inputRef = useRef(null);

  const handleSubmit = () => {
    if (message.trim() && !isLoading) {
      onSendMessage(message.trim());
      setMessage("");
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Sample questions for medical chatbot
  const sampleQuestions = [
    "What are symptoms of liver problems?",
    "How to maintain good liver health?",
    "What foods are good for liver?",
    "Signs of fatty liver disease",
    "Common causes of headaches",
    "How to manage high blood pressure?",
  ];

  return (
    <div className="border-t bg-background/50 backdrop-blur-sm">
      {message === "" && (
        <div className="px-4 pb-2 pt-3">
          <p className="mb-2 text-xs text-muted-foreground">💡 Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {sampleQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => setMessage(question)}
                className="rounded-full bg-accent px-3 py-1 text-xs text-accent-foreground transition-colors hover:bg-primary/10 hover:text-primary"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex items-end space-x-3 p-4">
        <div className="relative flex-1">
          <textarea
            ref={inputRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Describe your symptoms or ask about health topics..."
            className="max-h-32 min-h-[44px] w-full resize-none rounded-2xl border border-border bg-background px-4 py-3 pr-12 text-black shadow-sm transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            disabled={isLoading}
            rows={1}
            style={{ height: "auto" }}
            onInput={(e) => {
              e.target.style.height = "auto";
              e.target.style.height =
                Math.min(e.target.scrollHeight, 128) + "px";
            }}
          />
          <div className="absolute right-3 top-3 text-xs text-muted-foreground">
            Cohere AI
          </div>
        </div>
        <button
          onClick={handleSubmit}
          disabled={!message.trim() || isLoading}
          className="flex items-center gap-2 rounded-2xl bg-primary px-6 py-3 text-primary-foreground shadow-lg transition-all duration-200 hover:bg-primary/90 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <MessageSquare className="h-5 w-5" />
          )}
          Send
        </button>
      </div>
    </div>
  );
};

// ========== API Status Component ==========
const APIStatus = ({ isConfigured }) => (
  <div className="flex items-center gap-2">
    <div
      className={`flex items-center gap-2 rounded-lg px-3 py-1 text-sm ${
        isConfigured
          ? "border border-green-200 bg-green-100 text-green-700"
          : "border border-yellow-200 bg-yellow-100 text-yellow-700"
      }`}
    >
      <div
        className={`h-2 w-2 rounded-full ${isConfigured ? "bg-green-500" : "bg-yellow-500"}`}
      />
      {isConfigured ? "Cohere Connected" : "API Key Required"}
    </div>
  </div>
);

// ========== Main ChatPage Component ==========
const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [emergencyAlert, setEmergencyAlert] = useState(null);
  const messagesEndRef = useRef(null);

  // Check if API key is configured
  const isAPIConfigured = COHERE_CONFIG.apiKey && COHERE_CONFIG.apiKey !== "";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Check for emergency keywords
  const checkEmergencyKeywords = (message) => {
    const lowerMessage = message.toLowerCase();
    for (const [keyword, response] of Object.entries(EMERGENCY_KEYWORDS)) {
      if (lowerMessage.includes(keyword)) {
        return response;
      }
    }
    return null;
  };

  // Enhanced medical prompt for better responses
  const createMedicalPrompt = (userMessage, conversationHistory = []) => {
    return `You are a knowledgeable and empathetic medical AI assistant specializing in providing accurate, helpful medical information. Please respond to the following medical question or concern:

Guidelines for your response:
1. Be informative but always emphasize the importance of consulting healthcare professionals
2. Show empathy and understanding for health concerns
3. Provide practical, evidence-based advice when appropriate
4. Clearly mention when symptoms might be serious and require immediate attention
5. Focus on liver health when relevant, as this is a specialty area
6. Keep responses comprehensive but accessible to patients
7. Include relevant warning signs or red flags when applicable
8. Suggest when to seek medical care (urgent vs routine)

Patient's question or concern: "${userMessage}"

Please provide a helpful, medically accurate response.`;
  };

  // Cohere API call
  const callCohere = async (userMessage, conversationHistory = []) => {
    try {
      console.log("Calling Cohere Chat API...");

      // Build chat history for Cohere
      const chatHistory = conversationHistory.map((msg) => ({
        role: msg.role === "user" ? "USER" : "CHATBOT",
        message: msg.content,
      }));

      // Create system message for medical context
      const systemMessage = `You are a knowledgeable and empathetic medical AI assistant specializing in providing accurate, helpful medical information. 

Guidelines for your responses:
1. Be informative but always emphasize the importance of consulting healthcare professionals
2. Show empathy and understanding for health concerns
3. Provide practical, evidence-based advice when appropriate
4. Clearly mention when symptoms might be serious and require immediate attention
5. Focus on liver health when relevant, as this is a specialty area
6. Keep responses comprehensive but accessible to patients
7. Include relevant warning signs or red flags when applicable
8. Suggest when to seek medical care (urgent vs routine)

Always provide helpful, medically accurate responses while emphasizing the importance of professional medical consultation.`;

      const response = await fetch(COHERE_CONFIG.endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${COHERE_CONFIG.apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          model: "command-r-plus", // Using command-r-plus which supports chat API
          message: userMessage,
          chat_history: chatHistory,
          preamble: systemMessage,
          temperature: 0.3, // Lower temperature for more consistent medical advice
          max_tokens: 500,
          k: 0,
          p: 1,
          frequency_penalty: 0,
          presence_penalty: 0,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || `Cohere API error: ${response.status}`,
        );
      }

      const data = await response.json();
      console.log("Cohere Response:", data);

      if (!data.text) {
        throw new Error("No response text from Cohere API");
      }

      return data.text.trim();
    } catch (error) {
      console.error("Cohere API Error:", error);
      throw new Error(`Cohere connection failed: ${error.message}`);
    }
  };

  // Handle sending messages
  const handleSendMessage = async (content) => {
    if (!content.trim()) return;

    // Check if API is configured
    if (!isAPIConfigured) {
      setError(
        "Please configure your Cohere API key in the COHERE_CONFIG object to use the medical chatbot.",
      );
      return;
    }

    // Check for emergency keywords first
    const emergencyResponse = checkEmergencyKeywords(content);
    if (emergencyResponse) {
      setEmergencyAlert(emergencyResponse);
    }

    const userMessage = {
      id: uuidv4(),
      content,
      role: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      // Get recent conversation history for context
      const recentMessages = messages.slice(-8); // Last 8 messages for context

      const aiResponse = await callCohere(content, recentMessages);

      const assistantMessage = {
        id: uuidv4(),
        content: aiResponse,
        role: "assistant",
        timestamp: new Date(),
        isEmergency: !!emergencyResponse,
        aiProvider: COHERE_CONFIG.name,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error getting AI response:", error);
      setError(`${COHERE_CONFIG.name} error: ${error.message}`);

      // Fallback response
      const fallbackMessage = {
        id: uuidv4(),
        content: `I'm experiencing technical difficulties with the Cohere API. For medical concerns, please consult with healthcare professionals directly. If this is an emergency, please call emergency services immediately.`,
        role: "assistant",
        timestamp: new Date(),
        isEmergency: true,
        aiProvider: "System",
      };
      setMessages((prev) => [...prev, fallbackMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (messages.length > 0) {
      setMessages([]);
      setError(null);
      setEmergencyAlert(null);
    }
  };

  return (
    <div className="min-h-screen bg-background py-4">
      <div className="container mx-auto max-w-5xl px-4">
        {/* Header */}
        <div className="mb-6 text-center">
          <h1 className="mb-2 text-4xl font-bold text-primary">
            Medical AI Assistant
          </h1>
          <p className="text-lg text-muted-foreground">
            Powered by Cohere AI for accurate medical guidance
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Specialized in liver health and general medical information • Always
            consult healthcare professionals
          </p>
        </div>

        {/* Emergency Alert */}
        {emergencyAlert && (
          <EmergencyAlert
            message={emergencyAlert}
            onDismiss={() => setEmergencyAlert(null)}
          />
        )}

        {/* Main Chat Container */}
        <div className="flex h-[calc(100vh-250px)] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl backdrop-blur-lg">
          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-border bg-background/60 p-4 backdrop-blur-sm">
            <h2 className="flex items-center gap-2 text-xl font-semibold text-primary">
              <Bot className="h-6 w-6" />
              Cohere Medical Assistant
            </h2>
            <div className="flex items-center gap-4">
              <APIStatus isConfigured={isAPIConfigured} />
              <button
                onClick={handleClearChat}
                className="flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm text-muted-foreground shadow-sm transition-all duration-200 hover:bg-accent hover:text-primary disabled:opacity-50"
                disabled={messages.length === 0}
              >
                <Trash2 className="h-4 w-4" />
                Clear Chat
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-background p-6 backdrop-blur-sm">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center space-y-6 text-center">
                <div className="rounded-full bg-primary/10 p-6 text-primary shadow-2xl">
                  <Bot className="h-12 w-12" />
                </div>
                <div className="max-w-2xl space-y-3">
                  <h3 className="text-2xl font-bold text-primary">
                    Welcome to Cohere Medical AI Assistant
                  </h3>
                  <p className="text-lg leading-relaxed text-muted-foreground">
                    Ask about symptoms, liver health, medications, preventive
                    care, or general health questions. I provide evidence-based
                    medical information powered by Cohere's advanced AI
                    technology.
                  </p>
                  {!isAPIConfigured && (
                    <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-sm">
                      <p className="mb-1 font-semibold text-yellow-800">
                        ⚠️ API Configuration Required
                      </p>
                      <p className="text-yellow-700">
                        Please add your Cohere API key to the COHERE_CONFIG
                        object to start using the medical assistant. You can get
                        a free API key from{" "}
                        <a
                          href="https://cohere.ai"
                          className="underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          cohere.ai
                        </a>
                      </p>
                    </div>
                  )}
                  <div className="mt-6 grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                      <p className="mb-2 font-semibold text-primary">
                        🩺 Medical Topics
                      </p>
                      <ul className="space-y-1 text-primary">
                        <li>• Symptom assessment</li>
                        <li>• Liver health & diseases</li>
                        <li>• Medication information</li>
                        <li>• Preventive care tips</li>
                      </ul>
                    </div>
                    <div className="rounded-xl border border-accent bg-accent/50 p-4">
                      <p className="mb-2 font-semibold text-accent-foreground">
                        💡 Example Questions
                      </p>
                      <ul className="space-y-1 text-accent-foreground">
                        <li>• "What causes liver pain?"</li>
                        <li>• "Signs of fatty liver disease"</li>
                        <li>• "How to improve liver health?"</li>
                        <li>• "When to see a doctor?"</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))
            )}

            {/* Error Display */}
            {error && (
              <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-4 text-center shadow-lg">
                <div className="mb-2 flex items-center justify-center gap-2 font-medium text-destructive">
                  <AlertTriangle className="h-5 w-5" />
                  Connection Error
                </div>
                <p className="text-sm text-destructive-foreground">{error}</p>
                <p className="mt-2 text-xs text-destructive-foreground">
                  Please check your API configuration or try again later.
                </p>
              </div>
            )}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex items-center justify-center py-6">
                <div className="flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-6 py-3 shadow-lg backdrop-blur-sm">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <span className="font-medium text-primary">
                    Cohere AI is analyzing your medical question...
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
        </div>

        {/* Footer Disclaimers */}
        <div className="mt-6 space-y-2 text-center">
          <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-sm">
            <p className="mb-1 font-semibold text-yellow-800">
              ⚠️ Important Medical Disclaimer
            </p>
            <p className="text-yellow-700">
              This AI provides general health information for educational
              purposes only. It is not a substitute for professional medical
              advice, diagnosis, or treatment. Always consult qualified
              healthcare providers for medical decisions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
