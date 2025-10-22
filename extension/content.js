// Content script - runs on every page to detect trackers and scripts
// Sends detected items to background script

(function () {
  'use strict';

  // Simple heuristic: detect third-party domains from script tags
  function detectThirdPartyScripts() {
    const currentDomain = window.location.hostname;
    const scripts = document.querySelectorAll('script[src]');
    const thirdPartyDomains = new Set();

    scripts.forEach(script => {
      try {
        const url = new URL(script.src);
        const scriptDomain = url.hostname;

        // Check if it's a third-party domain
        if (scriptDomain && scriptDomain !== currentDomain && !currentDomain.endsWith(scriptDomain)) {
          thirdPartyDomains.add(scriptDomain);
        }
      } catch (e) {
        // Invalid URL, skip
      }
    });

    return Array.from(thirdPartyDomains);
  }

  // Detect inline scripts (potential eval patterns)
  function detectInlineScripts() {
    const inlineScripts = document.querySelectorAll('script:not([src])');
    const evalPatterns = [];

    inlineScripts.forEach((script, index) => {
      const content = script.textContent;
      const detections = detectDangerousPatterns(content);

      if (detections.length > 0) {
        evalPatterns.push({
          index,
          patterns: detections
        });
      }
    });

    return evalPatterns;
  }

  /**
   * Enhanced detection for dangerous JavaScript patterns
   * Scans code for eval(), Function constructor, setTimeout/setInterval with strings,
   * and obfuscated eval patterns while avoiding false positives from comments
   * @param {string} code - JavaScript code to analyze
   * @returns {Array<Object>} Array of detected patterns with line numbers and context
   */
  function detectDangerousPatterns(code) {
    const detections = [];

    // Remove comments to avoid false positives
    const codeWithoutComments = removeComments(code);

    // Split into lines for context
    const lines = codeWithoutComments.split('\n');

    // Pattern definitions with descriptions
    const patterns = [
      {
        name: 'eval',
        regex: /\beval\s*\(/g,
        description: 'Direct eval() call'
      },
      {
        name: 'Function constructor',
        regex: /\bnew\s+Function\s*\(/g,
        description: 'Function constructor with string'
      },
      {
        name: 'Function constructor (no new)',
        regex: /(?<![.\w])Function\s*\(/g,
        description: 'Function constructor without new keyword'
      },
      {
        name: 'setTimeout with string',
        regex: /\bsetTimeout\s*\(\s*['"`]/g,
        description: 'setTimeout with string argument'
      },
      {
        name: 'setInterval with string',
        regex: /\bsetInterval\s*\(\s*['"`]/g,
        description: 'setInterval with string argument'
      },
      {
        name: 'Obfuscated eval (bracket notation)',
        regex: /\bwindow\s*\[\s*['"`]eval['"`]\s*\]/g,
        description: 'Obfuscated eval using bracket notation'
      },
      {
        name: 'Obfuscated eval (this)',
        regex: /\bthis\s*\[\s*['"`]eval['"`]\s*\]/g,
        description: 'Obfuscated eval using this'
      }
    ];

    // Check each pattern
    patterns.forEach(pattern => {
      const regex = new RegExp(pattern.regex.source, 'g'); // Ensure global flag for proper iteration
      let match;

      while ((match = regex.exec(codeWithoutComments)) !== null) {
        // Find line number and context
        const position = match.index;
        const lineInfo = getLineContext(lines, position);

        detections.push({
          pattern: pattern.name,
          description: pattern.description,
          line: lineInfo.lineNumber,
          snippet: lineInfo.snippet,
          column: lineInfo.column
        });
      }
    });

    return detections;
  }

  /**
   * Remove single-line and multi-line comments to avoid false positives
   * @param {string} code - JavaScript code
   * @returns {string} Code with comments removed
   */
  function removeComments(code) {
    // Remove multi-line comments /* ... */
    let cleaned = code.replace(/\/\*[\s\S]*?\*\//g, '');
    // Remove single-line comments // ...
    cleaned = cleaned.replace(/\/\/.*$/gm, '');
    return cleaned;
  }

  /**
   * Get line number and context for a given position in code
   * @param {Array<string>} lines - Array of code lines
   * @param {number} position - Character position in the code
   * @returns {Object} Object with lineNumber, column, and snippet
   */
  function getLineContext(lines, position) {
    let currentPos = 0;
    let lineNumber = 1;
    let column = 0;

    for (let i = 0; i < lines.length; i++) {
      const lineLength = lines[i].length + 1; // +1 for newline

      if (currentPos + lineLength > position) {
        lineNumber = i + 1;
        column = position - currentPos;

        // Get snippet (trim to reasonable length)
        let snippet = lines[i].trim();
        if (snippet.length > 80) {
          snippet = snippet.substring(0, 80) + '...';
        }

        return { lineNumber, column, snippet };
      }

      currentPos += lineLength;
    }

    return { lineNumber: 1, column: 0, snippet: lines[0] ? lines[0].substring(0, 80) : '' };
  }

  // Run detection
  const thirdPartyDomains = detectThirdPartyScripts();
  const inlineEvalPatterns = detectInlineScripts();
  const fingerprintingAPIs = detectCanvasFingerprinting();

  // Send results to background script
  chrome.runtime.sendMessage({
    type: 'TRACKER_DETECTED',
    data: {
      url: window.location.href,
      thirdPartyDomains,
      inlineEvalPatterns,
      fingerprintingAPIs,
      timestamp: Date.now()
    }
  });

  console.log('Privacy Analyzer: detected', thirdPartyDomains.length, 'third-party domains,', fingerprintingAPIs.length, 'fingerprinting APIs');
})();

/**
 * Detect canvas fingerprinting and other fingerprinting techniques
 * @returns {Array<Object>} Array of detected fingerprinting attempts
 */
function detectCanvasFingerprinting() {
  const detections = [];

  // Detect canvas elements (potential fingerprinting)
  const canvases = document.querySelectorAll('canvas');
  canvases.forEach((canvas, index) => {
    // Check if canvas is hidden or very small (common for fingerprinting)
    const rect = canvas.getBoundingClientRect();
    const isHidden = canvas.offsetParent === null || 
                    (rect.width === 0 && rect.height === 0) ||
                    canvas.style.display === 'none';
    const isSmall = rect.width * rect.height < 300; // Small canvas often used for fingerprinting

    if (isHidden || isSmall) {
      detections.push({
        type: 'canvas.suspicious_element',
        details: `Canvas #${index}: ${rect.width}x${rect.height}, hidden: ${isHidden}`,
        severity: isHidden ? 'high' : 'medium'
      });
    }
  });

  // Scan scripts for canvas fingerprinting patterns
  const inlineScripts = document.querySelectorAll('script:not([src])');
  inlineScripts.forEach((script) => {
    const code = script.textContent || '';
    
    // Check for toDataURL (common fingerprinting method)
    if (/\.toDataURL\s*\(/.test(code)) {
      detections.push({
        type: 'canvas.toDataURL',
        details: 'Canvas toDataURL() call detected',
        severity: 'high'
      });
    }
    
    // Check for getImageData (can extract canvas data)
    if (/\.getImageData\s*\(/.test(code)) {
      detections.push({
        type: 'canvas.getImageData',
        details: 'Canvas getImageData() call detected',
        severity: 'high'
      });
    }
    
    // Check for WebGL fingerprinting
    if (/getContext\s*\(\s*['"]webgl['"]/.test(code) || /getContext\s*\(\s*['"]experimental-webgl['"]/.test(code)) {
      detections.push({
        type: 'webgl.fingerprinting',
        details: 'WebGL context creation detected',
        severity: 'medium'
      });
    }
    
    // Check for other fingerprinting APIs
    if (/navigator\.plugins/.test(code)) {
      detections.push({
        type: 'navigator.plugins',
        details: 'Navigator plugins enumeration detected',
        severity: 'medium'
      });
    }
    
    if (/screen\.(width|height|colorDepth|pixelDepth)/.test(code)) {
      detections.push({
        type: 'screen.fingerprinting',
        details: 'Screen properties access detected',
        severity: 'low'
      });
    }
  });

  return detections;
}
