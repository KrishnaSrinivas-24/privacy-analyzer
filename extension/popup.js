// Popup script - displays analysis results
(async function() {
  'use strict';

  const trackerList = document.getElementById('trackerList');
  const trackerBadge = document.getElementById('trackerBadge');
  const showAllBtn = document.getElementById('showAllBtn');
  const evalCount = document.getElementById('evalCount');
  const exportBtn = document.getElementById('exportBtn');
  
  let allDomains = [];
  let showingAll = false;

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

      // Store all domains for "Show all" functionality
      allDomains = domains;
      
      // Update badge count
      trackerBadge.textContent = domains.length;
      
      // Display top 3 third-party domains
      function renderDomains(showAll = false) {
        if (domains.length === 0) {
          trackerList.innerHTML = '<li class="tracker-item no-trackers">✓ No third-party domains detected</li>';
          showAllBtn.classList.add('hidden');
        } else {
          const domainsToShow = showAll ? domains : domains.slice(0, 3);
          trackerList.innerHTML = domainsToShow
            .map(domain => `<li class="tracker-item">📡 ${domain}</li>`)
            .join('');
          
          // Show "Show all" button if there are more than 3 domains
          if (domains.length > 3) {
            showAllBtn.classList.remove('hidden');
            showAllBtn.textContent = showAll ? 'Show Less' : `Show All (${domains.length})`;
          } else {
            showAllBtn.classList.add('hidden');
          }
        }
      }
      
      // Initial render (top 3)
      renderDomains(false);
      
      // Toggle show all/less
      showAllBtn.addEventListener('click', () => {
        showingAll = !showingAll;
        renderDomains(showingAll);
      });

      // Display eval pattern count
      if (evalPatterns.length === 0) {
        evalCount.innerHTML = '<span class="no-trackers">✓ No inline eval patterns detected</span>';
      } else {
        evalCount.innerHTML = `<span style="color: #FF9800; font-weight: 500;">⚠ ${evalPatterns.length} inline eval pattern(s) detected</span>`;
      }

      // Export functionality
      exportBtn.addEventListener('click', () => {
        const report = {
          url: latestData.url,
          timestamp: new Date(latestData.timestamp).toISOString(),
          thirdPartyDomains: domains,
          inlineEvalPatterns: evalPatterns,
          summary: {
            totalThirdPartyDomains: domains.length,
            totalEvalPatterns: evalPatterns.length
          }
        };

        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `privacy-report-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
      });
    }
  );
})();
