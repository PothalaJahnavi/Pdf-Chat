import React from "react";

export default function MessageBubble({
  sender,
  text,
}: {
  sender: "user" | "bot";
  text: string;
}) {
  // Format bot responses to look more chat-like
  const formatBotResponse = (text: string) => {
    if (sender === "bot") {
      // Check if it's a context-based response
      if (text.includes("Here's what I found related to your question:")) {
        const parts = text.split("Here's what I found related to your question:");
        const intro = parts[0];
        const contexts = parts[1]?.trim();
        
        if (contexts) {
          // Split contexts and format them nicely
          const contextList = contexts.split("\n\n").filter(c => c.trim());
          
          return (
            <div className="bot-response">
              <p className="response-intro">Here's what I found related to your question:</p>
              <div className="context-chunks">
                {contextList.map((context, index) => (
                  <div key={index} className="context-chunk">
                    <span className="chunk-number">[{index + 1}]</span>
                    <span className="chunk-text">{context}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        }
      }
      
      // For other bot responses, just return the text
      return <p>{text}</p>;
    }
    
    // For user messages, return as is
    return <p>{text}</p>;
  };

  return (
    <div className={`message-bubble ${sender}`}>
      {formatBotResponse(text)}
    </div>
  );
}
