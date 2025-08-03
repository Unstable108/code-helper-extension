document.addEventListener('DOMContentLoaded', function() {
  const analyzeBtn = document.getElementById('analyzeBtn');
  const settingsBtn = document.getElementById('settingsBtn');
  const helpBtn = document.getElementById('helpBtn');
  const status = document.getElementById('status');
  
  // Check if we're on a supported platform
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    const url = tabs[0].url;
    const supportedSites = [
      'leetcode.com', 
      'geeksforgeeks.org', 
      'hackerrank.com'
    ];
    
    const currentSite = supportedSites.find(site => url.includes(site));
    
    if (currentSite) {
      status.textContent = `Active on ${currentSite}`;
      status.className = 'status active';
      analyzeBtn.disabled = false;
    } else {
      status.textContent = 'Navigate to a coding platform';
      status.className = 'status inactive';
      analyzeBtn.disabled = true;
    }
  });
  
  // Analyze code button
  analyzeBtn.addEventListener('click', function() {
    const originalText = analyzeBtn.textContent;
    analyzeBtn.textContent = '⏳ Analyzing...';
    analyzeBtn.disabled = true;
    
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      chrome.tabs.sendMessage(tabs[0].id, {action: 'analyzeCode'}, function(response) {
        setTimeout(() => {
          analyzeBtn.textContent = originalText;
          analyzeBtn.disabled = false;
          window.close();
        }, 1000);
      });
    });
  });
  
  // Settings button
  settingsBtn.addEventListener('click', function() {
    chrome.tabs.create({
      url: chrome.runtime.getURL('options.html')
    });
  });
  
  // Help button
  helpBtn.addEventListener('click', function() {
    chrome.tabs.create({
      url: 'https://github.com/your-repo/ai-code-helper#readme'
    });
  });
});