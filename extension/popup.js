// Popup script - displays analysis results
(async function() {
  'use strict';

  const trackerList = document.getElementById('trackerList');
  const evalCount = document.getElementById('evalCount');
  const exportBtn = document.getElementById('exportBtn');

  // Get current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // Request tracker data from background script
  chrome.runtime.sendMessage(
    { type: 'GET_TRACKERS', tabId: tab.id },
    (response) => {
      const trackers = response.trackers || [];
      
      if (trackers.length === 0) {
        trackerList.innerHTML = '<li class="tracker-item no-trackers">No trackers detected yet. Refresh the page to analyze.</li>';
        evalCount.textContent = 'No data';
        return;
      }

      // Get the most recent analysis
      const latestData = trackers[trackers.length - 1];
      const domains = latestData.thirdPartyDomains || [];
      const evalPatterns = latestData.inlineEvalPatterns || [];

      // Display top 3 third-party domains
      if (domains.length === 0) {
        trackerList.innerHTML = '<li class="tracker-item no-trackers">✓ No third-party domains detected</li>';
      } else {
        const top3 = domains.slice(0, 3);
        trackerList.innerHTML = top3
          .map(domain => `<li class="tracker-item">📡 ${domain}</li>`)
          .join('');
        
        if (domains.length > 3) {
          trackerList.innerHTML += `<li class="tracker-item" style="font-style: italic;">... and ${domains.length - 3} more</li>`;
        }
      }

      // Display eval pattern count
      if (evalPatterns.length === 0) {
        evalCount.innerHTML = '<span class="no-trackers">✓ No inline eval patterns detected</span>';
      } else {
        evalCount.innerHTML = `<span style="color: #FF9800; font-weight: 500;">⚠ ${evalPatterns.length} inline eval pattern(s) detected</span>`;
      }

      // Export functionality
      exportBtn.addEventListener('click', async () => {
        try {
          // Get browser info
          const browserInfo = navigator.userAgent;
          const browserName = browserInfo.includes('Chrome') ? 'Chrome' : 
                             browserInfo.includes('Firefox') ? 'Firefox' : 
                             browserInfo.includes('Edge') ? 'Edge' : 'Unknown';
          
          // Get extension version from manifest
          const manifest = chrome.runtime.getManifest();
          
          // Format timestamp for filename (YYYY-MM-DD)
          const date = new Date(latestData.timestamp);
          const dateStr = date.toISOString().split('T')[0];
          
          // Build comprehensive report
          const report = {
            metadata: {
              generatedAt: new Date().toISOString(),
              extensionVersion: manifest.version,
              extensionName: manifest.name,
              browserName: browserName,
              browserVersion: browserInfo.match(/Chrome\/(\d+)/)?.[1] || 
                            browserInfo.match(/Firefox\/(\d+)/)?.[1] || 
                            browserInfo.match(/Edge\/(\d+)/)?.[1] || 'Unknown'
            },
            analysis: {
              url: latestData.url,
              analyzedAt: new Date(latestData.timestamp).toISOString(),
              thirdPartyDomains: domains,
              inlineEvalPatterns: evalPatterns,
              fingerprintingAPIs: latestData.fingerprintingAPIs || []
            },
            summary: {
              totalThirdPartyDomains: domains.length,
              totalEvalPatterns: evalPatterns.length,
              totalFingerprintingDetections: (latestData.fingerprintingAPIs || []).length,
              privacyScore: calculatePrivacyScore(domains.length, evalPatterns.length, (latestData.fingerprintingAPIs || []).length)
            }
          };

          // Create and download JSON file
          const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `privacy-report-${dateStr}.json`;
          a.click();
          URL.revokeObjectURL(url);
          
          // Show success feedback
          exportBtn.textContent = '✓ Exported!';
          exportBtn.style.background = '#4CAF50';
          setTimeout(() => {
            exportBtn.textContent = '📥 Export JSON Report';
            exportBtn.style.background = '';
          }, 2000);
        } catch (error) {
          console.error('Export failed:', error);
          exportBtn.textContent = '✗ Export Failed';
          exportBtn.style.background = '#f44336';
          setTimeout(() => {
            exportBtn.textContent = '📥 Export JSON Report';
            exportBtn.style.background = '';
          }, 2000);
        }
      });
      
      // Calculate privacy score (0-100, higher is better)
      function calculatePrivacyScore(trackers, evals, fingerprints) {
        const baseScore = 100;
        const trackerPenalty = Math.min(trackers * 5, 50);
        const evalPenalty = Math.min(evals * 10, 30);
        const fingerprintPenalty = Math.min(fingerprints * 8, 20);
        return Math.max(0, baseScore - trackerPenalty - evalPenalty - fingerprintPenalty);
      }
    }
  );
})();
