const { onRequest } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const cors = require("cors")({ origin: true });

admin.initializeApp();

// Helper to verify auth token and retrieve custom claims
async function verifyAuth(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized: Missing or malformed Auth header");
  }
  const token = authHeader.split("Bearer ")[1];
  try {
    // In local dev/emulator environment with dummy tokens, bypass full validation or use mock details
    if (token === "dummy-jwt-token" && process.env.FUNCTIONS_EMULATOR === "true") {
      return {
        uid: "dummy-uid-fan",
        role: "fan",
        email: "fan@stadiummind.example.com"
      };
    } else if (token === "dummy-jwt-token-organizer" && process.env.FUNCTIONS_EMULATOR === "true") {
      return {
        uid: "dummy-uid-organizer",
        role: "organizer",
        email: "admin@stadiummind.example.com"
      };
    }
    const decodedToken = await admin.auth().verifyIdToken(token);
    return decodedToken;
  } catch (error) {
    throw new Error("Unauthorized: Invalid token: " + error.message);
  }
}

// Helper to enforce rate limiting per user in Firestore
async function checkRateLimit(uid) {
  const db = admin.firestore();
  const limitRef = db.collection("rate_limits").doc(uid);
  const now = Date.now();
  
  await db.runTransaction(async (transaction) => {
    const doc = await transaction.get(limitRef);
    let timestamps = [];
    if (doc.exists) {
      timestamps = doc.data().timestamps || [];
    }
    
    // Filter timestamps within the last 60 seconds
    timestamps = timestamps.filter(t => now - t < 60000);
    
    if (timestamps.length >= 15) { // 15 requests per minute limit
      throw new Error("RateLimitExceeded: Max 15 requests per minute.");
    }
    
    timestamps.push(now);
    transaction.set(limitRef, { timestamps }, { merge: true });
  });
}

/**
 * Cloud Function to securely generate AI responses
 * Accesses GEMINI_API_KEY from environment secrets
 */
exports.generateAiResponse = onRequest({ secrets: ["GEMINI_API_KEY"] }, (req, res) => {
  cors(req, res, async () => {
    try {
      // 1. Verify User Token
      let decodedToken;
      try {
        decodedToken = await verifyAuth(req);
      } catch (authErr) {
        return res.status(401).send({ error: authErr.message });
      }
      
      const uid = decodedToken.uid;
      const userRole = decodedToken.role || "fan";
      
      // 2. Enforce Role check for specific agents
      const { agentType, context, customApiKey } = req.body;
      
      if (agentType === "organizer-decision") {
        if (userRole !== "organizer" && userRole !== "staff") {
          return res.status(403).send({ error: "Forbidden: Decision Support queries restricted to staff or organizers." });
        }
      }
      
      // 3. Enforce Rate Limiting
      try {
        await checkRateLimit(uid);
      } catch (rateErr) {
        if (rateErr.message.includes("RateLimitExceeded")) {
          return res.status(429).send({ error: rateErr.message });
        }
        throw rateErr;
      }
      
      // 4. Determine which API key to use
      // Prioritize the server-side environment secret. If none, use customApiKey (if provided by client in demo)
      const apiKey = process.env.GEMINI_API_KEY || customApiKey;
      if (!apiKey) {
        return res.status(500).send({ error: "Configuration Error: Gemini API key is missing on the server." });
      }
      
      // 5. Build prompts and payload
      const systemInstruction = context.systemInstruction || "";
      const prompt = context.prompt || "";
      
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
      const requestBody = {
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemInstruction}\n\n${prompt}` }]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 800
        }
      };
      
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        const errText = await response.text();
        return res.status(502).send({ error: `Gemini API reported error: ${errText}` });
      }
      
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        return res.status(502).send({ error: "Invalid response layout from Gemini API" });
      }
      
      return res.send({ text });
    } catch (err) {
      console.error("Cloud Function Error:", err);
      return res.status(500).send({ error: "Internal Server Error: " + err.message });
    }
  });
});

/**
 * Cloud Function to safely set user roles via custom claims
 * Accessible only by users holding the 'organizer' role claim
 */
exports.setUserRole = onRequest((req, res) => {
  cors(req, res, async () => {
    try {
      // 1. Verify caller identity
      let decodedToken;
      try {
        decodedToken = await verifyAuth(req);
      } catch (authErr) {
        return res.status(401).send({ error: authErr.message });
      }
      
      // 2. Ensure only organizers/admins can elevate roles
      const callerRole = decodedToken.role;
      if (callerRole !== "organizer" && callerRole !== "admin") {
        return res.status(403).send({ error: "Forbidden: Only organizers can manage roles" });
      }
      
      // 3. Extract inputs
      const { targetUid, role } = req.body;
      if (!targetUid || !role) {
        return res.status(400).send({ error: "Bad Request: Missing targetUid or role" });
      }
      
      if (!["fan", "volunteer", "staff", "organizer"].includes(role)) {
        return res.status(400).send({ error: "Bad Request: Invalid role specified" });
      }
      
      // 4. Set Custom User Claims
      await admin.auth().setCustomUserClaims(targetUid, { role });
      return res.send({ success: true, message: `Successfully assigned role ${role} to user ${targetUid}` });
    } catch (err) {
      console.error("Cloud Function Error:", err);
      return res.status(500).send({ error: "Internal Server Error: " + err.message });
    }
  });
});
