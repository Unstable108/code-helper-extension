// Chrome Extension Development Guide Application
class ExtensionGuideApp {
    constructor() {
        this.currentSection = 'overview';
        this.currentFile = 'manifest';
        this.currentPlatform = 'leetcode';
        this.codeTemplates = this.initializeCodeTemplates();
        this.init();
    }

    init() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupApp();
            });
        } else {
            this.setupApp();
        }
    }

    setupApp() {
        console.log('Initializing Extension Guide App...');
        this.setupNavigation();
        this.setupFileTabs();
        this.setupPlatformTabs();
        this.setupCopyButtons();
        this.setupDownloadButton();
        this.setupMobileMenu();
        this.initializeSyntaxHighlighting();
        console.log('App initialized successfully');
    }

    // Initialize code templates for different files
    initializeCodeTemplates() {
        return {
            manifest: {
                language: 'json',
                filename: 'manifest.json',
                code: `{
  "manifest_version": 3,
  "name": "AI Code Helper",
  "version": "1.0",
  "description": "AI-powered coding assistant for LeetCode, GeeksforGeeks, and other platforms",
  "permissions": [
    "scripting",
    "activeTab",
    "storage"
  ],
  "background": {
    "service_worker": "background.js"
  },
  "content_scripts": [
    {
      "matches": [
        "https://leetcode.com/*",
        "https://www.geeksforgeeks.org/*",
        "https://www.hackerrank.com/*"
      ],
      "js": ["content.js"],
      "run_at": "document_end"
    }
  ],
  "action": {
    "default_popup": "popup.html",
    "default_title": "AI Code Helper"
  },
  "web_accessible_resources": [
    {
      "resources": ["injected.js"],
      "matches": ["<all_urls>"]
    }
  ]
}`
            },
            background: {
                language: 'javascript',
                filename: 'background.js',
                code: `// Service worker for AI API communication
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
        inputs: \`Debug this code and suggest fixes:

Code:
\${code}

Error:
\${error}

Please provide:
1. Error explanation
2. Specific fix suggestions
3. Improved code if possible\`,
        parameters: { 
          max_new_tokens: 300,
          temperature: 0.7,
          return_full_text: false
        }
      })
    });

    if (!response.ok) {
      throw new Error(\`API Error: \${response.status}\`);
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
});`
            },
            content: {
                language: 'javascript',
                filename: 'content.js',
                code: `// Content script for platform integration
class CodeAssistant {
  constructor() {
    this.platform = null;
    this.selectors = {};
    this.isActive = false;
    this.init();
  }

  init() {
    // Wait for page to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setup());
    } else {
      this.setup();
    }
  }

  setup() {
    this.detectPlatform();
    if (this.platform) {
      this.injectUI();
      this.setupEventListeners();
      this.isActive = true;
    }
  }

  detectPlatform() {
    const hostname = window.location.hostname;
    
    if (hostname.includes('leetcode')) {
      this.platform = 'leetcode';
      this.selectors = {
        codeEditor: '.monaco-editor textarea',
        problemTitle: '[data-cy="question-title"]',
        submitButton: '[data-cy="submit-code-btn"]',
        runButton: '[data-cy="run-code-btn"]',
        errorContainer: '.error-message, .stderr'
      };
    } else if (hostname.includes('geeksforgeeks')) {
      this.platform = 'geeksforgeeks';
      this.selectors = {
        codeEditor: '.CodeMirror-code',
        problemTitle: '.problem-title',
        runButton: '.run-code',
        submitButton: '.submit-code',
        errorContainer: '.compile-error'
      };
    } else if (hostname.includes('hackerrank')) {
      this.platform = 'hackerrank';
      this.selectors = {
        codeEditor: '.monaco-editor',
        problemTitle: '.challenge-title',
        submitButton: '.submit-code',
        runButton: '.run-code',
        errorContainer: '.error-message'
      };
    }
  }

  injectUI() {
    // Create floating help button
    const helpButton = document.createElement('button');
    helpButton.id = 'ai-code-helper-btn';
    helpButton.innerHTML = '🤖 AI Help';
    helpButton.style.cssText = \`
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      background: linear-gradient(135deg, #007bff, #6f42c1);
      color: white;
      border: none;
      padding: 12px 16px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      font-size: 14px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      transition: all 0.3s ease;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    \`;

    document.body.appendChild(helpButton);
  }

  setupEventListeners() {
    const helpButton = document.getElementById('ai-code-helper-btn');
    if (helpButton) {
      helpButton.addEventListener('click', () => this.getCodeHelp());
    }
  }

  async getCodeHelp() {
    // Simulate AI help functionality
    alert('AI Code Helper activated! This would analyze your code and provide suggestions.');
  }
}

// Initialize the assistant
new CodeAssistant();`
            },
            'popup-html': {
                language: 'markup',
                filename: 'popup.html',
                code: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      width: 320px;
      padding: 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }
    
    .header {
      text-align: center;
      margin-bottom: 24px;
    }
    
    .header h2 {
      margin: 0 0 8px 0;
      font-size: 20px;
      font-weight: 600;
    }
    
    .header p {
      margin: 0;
      opacity: 0.9;
      font-size: 14px;
    }
    
    .status {
      padding: 12px 16px;
      border-radius: 8px;
      margin-bottom: 20px;
      font-weight: 500;
      font-size: 14px;
      text-align: center;
    }
    
    .status.active { 
      background: rgba(40, 167, 69, 0.2);
      border: 1px solid rgba(40, 167, 69, 0.4);
    }
    
    .status.inactive { 
      background: rgba(220, 53, 69, 0.2);
      border: 1px solid rgba(220, 53, 69, 0.4);
    }
    
    .btn {
      width: 100%;
      padding: 12px 16px;
      background: rgba(255, 255, 255, 0.2);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 8px;
      cursor: pointer;
      margin-bottom: 12px;
      font-weight: 500;
      font-size: 14px;
      transition: all 0.3s ease;
    }
    
    .btn:hover:not(:disabled) { 
      background: rgba(255, 255, 255, 0.3);
      transform: translateY(-1px);
    }
    
    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    
    .btn.primary {
      background: rgba(0, 123, 255, 0.8);
      border-color: rgba(0, 123, 255, 0.9);
    }
    
    .btn.primary:hover:not(:disabled) {
      background: rgba(0, 123, 255, 0.9);
    }
    
    .footer {
      font-size: 12px;
      opacity: 0.8;
      text-align: center;
      margin-top: 20px;
      line-height: 1.4;
    }
    
    .features {
      margin-top: 16px;
    }
    
    .feature {
      display: flex;
      align-items: center;
      padding: 8px 0;
      font-size: 13px;
      opacity: 0.9;
    }
    
    .feature::before {
      content: "✓";
      margin-right: 8px;
      color: #28a745;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <div class="header">
    <h2>🤖 AI Code Helper</h2>
    <p>Smart coding assistant</p>
  </div>
  
  <div id="status" class="status inactive">
    Loading...
  </div>
  
  <button id="analyzeBtn" class="btn primary">
    🔍 Analyze Current Code
  </button>
  
  <button id="settingsBtn" class="btn">
    ⚙️ Settings
  </button>
  
  <button id="helpBtn" class="btn">
    ❓ Help & Guide
  </button>
  
  <div class="features">
    <div class="feature">Error detection & debugging</div>
    <div class="feature">Code optimization suggestions</div>
    <div class="feature">Multi-platform support</div>
  </div>
  
  <div class="footer">
    Supported: LeetCode, GeeksforGeeks, HackerRank
  </div>
  
  <script src="popup.js"></script>
</body>
</html>`
            },
            'popup-js': {
                language: 'javascript',
                filename: 'popup.js',        
                code: `document.addEventListener('DOMContentLoaded', function() {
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
      status.textContent = \`Active on \${currentSite}\`;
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
});`
            }
        };
    }

    // Setup main navigation with detailed debugging
    setupNavigation() {
        console.log('Setting up navigation...');
        const navLinks = document.querySelectorAll('.nav-link');
        const sections = document.querySelectorAll('.content-section');
        
        console.log('Found nav links:', navLinks.length);
        console.log('Found sections:', sections.length);

        navLinks.forEach((link, index) => {
            console.log(`Nav link ${index}:`, link.dataset.section);
            
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetSection = link.dataset.section;
                console.log('Clicked nav link for section:', targetSection);
                
                // Update active nav link
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                console.log('Updated active nav link');
                
                // Hide all sections first
                sections.forEach(section => {
                    section.classList.remove('active');
                    console.log('Hiding section:', section.id);
                });
                
                // Show target section
                const targetElement = document.getElementById(targetSection);
                if (targetElement) {
                    targetElement.classList.add('active');
                    console.log('Showing section:', targetSection);
                } else {
                    console.error('Target section not found:', targetSection);
                }
                
                this.currentSection = targetSection;
            });
        });
    }

    // Setup file tabs with detailed debugging
    setupFileTabs() {
        console.log('Setting up file tabs...');
        const tabButtons = document.querySelectorAll('.tab-button');
        const codeContent = document.getElementById('code-content');
        const currentFileName = document.getElementById('current-file');

        console.log('Found tab buttons:', tabButtons.length);
        console.log('Code content element:', codeContent);
        console.log('File name element:', currentFileName);

        tabButtons.forEach((button, index) => {
            const fileKey = button.dataset.file;
            console.log(`Tab button ${index}:`, fileKey);
            
            button.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Clicked file tab:', fileKey);
                
                // Update active tab
                tabButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                console.log('Updated active tab');
                
                // Update code content if template exists
                if (this.codeTemplates[fileKey]) {
                    const template = this.codeTemplates[fileKey];
                    console.log('Found template for:', fileKey);
                    
                    if (codeContent) {
                        // Update content
                        codeContent.textContent = template.code;
                        codeContent.className = `language-${template.language}`;
                        console.log('Updated code content');
                        
                        // Re-highlight syntax
                        if (window.Prism) {
                            window.Prism.highlightElement(codeContent);
                            console.log('Re-highlighted syntax');
                        }
                    }
                    
                    if (currentFileName) {
                        currentFileName.textContent = template.filename;
                        console.log('Updated filename');
                    }
                } else {
                    console.error('Template not found for:', fileKey);
                }
                
                this.currentFile = fileKey;
            });
        });
    }

    // Setup platform tabs with detailed debugging
    setupPlatformTabs() {
        console.log('Setting up platform tabs...');
        const platformTabs = document.querySelectorAll('.platform-tab');
        const platformInfos = document.querySelectorAll('.platform-info');

        console.log('Found platform tabs:', platformTabs.length);
        console.log('Found platform infos:', platformInfos.length);

        platformTabs.forEach((tab, index) => {
            const platform = tab.dataset.platform;
            console.log(`Platform tab ${index}:`, platform);
            
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Clicked platform tab:', platform);
                
                // Update active tab
                platformTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                console.log('Updated active platform tab');
                
                // Hide all platform info sections
                platformInfos.forEach(info => {
                    info.classList.remove('active');
                    console.log('Hiding platform info:', info.id);
                });
                
                // Show selected platform info
                const targetInfo = document.getElementById(`${platform}-info`);
                if (targetInfo) {
                    targetInfo.classList.add('active');
                    console.log('Showing platform info:', `${platform}-info`);
                } else {
                    console.error('Platform info not found:', `${platform}-info`);
                }
                
                this.currentPlatform = platform;
            });
        });
    }

    // Setup copy to clipboard functionality with better feedback
    setupCopyButtons() {
        console.log('Setting up copy buttons...');
        const copyButtons = document.querySelectorAll('.copy-btn');
        
        copyButtons.forEach((button, index) => {
            console.log(`Copy button ${index} found`);
            
            button.addEventListener('click', async (e) => {
                e.preventDefault();
                console.log('Copy button clicked');
                
                try {
                    const codeContent = document.getElementById('code-content');
                    if (!codeContent) {
                        console.error('No code content found');
                        this.showNotification('No code content found', 'error');
                        return;
                    }
                    
                    const textToCopy = codeContent.textContent;
                    console.log('Text to copy length:', textToCopy.length);
                    
                    await navigator.clipboard.writeText(textToCopy);
                    console.log('Text copied to clipboard');
                    
                    // Enhanced visual feedback
                    const originalText = button.textContent;
                    const originalStyles = {
                        backgroundColor: button.style.backgroundColor,
                        color: button.style.color
                    };
                    
                    // Show success state
                    button.textContent = '✓ Copied!';
                    button.style.backgroundColor = '#28a745';
                    button.style.color = 'white';
                    button.classList.add('copied');
                    
                    console.log('Applied success styling');
                    
                    // Reset after delay
                    setTimeout(() => {
                        button.textContent = originalText;
                        button.style.backgroundColor = originalStyles.backgroundColor;
                        button.style.color = originalStyles.color;
                        button.classList.remove('copied');
                        console.log('Reset button styling');
                    }, 2000);
                    
                    this.showNotification('Code copied to clipboard!', 'success');
                    
                } catch (error) {
                    console.error('Failed to copy:', error);
                    this.showNotification('Failed to copy code', 'error');
                }
            });
        });
    }

    // Setup download template functionality
    setupDownloadButton() {
        console.log('Setting up download button...');
        const downloadBtn = document.getElementById('downloadTemplate');
        
        if (downloadBtn) {
            console.log('Download button found');
            downloadBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Download button clicked');
                this.downloadExtensionTemplate();
            });
        } else {
            console.error('Download button not found');
        }
    }

    // Download complete extension template
    downloadExtensionTemplate() {
        console.log('Starting template download...');
        try {
            const files = {};
            
            // Collect all template files
            Object.keys(this.codeTemplates).forEach(key => {
                const template = this.codeTemplates[key];
                files[template.filename] = template.code;
                console.log('Added file to download:', template.filename);
            });

            // Add additional files
            files['README.md'] = this.generateReadme();
            files['options.html'] = this.generateOptionsPage();
            files['options.js'] = this.generateOptionsScript();
            
            console.log('Total files to download:', Object.keys(files).length);

            // Create downloads for each file
            this.createDownloadFiles(files);
            
        } catch (error) {
            console.error('Download error:', error);
            this.showNotification('Failed to download template', 'error');
        }
    }

    // Generate README file
    generateReadme() {
        return `# AI Code Helper Chrome Extension

A lightweight, AI-powered coding assistant for LeetCode, GeeksforGeeks, and other coding platforms.

## Features

- 🤖 AI-powered error detection and debugging
- ⚡ Lightning-fast code analysis
- 🎯 Platform-specific integration
- 💾 Memory-optimized performance
- 🔒 Privacy-focused (local processing when possible)

## Installation

1. Clone or download this repository
2. Get a free API key from Hugging Face
3. Replace \`YOUR_HF_TOKEN\` in \`background.js\` with your API key
4. Open Chrome and go to \`chrome://extensions/\`
5. Enable "Developer mode"
6. Click "Load unpacked" and select this folder

## Supported Platforms

- LeetCode (leetcode.com)
- GeeksforGeeks (geeksforgeeks.org)  
- HackerRank (hackerrank.com)

## Usage

1. Navigate to any supported coding platform
2. Open a coding problem
3. Click the "🤖 AI Help" button that appears
4. Get instant AI-powered suggestions and debugging help

## Configuration

Click the extension icon and select "Settings" to configure:
- API provider and key
- Analysis preferences
- Platform-specific settings

## Privacy & Security

- Your code is sent to AI providers for analysis
- No code is stored permanently
- API keys are stored locally in Chrome
- All communication is encrypted

## Contributing

Feel free to submit issues and pull requests!

## License

MIT License - see LICENSE file for details`;
    }

    // Generate options page
    generateOptionsPage() {
        return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>AI Code Helper - Settings</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto; }
        .section { margin-bottom: 30px; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
        .section h3 { margin-top: 0; color: #333; }
        label { display: block; margin-bottom: 5px; font-weight: 500; }
        input, select, textarea { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; margin-bottom: 15px; }
        button { background: #007bff; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer; }
        button:hover { background: #0056b3; }
        .saved { color: #28a745; font-weight: 500; }
    </style>
</head>
<body>
    <h1>🤖 AI Code Helper Settings</h1>
    
    <div class="section">
        <h3>API Configuration</h3>
        <label for="apiProvider">AI Provider:</label>
        <select id="apiProvider">
            <option value="huggingface">Hugging Face (Recommended)</option>
            <option value="gemini">Google Gemini</option>
            <option value="cohere">Cohere</option>
        </select>
        
        <label for="apiKey">API Key:</label>
        <input type="password" id="apiKey" placeholder="Enter your API key">
        
        <label for="apiEndpoint">Custom Endpoint (Optional):</label>
        <input type="url" id="apiEndpoint" placeholder="https://api-inference.huggingface.co/models/...">
    </div>
    
    <div class="section">
        <h3>Analysis Preferences</h3>
        <label>
            <input type="checkbox" id="autoAnalyze"> Auto-analyze on error detection
        </label>
        <label>
            <input type="checkbox" id="showNotifications"> Show notification alerts
        </label>
        <label>
            <input type="checkbox" id="cacheResponses"> Cache AI responses (saves API calls)
        </label>
    </div>
    
    <div class="section">
        <h3>Platform Settings</h3>
        <label>
            <input type="checkbox" id="enableLeetCode" checked> Enable on LeetCode
        </label>
        <label>
            <input type="checkbox" id="enableGeeksforGeeks" checked> Enable on GeeksforGeeks
        </label>
        <label>
            <input type="checkbox" id="enableHackerRank" checked> Enable on HackerRank
        </label>
    </div>
    
    <button id="saveBtn">💾 Save Settings</button>
    <button id="resetBtn" style="background: #6c757d; margin-left: 10px;">🔄 Reset to Defaults</button>
    
    <div id="status"></div>
    
    <script src="options.js"></script>
</body>
</html>`;
    }

    // Generate options script
    generateOptionsScript() {
        return `document.addEventListener('DOMContentLoaded', function() {
    // Settings page functionality
    console.log('Options page loaded');
});`;
    }

    // Create download files with better error handling
    createDownloadFiles(files) {
        console.log('Creating download files...');
        let downloadCount = 0;
        const totalFiles = Object.keys(files).length;
        
        // Create individual file downloads with slight delays
        Object.keys(files).forEach((filename, index) => {
            setTimeout(() => {
                try {
                    const content = files[filename];
                    const blob = new Blob([content], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = filename;
                    a.style.display = 'none';
                    
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    
                    URL.revokeObjectURL(url);
                    
                    downloadCount++;
                    console.log(`Downloaded ${filename} (${downloadCount}/${totalFiles})`);
                    
                    if (downloadCount === totalFiles) {
                        this.showNotification(`Successfully downloaded ${totalFiles} extension files!`, 'success');
                    }
                } catch (error) {
                    console.error(`Failed to download ${filename}:`, error);
                }
            }, index * 300); // Stagger downloads more
        });
    }

    // Setup mobile menu
    setupMobileMenu() {
        if (window.innerWidth <= 768) {
            const mobileBtn = document.createElement('button');
            mobileBtn.className = 'mobile-menu-btn';
            mobileBtn.innerHTML = '☰';
            mobileBtn.addEventListener('click', () => {
                const sidebar = document.querySelector('.sidebar');
                if (sidebar) {
                    sidebar.classList.toggle('open');
                }
            });
            document.body.appendChild(mobileBtn);
            console.log('Mobile menu added');
        }
    }

    // Initialize syntax highlighting
    initializeSyntaxHighlighting() {
        if (typeof window.Prism !== 'undefined') {
            window.Prism.highlightAll();
            console.log('Syntax highlighting initialized');
        } else {
            console.log('Prism not available for syntax highlighting');
        }
    }

    // Show notification helper with improved styling
    showNotification(message, type = 'info') {
        console.log(`Showing notification: ${message} (${type})`);
        
        // Remove existing notifications
        document.querySelectorAll('.app-notification').forEach(n => n.remove());
        
        const notification = document.createElement('div');
        notification.className = 'app-notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            padding: 16px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            font-size: 14px;
            max-width: 350px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            transform: translateX(100%);
            transition: transform 0.3s ease;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        `;

        const colors = {
            success: '#28a745',
            error: '#dc3545', 
            warning: '#ffc107',
            info: '#17a2b8'
        };
        notification.style.background = colors[type] || colors.info;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Auto remove
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 4000);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing app...');
    new ExtensionGuideApp();
});