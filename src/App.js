//import React, { useState } from "react";
import React, { useEffect, useRef, useState } from "react";
import { KalturaAvatarSession } from "@unisphere/models-sdk-js";
import "./App.css";

/**
 * Simulated Agent → emits structured event
function runAgent(input) {
  return {
    type: "response.completed",
    payload: {
      text: `Here’s a simple explanation: ${input} is influenced by supply, demand, and broader economic forces.`
    }
  };
}
 */

function runAgent(input) {
  const normalized = input.toLowerCase();

  let text = "I'm not sure how to answer that yet.";

  if (normalized.includes("inflation")) {
    text = `Sure — here’s inflation in 3 simple steps:

1. Prices rise over time.
2. Your money buys less than before.
3. This happens due to supply, demand, and economic policy.`;
  }

  else if (normalized.includes("password")) {
    text = `Here’s how to reset your password:

1. Go to the login page and click “Forgot Password”.
2. Enter your email address.
3. Follow the reset link sent to your inbox.
4. Create a new secure password.`;
  }

  else if (normalized.includes("employee")) {
    text = `Let’s walk through setting up a new employee account:

1. Create the user profile in the system.
2. Assign the appropriate role and permissions.
3. Send a welcome email with login instructions.`;
  }

  return {
    type: "response.completed",
    payload: { text }
  };
}

function sanitizeForSpeech(text) {
  return text
    .replace(/\n/g, " ")     // remove line breaks
    .replace(/\s+/g, " ")    // collapse extra spaces
    .trim();
}

/**
 * Renderer Components

function TextRenderer({ event }) {
  if (!event) return null;

  return (
    <div className="renderer-card">
      <div className="renderer-header">Renderer: Text</div>
      <div className="renderer-body">
        {event.payload.text}
      </div>
    </div>
  );
}
 */

function TextRenderer({ event }) {
  const [displayText, setDisplayText] = React.useState("");

  React.useEffect(() => {
    if (!event) return;

    const fullText = event.payload.text;
    let index = 0;

    setDisplayText("");

    const interval = setInterval(() => {
      index += Math.floor(Math.random() * 3) + 1;
      setDisplayText(fullText.slice(0, index));

      if (index >= fullText.length) {
        clearInterval(interval);
      }
    }, 15); // speed (lower = faster)

    return () => clearInterval(interval);
  }, [event]);

  if (!event) return null;

  return (
    <div className="renderer-card">
      <div className="renderer-header">Renderer: Text</div>
      <div className="renderer-body">
        {displayText}
        <span className="cursor">|</span>
      </div>
    </div>
  );
}

