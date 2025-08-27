import { useEffect } from "react";
import "./App.css";

import { useChatInteract, useChatSession, useChatMessages } from "@chainlit/react-client";
import AudioComponent from "./AudioComponent";

function App() {
  const { connect, disconnect, session, chatProfile } = useChatSession();
  const { sendMessage } = useChatInteract();
  const { messages } = useChatMessages();

  const connected = !!session;

  useEffect(() => {
    console.log("Session updated:", session);
    // Auto-connect when component mounts
    if (!connected) {
      connect({ userEnv: {} });
    }
  }, [session, connected, connect]);

  return (
    <div className="App">
      <h2>Chainlit Audio Recorder</h2>
      <p>Status: {connected ? "✅ Connected" : "❌ Disconnected"}</p>

      {!connected ? (
        <button onClick={() => connect({ userEnv: {} })}>Connect</button>
      ) : (
        <>
          <button onClick={disconnect}>Disconnect</button>
          <button
            onClick={() =>
              sendMessage({
                name: "User",
                type: "user_message",
                output: "Hello from React!"
              })
            }
          >
            Send Test Message
          </button>
        </>
      )}
      
      <AudioComponent />

      {/* Display messages from backend */}
      <div style={{ marginTop: '20px', padding: '10px', border: '1px solid #ccc', borderRadius: '5px' }}>
        <h3>Messages from Backend:</h3>
        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
          {messages.map((message, index) => (
            console.log(message),
            <div key={index} style={{ 
              padding: '5px', 
              margin: '5px 0', 
              backgroundColor: message.type === 'user_message' ? '#e3f2fd' : '#f3e5f5',
              borderRadius: '3px' 
            }}>
              <strong>{message.steps?.[0]?.name || 'System'}:</strong> {message.steps?.[0]?.output}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
