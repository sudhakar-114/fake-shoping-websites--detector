// background.js
// Handles AI trust scoring and stores results in Chrome storage.

// --- Hybrid trust score function ---
async function getSimulatedTrustScore(url) {
  const apiKey = ""; // Put Gemini API key here (or leave empty for demo)
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  // Prompt for Gemini
  const prompt = `As a website security analyzer, evaluate the hypothetical trust level of this URL and give a JSON like:
  {"score": 85, "reason": "Professional design, secure connection."}
  
  URL: ${url}`;

  // If no key → fallback immediately
  if (!apiKey) {
    return fallbackTrustScore(url);
  }

  try {
    const payload = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            "score": { "type": "NUMBER" },
            "reason": { "type": "STRING" }
          }
        }
      }
    };

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error(`AI API error! Status: ${response.status}`);

    const result = await response.json();

    if (
      result.candidates &&
      result.candidates[0]?.content?.parts?.[0]?.text
    ) {
      return JSON.parse(result.candidates[0].content.parts[0].text);
    }

    console.error("Unexpected AI response:", result);
    return fallbackTrustScore(url);

  } catch (err) {
    console.error("Error calling AI:", err);
    return fallbackTrustScore(url);
  }
}

// --- Fallback: random trust score for demo ---
function fallbackTrustScore(url) {
  const score = Math.floor(Math.random() * 100);
  let reason = "Simulated trust score for testing.";

  if (url.includes("amazon")) reason = "Popular site, likely trustworthy.";
  if (url.includes("discount")) reason = "Suspicious keyword in URL.";

  return { score, reason };
}

// --- Listen for content.js messages ---
chrome.runtime.onMessage.addListener(async (request) => {
  if (request.action === "checkUrlOnLoad") {
    const urlToCheck = request.url;

    // Prevent repeated calls within 5s
    const lastChecked = (await chrome.storage.local.get("lastCheckedUrlData")).lastCheckedUrlData;
    if (lastChecked && lastChecked.url === urlToCheck && Date.now() - lastChecked.timestamp < 5000) {
      console.log("Skipping redundant check:", urlToCheck);
      chrome.action.openPopup();
      return;
    }

    await chrome.storage.local.set({
      lastCheckedUrlData: { url: urlToCheck, timestamp: Date.now() }
    });

    const trustData = await getSimulatedTrustScore(urlToCheck);

    await chrome.storage.local.set({
      currentUrlTrust: trustData,
      lastVisitedUrl: urlToCheck
    });

    chrome.action.openPopup();
  }
});
