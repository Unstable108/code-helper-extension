// Service worker for AI API communication
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getAIHelp') {
    fetchAIResponse(request.code, request.error)
      .then(response => sendResponse({success: true, data: response}))
      .catch(error => sendResponse({success: false, error: error.message}));
    return true; // Keep message channel open
  }
});

async function fetchAIResponse(code, error) {
  const API_URL = 'https://api-inference.huggingface.co/models/codellama/CodeLlama-7b-hf';
  
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer YOUR_HF_TOKEN', // Replace with your token
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        inputs: `Debug this code and suggest fixes:

Code:
${code}

Error:
${error}

Please provide:
1. Error explanation
2. Specific fix suggestions
3. Improved code if possible`,
        parameters: { 
          max_new_tokens: 300,
          temperature: 0.7,
          return_full_text: false
        }
      })
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('AI API Error:', error);
    throw error;
  }
}

// Optimize memory usage
chrome.runtime.onStartup.addListener(() => {
  console.log('AI Code Helper extension started');
});

// Clean up when extension is disabled/removed
chrome.runtime.onSuspend.addListener(() => {
  console.log('AI Code Helper extension suspended');
});