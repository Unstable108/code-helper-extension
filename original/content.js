// Content script for platform integration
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
    helpButton.style.cssText = `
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
    `;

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
new CodeAssistant();