function AvatarRenderer({ event }) {
  const [status, setStatus] = useState("Initializing...");
  console.log("*** Initializing 1 ...");
  const sessionRef = useRef(null);
  var initializedRef = useRef(false);

useEffect(() => {
  async function init() {
    if (initializedRef.current) return; // ✅ prevents double init
    initializedRef.current = true;
    console.log("*** Initializingi 2...");

    try {
        const token = "djJ8NDY0NjEwM3x4aQMnaeGNwXZNcxqFgJ2C_1lmc6CIfAAu0Go0auY5Dz8p1VrmWZTynJ3y3e69I2jBZzEz19tq0D6hNe1Y59sgxtkppFDWs37UTFeea-Dz-c7o3mTm3gmJ3LTDIMXWr-i_RBIauJq9NVdtMUyKnOaV2ZuVQ5ZcTfuFLK1SLDLObg==";
        const AVATAR_ID = "life_coach";
        const VOICE_ID = "YSFfhwyQZSUDkL1LJV1j";

      const session = new KalturaAvatarSession(token, {
        baseUrl: "https://api.avatar.us.kaltura.ai/v1/avatar-session",
      });

      await session.createSession({
        avatarId: AVATAR_ID,
        voiceId: VOICE_ID,
        videoContainerId: "avatar-container",
      });

      sessionRef.current = session;
      setStatus("🟢 Connected");
    } catch (e) {
      console.error(e);
      setStatus("🔴 Error");
    }
  }

  setTimeout(() => {
    init();
  }, 50);

  return () => {
    sessionRef.current?.endSession?.();
    initializedRef.current = false; // reset on unmount
  };
}, []);


useEffect(() => {
  async function runSpeech() {

    function speakAndWait(session, text) {
      return new Promise((resolve) => {
        session.sayText(text);

        //const duration = Math.max(1500, text.length * 60);
        const duration = text.length * 80;
        console.log("*** timeout:", duration);

        setTimeout(resolve, duration);
      });
    }

    function splitByLines(text) {
      return text
        .split("\n")
        .map(line => line.trim())
        .filter(Boolean);
    }

    if (event && sessionRef.current) {

      const speechText = sanitizeForSpeech(event.payload.text);
      const lines = splitByLines(event.payload.text);

      for (const line of lines) {
        if (!line) continue;

        console.log("*** Avatar speech:", line);

        await speakAndWait(sessionRef.current, line);

        // optional pause between lines
        await new Promise(r => setTimeout(r, 250));
      }
    }
  }

  runSpeech();
}, [event]);

/*
  // 🔊 Speak on new agent event
  useEffect(() => {
    function speakAndWait(session, text) {
       return new Promise((resolve) => {
         session.sayText(text);

         // crude but effective timing estimate
         const duration = Math.max(1500, text.length * 60);
         //const duration = text.length * 40;
         console.log("*** timeout: ", duration);

         setTimeout(resolve, duration);
       });
    };

    function splitByLines(text) {
      return text
        .split("\n")
        .map(line => line.trim())
        .filter(Boolean);
    };

    if (event && sessionRef.current) {

      const speechText = sanitizeForSpeech(event.payload.text);
      //const lines = splitByLines(speechText);
      const lines = splitByLines(event.payload.text);

      for (const line of lines) {
        if (!line) continue;

        speakAndWait(sessionRef.current, line);
        setTimeout(250);

        console.log("*** Avatar speech: " + line);
      }


      //sessionRef.current.sayText(speechText);
      //speakAndWait(sessionRef.current, speechText);
      //console.log("*** Avatar speech: " + speechText);
      //sessionRef.current.sayText(event.payload.text);
      //speakAndWait(sessionRef.current, "This is the end");
    }
  }, [event]);
*/
  return (
    <div className="renderer-card">
      <div className="renderer-header">
        Renderer: Avatar (Kaltura)
      </div>

      <div className="avatar-box">
        <div className="status">{status}</div>

        {/* IMPORTANT: this MUST match videoContainerId */}
        <div
          id="avatar-container"
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
}

//export default AvatarRenderer;

/**
 * Generic Renderer Wrapper (pluggable pattern)
 */
function Renderer({ type, event }) {
  switch (type) {
    case "text":
      return <TextRenderer event={event} />;
    case "avatar":
      return <AvatarRenderer event={event} />;
    default:
      return null;
  }
}

export default function App() {
  const [input, setInput] = useState("");
  const [responseEvent, setResponseEvent] = useState(null);

  // Renderer registry (ADK-style)
  const [renderers, setRenderers] = useState([
    { id: "text", enabled: true },
    { id: "avatar", enabled: false }
  ]);

  const handleSend = () => {
    if (!input.trim()) return;

    const event = runAgent(input);

    // simulate async agent execution
    setTimeout(() => {
      setResponseEvent(event);
    }, 500);

    setInput("");
  };

  const toggleRenderer = (id) => {
    setRenderers((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      )
    );
  };

  return (
    <div className="app">
      {/* HEADER */}
      <header className="header">
        <div className="title">ADK Renderer-Based UI Demo</div>

        <div className="renderer-toggles">
          {renderers.map((r) => (
            <label key={r.id}>
              <input
                type="checkbox"
                checked={r.enabled}
                onChange={() => toggleRenderer(r.id)}
              />
              {r.id}
            </label>
          ))}
        </div>
      </header>

      {/* RESPONSE STREAM */}
      <div className="stream-container">
        <div className="stream-header">
          Response Stream (agent.response.completed)
        </div>

        <div className="renderer-grid">
          {renderers
            .filter((r) => r.enabled)
            .map((r) => (
              <Renderer
                key={r.id}
                type={r.id}
                event={responseEvent}
              />
            ))}
        </div>
      </div>

      {/* INPUT */}
      <div className="input-bar">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Send input to agent..."
        />
        <button onClick={handleSend}>Run Agent</button>
      </div>

      {/* DEV PANEL (optional but powerful) */}
      {responseEvent && (
        <div className="dev-panel">
          <div className="dev-header">Event Payload</div>
          <pre>{JSON.stringify(responseEvent, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
