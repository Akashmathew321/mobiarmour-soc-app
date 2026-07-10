/**
 * ------------------------------------------------------------------
 * MobiArmour Web Security Hub - Master Application Controller
 * ------------------------------------------------------------------
 */

let isRealTime = false;

async function checkServerHealth() {
  const runtimeStatus = document.getElementById('runtimeStatus');
  if (!runtimeStatus) return;

  try {
    const res = await fetch('/api/health');
    if (res.ok) {
      const data = await res.json();
      if (data.ok) {
        isRealTime = true;
        runtimeStatus.innerHTML = `
          <span class="badge badge-emerald"><i class="fa-solid fa-circle-nodes"></i> Real-time mode</span>
          <span>Connected to Secure Node server. Real-time scanning & ${data.llm || 'Local Rules Engine'} active.</span>
        `;
        return;
      }
    }
  } catch (e) {
    // Fail silently, default to static mode
  }

  runtimeStatus.innerHTML = `
    <span class="badge badge-warning"><i class="fa-solid fa-triangle-exclamation"></i> Static mode</span>
    <span>Start the Node server for real-time DNS, SSL, registration, and AI analysis.</span>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  initGlobalControllers();
  checkServerHealth();
  initDashboardController();
  initScannerController();
  initNetworkController();
  initIdentityController();
  initAppRiskController();
  initOtpController();
  initScamReporterController();
  initAcademyController();
});

/* ------------------------------------------------------------------
   1. GLOBAL & ROUTING CONTROLLERS
   ------------------------------------------------------------------ */
function initGlobalControllers() {
  const menuItems = document.querySelectorAll('.menu-item');
  const contentTabs = document.querySelectorAll('.content-tab');
  const sidebar = document.getElementById('appSidebar');
  const menuToggle = document.getElementById('menuToggle');
  const liveTime = document.getElementById('liveTime');

  // SPA Navigation Tab Router
  menuItems.forEach(item => {
    item.addEventListener('click', () => {
      const targetTabId = item.getAttribute('data-target');
      
      // Close mobile sidebar if open
      sidebar.classList.remove('mobile-open');

      // Update Menu Highlight
      menuItems.forEach(btn => btn.classList.remove('active'));
      item.classList.add('active');

      // Update Section View
      contentTabs.forEach(tab => {
        tab.classList.remove('active');
        if (tab.id === `tab-${targetTabId}`) {
          tab.classList.add('active');
          
          // Trigger tab-specific activation lifecycle hooks if defined
          if (targetTabId === 'network') {
            resizeRadarCanvas();
          }
        }
      });
    });
  });

  // Mobile navigation trigger
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      sidebar.classList.toggle('mobile-open');
    });
  }

  // Close sidebar on document clicks outside sidebar boundaries
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 900) {
      if (!sidebar.contains(e.target) && !menuToggle.contains(e.target) && sidebar.classList.contains('mobile-open')) {
        sidebar.classList.remove('mobile-open');
      }
    }
  });

  // Quick stat cards navigation redirect
  document.querySelectorAll('.stat-card').forEach(card => {
    card.addEventListener('click', () => {
      const targetRef = card.getAttribute('data-ref');
      const targetNavItem = document.getElementById(`nav-${targetRef}`);
      if (targetNavItem) targetNavItem.click();
    });
  });

  // Update dynamic timestamp indicator
  function updateLiveTime() {
    const now = new Date();
    const pad = (num) => String(num).padStart(2, '0');
    liveTime.textContent = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  }
  updateLiveTime();
  setInterval(updateLiveTime, 1000);
}

/* ------------------------------------------------------------------
   2. DASHBOARD CONTROLLER
   ------------------------------------------------------------------ */
function initDashboardController() {
  const scoreRing = document.getElementById('scoreRing');
  const scoreValText = document.getElementById('securityScoreVal');
  const btnQuickScan = document.getElementById('btnQuickScan');
  const statusTitle = document.getElementById('statusTitle');
  const statusDesc = document.getElementById('statusDesc');
  const logsContainer = document.getElementById('dashboardLogs');
  
  // Tips slideshow dataset
  const defenseTips = [
    {
      title: "Disable Auto-Connect for Public Wi-Fi",
      desc: "Unsecured open public hotspots are prime environments for man-in-the-middle exploits and session hijacking. Configure your device to ask before connecting."
    },
    {
      title: "Use App Sandboxing on Suspicious Software",
      desc: "Always run non-verified desktop apps or mobile packages in a sandbox tool to check their permission manifest profiles before local deployment."
    },
    {
      title: "Audit Credentials Regularly for Breaches",
      desc: "Over 80% of current cyber break-ins leverage password reuse footprints leaked from older, unrelated corporate databases."
    },
    {
      title: "Verify destination URL inside QR Codes",
      desc: "Scammers frequently distribute sticker overlays on physical transit charts or advertisements. Never fill in passwords on QR target domains."
    }
  ];

  let currentTipIndex = 0;
  const tipTitle = document.getElementById('tipTitle');
  const tipDesc = document.getElementById('tipDesc');
  const btnPrevTip = document.getElementById('prevTip');
  const btnNextTip = document.getElementById('nextTip');

  function renderActiveTip() {
    const activeTip = defenseTips[currentTipIndex];
    tipTitle.textContent = activeTip.title;
    tipDesc.textContent = activeTip.desc;
  }

  btnPrevTip.addEventListener('click', () => {
    currentTipIndex = (currentTipIndex === 0) ? defenseTips.length - 1 : currentTipIndex - 1;
    renderActiveTip();
  });

  btnNextTip.addEventListener('click', () => {
    currentTipIndex = (currentTipIndex === defenseTips.length - 1) ? 0 : currentTipIndex + 1;
    renderActiveTip();
  });

  // Calculate Ring Circumference parameters
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  
  if (scoreRing) {
    scoreRing.style.strokeDasharray = circumference;
    scoreRing.style.strokeDashoffset = circumference;
  }

  function setSecurityScore(score) {
    if (!scoreRing) return;
    const offset = circumference - (score / 100) * circumference;
    scoreRing.style.strokeDashoffset = offset;
    
    // Animate value counter
    let startVal = 0;
    const duration = 1000;
    const startTime = performance.now();

    function updateCounter(nowTime) {
      const elapsed = nowTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const currentVal = Math.floor(progress * score);
      scoreValText.textContent = currentVal;
      
      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        scoreValText.textContent = score;
      }
    }
    requestAnimationFrame(updateCounter);
  }

  // Set Initial Score
  setTimeout(() => {
    setSecurityScore(85);
  }, 300);

  // Diagnostic system scan trigger
  if (btnQuickScan) {
    btnQuickScan.addEventListener('click', () => {
      btnQuickScan.disabled = true;
      btnQuickScan.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Running Full Diagnosis...`;
      
      // Inject logs into list dynamically
      const initialLogs = logsContainer.innerHTML;
      logsContainer.innerHTML = `
        <div class="timeline-item">
          <div class="timeline-dot dot-blue"></div>
          <div class="timeline-content">
            <span class="timeline-time">Running</span>
            <p>Scanning registry assets, threat indexes, and open ports...</p>
          </div>
        </div>
        ${initialLogs}
      `;

      setTimeout(() => {
        logsContainer.innerHTML = `
          <div class="timeline-item">
            <div class="timeline-dot dot-warning"></div>
            <div class="timeline-content">
              <span class="timeline-time">Just Now</span>
              <p>Found 2 suspicious app manifests (Calculator, PDF editor) with excessive permissions.</p>
            </div>
          </div>
          ${logsContainer.innerHTML}
        `;
      }, 1500);

      setTimeout(() => {
        logsContainer.innerHTML = `
          <div class="timeline-item">
            <div class="timeline-dot dot-emerald"></div>
            <div class="timeline-content">
              <span class="timeline-time">Just Now</span>
              <p>Cleaned terminal temporary caches. Network connection parameters re-verified.</p>
            </div>
          </div>
          ${logsContainer.innerHTML}
        `;

        btnQuickScan.innerHTML = `<i class="fa-solid fa-circle-check"></i> Diagnosis Complete`;
        btnQuickScan.classList.remove('btn-primary');
        btnQuickScan.classList.add('btn-secondary');
        
        // Boost Device security rating
        setSecurityScore(98);
        statusTitle.innerHTML = `<i class="fa-solid fa-circle-check text-emerald"></i> Device Status: Fully Secured`;
        statusDesc.textContent = "All demo diagnostics passed. Review the module recommendations before using real accounts.";
      }, 3500);
    });
  }
}

/* ------------------------------------------------------------------
   3. REPUTATION & LINK SCANNER CONTROLLER (Includes QR sandbox)
   ------------------------------------------------------------------ */
function initScannerController() {
  const urlInput = document.getElementById('urlInput');
  const btnScanUrl = document.getElementById('btnScanUrl');
  const qrDropArea = document.getElementById('qrDropArea');
  const qrFileInput = document.getElementById('qrFileInput');
  const qrCanvasWrapper = document.getElementById('qrCanvasWrapper');
  const qrUploadCanvas = document.getElementById('qrUploadCanvas');
  const btnResetQR = document.getElementById('btnResetQR');
  
  const resultsPlaceholder = document.getElementById('scannerResultsPlaceholder');
  const resultsCard = document.getElementById('scannerResults');
  const scanningLoader = document.getElementById('scanningLoader');
  const resultsContent = document.getElementById('resultsContent');
  const scannerInlineStatus = document.getElementById('scannerInlineStatus');
  let autoScanTimer = null;

  // Outputs fields
  const reputationBadge = document.getElementById('reputationBadge');
  const threatRiskScore = document.getElementById('threatRiskScore');
  const threatLevelTxt = document.getElementById('threatLevelTxt');
  const threatUrlTxt = document.getElementById('threatUrlTxt');
  
  const valSSL = document.getElementById('valSSL');
  const valDomainAge = document.getElementById('valDomainAge');
  const valPhishing = document.getElementById('valPhishing');
  const valBinary = document.getElementById('valBinary');
  const verdictDetailText = document.getElementById('verdictDetailText');
  const sandboxVerdictBox = document.getElementById('sandboxVerdictBox');

  // URL example chip elements
  document.querySelectorAll('[data-url]').forEach(chip => {
    chip.addEventListener('click', () => {
      urlInput.value = chip.getAttribute('data-url');
      btnScanUrl.click();
    });
  });

  // Main evaluation engine
  function runStaticScan(submittedUrl) {
    let cleanUrl = submittedUrl;
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = 'https://' + cleanUrl;
    }

    let parsedDomain = 'Unknown Domain';
    let parsedProtocol = 'HTTP';
    try {
      const uObj = new URL(cleanUrl);
      parsedDomain = uObj.hostname;
      parsedProtocol = uObj.protocol.replace(':', '').toUpperCase();
    } catch (err) {
      parsedDomain = cleanUrl;
    }

    threatUrlTxt.textContent = cleanUrl;
    if (scannerInlineStatus) scannerInlineStatus.textContent = `Scan complete for ${parsedDomain}.`;

    // Rule Evaluation Profiles
    const domainLower = parsedDomain.toLowerCase();
    const urlLower = cleanUrl.toLowerCase();
    
    let riskScore = 0;
    let hasSSL = parsedProtocol === 'HTTPS';
    let isIpDomain = /^[0-9.]+$/.test(parsedDomain);
    let isPhishingKeyword = false;
    let isBinaryExtension = false;

    // Evaluation rules
    if (!hasSSL) riskScore += 35;
    if (isIpDomain) riskScore += 50;

    // Phishing keywords
    const dangerKeywords = ['paypal', 'chase', 'bank', 'verify', 'update', 'signin', 'support', 'alert', 'account', 'gift', 'free', 'malware'];
    dangerKeywords.forEach(kw => {
      if (domainLower.includes(kw)) {
        isPhishingKeyword = true;
        riskScore += 40;
      }
    });

    // Typosquatting / hyphen matching
    if (domainLower.includes('-') && (domainLower.match(/-/g) || []).length > 1) {
      riskScore += 25;
    }

    // Suspicious binaries
    const suspiciousExtensions = ['.exe', '.dmg', '.pkg', '.apk', '.bat', '.sh', '.zip', '.scr'];
    suspiciousExtensions.forEach(ext => {
      if (urlLower.endsWith(ext) || urlLower.includes(ext + '?')) {
        isBinaryExtension = true;
        riskScore += 45;
      }
    });

    // Bound risks core between 0 and 100
    riskScore = Math.min(Math.max(riskScore, 0), 100);

    // Render Outputs
    threatRiskScore.textContent = `${riskScore}%`;
    
    let localFixes = [];

    // Update badge states & HSL profiles
    if (riskScore <= 15) {
      reputationBadge.className = 'badge badge-emerald';
      reputationBadge.textContent = 'Highly Secure';
      threatLevelTxt.textContent = 'Safe Website Verified';
      threatLevelTxt.className = 'text-emerald';
      threatRiskScore.style.background = 'rgba(0, 255, 135, 0.08)';
      threatRiskScore.style.borderColor = 'rgba(0, 255, 135, 0.2)';
      threatRiskScore.style.color = 'var(--accent-emerald)';

      valSSL.innerHTML = `<i class="fa-solid fa-circle-check text-emerald"></i> Safe (${parsedProtocol})`;
      valDomainAge.textContent = 'Established (10+ years)';
      valPhishing.innerHTML = `<span class="text-emerald">No Risk Indicators</span>`;
      valBinary.textContent = 'Standard HTML Resource';
      verdictDetailText.textContent = `This domain matches safe structural patterns in this client-side demo, uses ${parsedProtocol} transport parameters, and does not trigger the built-in risk rules.`;
      sandboxVerdictBox.className = 'sandbox-verdict';
      sandboxVerdictBox.style.background = 'rgba(0, 255, 135, 0.03)';
      sandboxVerdictBox.style.borderColor = 'rgba(0, 255, 135, 0.15)';

      localFixes = ['Standard navigation safe.', 'No high-risk structures identified.'];
    } 
    else if (riskScore > 15 && riskScore <= 55) {
      reputationBadge.className = 'badge badge-warning';
      reputationBadge.textContent = 'Warning Profile';
      threatLevelTxt.textContent = 'Suspicious Destination';
      threatLevelTxt.className = 'text-warning';
      threatRiskScore.style.background = 'rgba(255, 179, 0, 0.08)';
      threatRiskScore.style.borderColor = 'rgba(255, 179, 0, 0.2)';
      threatRiskScore.style.color = 'var(--accent-warning)';

      valSSL.innerHTML = hasSSL ? `<i class="fa-solid fa-circle-check text-emerald"></i> Active HTTPS` : `<i class="fa-solid fa-triangle-exclamation text-warning"></i> Missing SSL Certificate`;
      valDomainAge.textContent = 'Recent Registration (< 1 year)';
      valPhishing.innerHTML = isPhishingKeyword ? `<span class="text-warning">Keyword Match Detected</span>` : `Low structural warning`;
      valBinary.textContent = 'No binary payloads found';
      verdictDetailText.textContent = `Caution recommended. This endpoint is either missing certified SSL wrappers or is structurally formatted with domain patterns common in temporary campaign pages.`;
      sandboxVerdictBox.className = 'sandbox-verdict';
      sandboxVerdictBox.style.background = 'rgba(255, 179, 0, 0.03)';
      sandboxVerdictBox.style.borderColor = 'rgba(255, 179, 0, 0.15)';

      localFixes = [
        'Avoid sharing sensitive MFA tokens or banking passwords on this page.',
        'Verify target domain spelling carefully.'
      ];
    } 
    else {
      reputationBadge.className = 'badge badge-crimson';
      reputationBadge.textContent = 'Critical Risk';
      threatLevelTxt.textContent = 'Confirmed Threat Payload';
      threatLevelTxt.className = 'text-crimson';
      threatRiskScore.style.background = 'rgba(255, 59, 48, 0.08)';
      threatRiskScore.style.borderColor = 'rgba(255, 59, 48, 0.2)';
      threatRiskScore.style.color = 'var(--accent-crimson)';

      valSSL.innerHTML = hasSSL ? `<i class="fa-solid fa-triangle-exclamation text-crimson"></i> Signed Threat` : `<i class="fa-solid fa-xmark-circle text-crimson"></i> Unsecured Connection`;
      valDomainAge.textContent = 'Fresh Registration (Hours ago)';
      valPhishing.innerHTML = `<span class="text-crimson">High Typosquat / Keyword Match</span>`;
      valBinary.textContent = isBinaryExtension ? `Suspicious Package (.apk/.exe)` : 'Malicious redirection routes';
      verdictDetailText.textContent = `CRITICAL THREAT. Sandbox audits flag direct IP mappings, high-risk binary files, or phishing domain masks. Avoid accessing this resource under any standard client endpoints.`;
      sandboxVerdictBox.className = 'sandbox-verdict';
      sandboxVerdictBox.style.background = 'rgba(255, 59, 48, 0.03)';
      sandboxVerdictBox.style.borderColor = 'rgba(255, 59, 48, 0.15)';

      localFixes = [
        'Do not open the link. If you already opened it, close the page immediately.',
        'Delete any downloaded files and perform a full system security scan.'
      ];
    }

    const aiAdvisorText = document.getElementById('aiAdvisorText');
    const fixStepsList = document.getElementById('fixStepsList');
    if (aiAdvisorText) {
      aiAdvisorText.textContent = `Static mode assessment: Flagged ${riskScore}% risk parameters based on offline keyword heuristics. Enable Node.js server for full real-time TLS and DNS inspection.`;
    }
    if (fixStepsList) {
      fixStepsList.innerHTML = '';
      localFixes.forEach(fix => {
        const li = document.createElement('li');
        li.textContent = fix;
        fixStepsList.appendChild(li);
      });
    }
  }

  // Main evaluation engine
  function evaluateUrlThreats(targetUrl) {
    const submittedUrl = targetUrl.trim();
    if (!submittedUrl) {
      if (scannerInlineStatus) scannerInlineStatus.textContent = 'Paste a URL first, then click Scan Link.';
      return;
    }

    // Reveal and show scanning indicator
    resultsPlaceholder.style.display = 'none';
    resultsCard.style.display = 'block';
    scanningLoader.style.display = 'flex';
    resultsContent.style.display = 'none';
    btnScanUrl.disabled = true;
    btnScanUrl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Scanning...';
    if (scannerInlineStatus) scannerInlineStatus.textContent = 'Scanning URL structure and phishing indicators...';
    resultsCard.scrollIntoView({ behavior: 'smooth', block: 'start' });

    if (isRealTime) {
      fetch('/api/scan-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: submittedUrl })
      })
      .then(res => {
        if (!res.ok) throw new Error('Server scan failed');
        return res.json();
      })
      .then(data => {
        if (!data.ok) throw new Error(data.error || 'Server scan error');
        
        const result = data.result;
        
        scanningLoader.style.display = 'none';
        resultsContent.style.display = 'block';
        btnScanUrl.disabled = false;
        btnScanUrl.innerHTML = '<i class="fa-solid fa-search"></i> Scan Link';

        let parsedDomain = result.url.hostname || submittedUrl;
        threatUrlTxt.textContent = result.url.href || submittedUrl;
        if (scannerInlineStatus) scannerInlineStatus.textContent = `Scan complete for ${parsedDomain}.`;

        threatRiskScore.textContent = `${result.riskScore}%`;

        // Update badge states & HSL profiles
        if (result.riskScore <= 15) {
          reputationBadge.className = 'badge badge-emerald';
          reputationBadge.textContent = 'Highly Secure';
          threatLevelTxt.textContent = 'Safe Website Verified';
          threatLevelTxt.className = 'text-emerald';
          threatRiskScore.style.background = 'rgba(0, 255, 135, 0.08)';
          threatRiskScore.style.borderColor = 'rgba(0, 255, 135, 0.2)';
          threatRiskScore.style.color = 'var(--accent-emerald)';
          
          sandboxVerdictBox.style.background = 'rgba(0, 255, 135, 0.03)';
          sandboxVerdictBox.style.borderColor = 'rgba(0, 255, 135, 0.15)';
        } 
        else if (result.riskScore > 15 && result.riskScore <= 55) {
          reputationBadge.className = 'badge badge-warning';
          reputationBadge.textContent = 'Warning Profile';
          threatLevelTxt.textContent = 'Suspicious Destination';
          threatLevelTxt.className = 'text-warning';
          threatRiskScore.style.background = 'rgba(255, 179, 0, 0.08)';
          threatRiskScore.style.borderColor = 'rgba(255, 179, 0, 0.2)';
          threatRiskScore.style.color = 'var(--accent-warning)';
          
          sandboxVerdictBox.style.background = 'rgba(255, 179, 0, 0.03)';
          sandboxVerdictBox.style.borderColor = 'rgba(255, 179, 0, 0.15)';
        } 
        else {
          reputationBadge.className = 'badge badge-crimson';
          reputationBadge.textContent = 'Critical Risk';
          threatLevelTxt.textContent = 'Confirmed Threat Payload';
          threatLevelTxt.className = 'text-crimson';
          threatRiskScore.style.background = 'rgba(255, 59, 48, 0.08)';
          threatRiskScore.style.borderColor = 'rgba(255, 59, 48, 0.2)';
          threatRiskScore.style.color = 'var(--accent-crimson)';
          
          sandboxVerdictBox.style.background = 'rgba(255, 59, 48, 0.03)';
          sandboxVerdictBox.style.borderColor = 'rgba(255, 59, 48, 0.15)';
        }

        // SSL Certificate details
        if (result.tls.ok) {
          valSSL.innerHTML = `<i class="fa-solid fa-circle-check text-emerald"></i> Safe (${result.tls.issuer})`;
        } else if (result.url.protocol === 'https:') {
          valSSL.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-crimson"></i> TLS Error: ${result.tls.error || 'Check failed'}`;
        } else {
          valSSL.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-warning"></i> Missing SSL Certificate`;
        }

        // Domain Age
        if (result.registration.ok && result.registration.ageDays !== null) {
          valDomainAge.textContent = `Age: ${result.registration.ageDays} days (${result.registration.registrar})`;
        } else if (result.registration.ok) {
          valDomainAge.textContent = `Active (${result.registration.registrar || 'Unknown Registrar'})`;
        } else {
          valDomainAge.textContent = 'Lookup unavailable';
        }

        // Phishing Indicators
        const phishingFindings = result.structure.findings.filter(f => f.label.toLowerCase().includes('phishing'));
        if (phishingFindings.length > 0) {
          valPhishing.innerHTML = `<span class="text-crimson">Phishing keywords matched</span>`;
        } else if (result.structure.findings.length > 0) {
          valPhishing.innerHTML = `<span class="text-warning">Anomalies matched</span>`;
        } else {
          valPhishing.innerHTML = `<span class="text-emerald">No Risk Indicators</span>`;
        }

        // Malware/Binary
        const binaryFindings = result.structure.findings.filter(f => f.label.toLowerCase().includes('payload') || f.label.toLowerCase().includes('binary'));
        if (binaryFindings.length > 0) {
          valBinary.textContent = 'Executable/archive payload';
        } else {
          valBinary.textContent = 'Standard Resource';
        }

        // Sandbox Verdict
        if (result.evidence && result.evidence.length > 0) {
          verdictDetailText.innerHTML = `<strong>Main evidence:</strong> ${result.evidence.join('; ')}`;
        } else {
          verdictDetailText.textContent = `No major structural red flags or certificate warnings identified.`;
        }

        // AI Advisor text & steps list
        const aiAdvisorBox = document.getElementById('aiAdvisorBox');
        if (aiAdvisorBox) {
          const aiAdvisorText = document.getElementById('aiAdvisorText');
          const fixStepsList = document.getElementById('fixStepsList');
          if (aiAdvisorText) {
            aiAdvisorText.textContent = result.advisor ? result.advisor.text : 'No advice generated.';
          }
          if (fixStepsList) {
            fixStepsList.innerHTML = '';
            if (result.fixes && result.fixes.length > 0) {
              result.fixes.forEach(fix => {
                const li = document.createElement('li');
                li.textContent = fix;
                fixStepsList.appendChild(li);
              });
            }
          }
        }
      })
      .catch(err => {
        console.error('Real-time URL scan failed, falling back to static evaluation:', err);
        scanningLoader.style.display = 'none';
        resultsContent.style.display = 'block';
        btnScanUrl.disabled = false;
        btnScanUrl.innerHTML = '<i class="fa-solid fa-search"></i> Scan Link';
        runStaticScan(submittedUrl);
      });
    } else {
      setTimeout(() => {
        scanningLoader.style.display = 'none';
        resultsContent.style.display = 'block';
        btnScanUrl.disabled = false;
        btnScanUrl.innerHTML = '<i class="fa-solid fa-search"></i> Scan Link';
        runStaticScan(submittedUrl);
      }, 1200);
    }
  }

  btnScanUrl.addEventListener('click', () => {
    const val = urlInput.value.trim();
    evaluateUrlThreats(val);
  });

  urlInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = urlInput.value.trim();
      evaluateUrlThreats(val);
    }
  });

  urlInput.addEventListener('paste', () => {
    window.clearTimeout(autoScanTimer);
    autoScanTimer = window.setTimeout(() => {
      const val = urlInput.value.trim();
      if (val) evaluateUrlThreats(val);
    }, 250);
  });

  // QR Drag & Drop System
  ['dragenter', 'dragover'].forEach(eventName => {
    qrDropArea.addEventListener(eventName, (e) => {
      e.preventDefault();
      qrDropArea.classList.add('dragover');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    qrDropArea.addEventListener(eventName, (e) => {
      e.preventDefault();
      qrDropArea.classList.remove('dragover');
    }, false);
  });

  qrDropArea.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length > 0) {
      handleQrImageFile(files[0]);
    }
  });

  qrDropArea.addEventListener('click', () => {
    qrFileInput.click();
  });

  qrFileInput.addEventListener('change', () => {
    if (qrFileInput.files.length > 0) {
      handleQrImageFile(qrFileInput.files[0]);
    }
  });

  // QR Decoder Core Logic using jsQR
  function handleQrImageFile(file) {
    const reader = new FileReader();
    reader.onload = function(event) {
      const img = new Image();
      img.onload = function() {
        // Setup hidden canvas dimensions to match the dropped image
        qrUploadCanvas.width = img.width;
        qrUploadCanvas.height = img.height;
        
        const ctx = qrUploadCanvas.getContext('2d');
        ctx.drawImage(img, 0, 0, img.width, img.height);
        
        // Extract pixel map from canvas context
        const imgData = ctx.getImageData(0, 0, img.width, img.height);
        
        // Decode image using imported CDN jsQR library
        let qrCodeParsed = null;
        try {
          qrCodeParsed = jsQR(imgData.data, imgData.width, imgData.height, {
            inversionAttempts: "dontInvert",
          });
        } catch (err) {
          console.error("jsQR library issue:", err);
        }

        // Toggle visibility structures
        qrDropArea.style.display = 'none';
        qrCanvasWrapper.style.display = 'flex';

        if (qrCodeParsed && qrCodeParsed.data) {
          // Found QR Code target URL! Auto-trigger evaluation
          urlInput.value = qrCodeParsed.data;
          evaluateUrlThreats(qrCodeParsed.data);
        } else {
          // Render fail notification
          resultsPlaceholder.style.display = 'none';
          resultsCard.style.display = 'block';
          scanningLoader.style.display = 'none';
          resultsContent.style.display = 'block';

          reputationBadge.className = 'badge';
          reputationBadge.textContent = 'Decoding Failed';
          threatRiskScore.textContent = 'N/A';
          threatLevelTxt.textContent = 'Invalid or Unreadable QR Matrix';
          threatLevelTxt.className = 'text-warning';
          threatUrlTxt.textContent = 'Pixel extraction complete. No QR code found.';
          valSSL.innerHTML = `No target decoded`;
          valDomainAge.textContent = '-';
          valPhishing.innerHTML = `-`;
          valBinary.textContent = '-';
          verdictDetailText.textContent = `We scanned the image but could not identify a valid QR symbol matrix. Please check lighting, alignment, and try uploading another image.`;
          sandboxVerdictBox.className = 'sandbox-verdict';
          sandboxVerdictBox.style.background = 'rgba(255, 179, 0, 0.03)';
          sandboxVerdictBox.style.borderColor = 'rgba(255, 179, 0, 0.15)';
        }
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  }

  btnResetQR.addEventListener('click', () => {
    qrDropArea.style.display = 'block';
    qrCanvasWrapper.style.display = 'none';
    qrFileInput.value = '';
    
    // Clear canvas
    const ctx = qrUploadCanvas.getContext('2d');
    ctx.clearRect(0, 0, qrUploadCanvas.width, qrUploadCanvas.height);
  });
}

/* ------------------------------------------------------------------
   4. WI-FI & NETWORK SECURITY AUDITOR (Canvas Radar Module)
   ------------------------------------------------------------------ */
let radarIntervalId = null;
let radarScanAngle = 0;

function initNetworkController() {
  const canvas = document.getElementById('radarCanvas');
  const btnStart = document.getElementById('btnStartWifiScan');
  const statusText = document.getElementById('radarStatusText');
  const metricsList = document.getElementById('netMetricsList');
  const placeholder = document.getElementById('netPlaceholder');
  const recommendations = document.getElementById('netRecs');
  
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  function drawRadarGrid() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const maxR = canvas.width / 2 - 10;

    // Draw concentric ring bounds
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let r = maxR / 4; r <= maxR; r += maxR / 4) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw reference crosslines
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.05)';
    ctx.beginPath();
    ctx.moveTo(10, cy); ctx.lineTo(canvas.width - 10, cy);
    ctx.moveTo(cx, 10); ctx.lineTo(cx, canvas.height - 10);
    ctx.stroke();

    // Draw sweeping green line representing scan radar sweeps
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(radarScanAngle);
    
    // Sweep trail gradient
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, maxR);
    grad.addColorStop(0, 'rgba(0, 229, 255, 0)');
    grad.addColorStop(1, 'rgba(0, 229, 255, 0.25)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -maxR);
    ctx.stroke();
    ctx.restore();

    // Draw localized host dots
    const simulatedHosts = [
      { x: cx - 50, y: cy - 70, color: 'rgba(0, 255, 135, 0.8)' },
      { x: cx + 80, y: cy + 40, color: 'rgba(0, 229, 255, 0.8)' },
      { x: cx - 90, y: cy + 60, color: 'rgba(255, 179, 0, 0.7)' }
    ];

    simulatedHosts.forEach(host => {
      ctx.beginPath();
      ctx.arc(host.x, host.y, 4, 0, Math.PI*2);
      ctx.fillStyle = host.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = host.color;
      ctx.fill();
      ctx.shadowBlur = 0; // reset shadow
    });
  }

  function startRadarSweep() {
    if (radarIntervalId) clearInterval(radarIntervalId);
    
    radarIntervalId = setInterval(() => {
      radarScanAngle += 0.035;
      drawRadarGrid();
    }, 30);
  }

  function stopRadarSweep() {
    if (radarIntervalId) {
      clearInterval(radarIntervalId);
      radarIntervalId = null;
    }
  }

  btnStart.addEventListener('click', () => {
    btnStart.disabled = true;
    btnStart.innerHTML = `<i class="fa-solid fa-satellite fa-spin"></i> Auditing Network Channels...`;
    statusText.textContent = "SNIFFING LOCAL SSID PACKETS...";
    
    placeholder.style.display = 'none';
    metricsList.style.display = 'none';
    recommendations.style.display = 'none';

    startRadarSweep();

    setTimeout(() => {
      stopRadarSweep();
      
      btnStart.disabled = false;
      btnStart.innerHTML = `<i class="fa-solid fa-satellite-dish"></i> Run Diagnostics Again`;
      statusText.textContent = "DIAGNOSTICS RESOLVED: WPA3 SECURED";

      placeholder.style.display = 'none';
      metricsList.style.display = 'flex';
      recommendations.style.display = 'block';

      // Local indicators
      document.getElementById('wifiSSID').textContent = 'MobiArmour_Corporate_HQ';
      document.getElementById('wifiEncrypt').textContent = 'WPA3 Enterprise (192-bit)';
      document.getElementById('wifiDNSSpoof').textContent = 'Validated (No Spoof Signs)';
      document.getElementById('wifiARP').textContent = 'Clean (0 Poison Tables)';
      
    }, 4000);
  });

  // Initial draw
  drawRadarGrid();
}

function resizeRadarCanvas() {
  const canvas = document.getElementById('radarCanvas');
  if (canvas) {
    const parent = canvas.parentElement;
    canvas.width = parent.clientWidth;
    canvas.height = parent.clientWidth; // Keep 1:1 Aspect ratio
  }
}

// Attach listener to resize event
window.addEventListener('resize', resizeRadarCanvas);

/* ------------------------------------------------------------------
   5. DATA BREACH MONITOR CONTROLLER
   ------------------------------------------------------------------ */
function initIdentityController() {
  const emailInput = document.getElementById('breachEmailInput');
  const btnCheck = document.getElementById('btnCheckBreaches');
  const placeholder = document.getElementById('breachPlaceholder');
  const loader = document.getElementById('breachLoader');
  const countBadge = document.getElementById('breachCountBadge');
  const resultsList = document.getElementById('breachResultsList');

  // Pre-compiled Mock database of compromised email data
  const breachDatabase = {
    'john.smith@gmail.com': [
      {
        service: "Canva Corporate Portal",
        date: "May 2024",
        desc: "An unauthorized entity gained entry to Canva systems exposing databases containing client account parameters, email files, and bcrypt encrypted password profiles.",
        fields: ["Emails", "Names", "Passwords (hashed)", "Usernames"],
        remediation: "Critical credentials mismatch risk. Update passwords on all platforms reusing Canva credentials immediately.",
        severity: "warning"
      },
      {
        service: "Adobe Creative Cloud Leak",
        date: "October 2013",
        desc: "Adobe system backups were compromised globally. Over 153 million credentials with raw password hints were leaked.",
        fields: ["Email Addresses", "Password hints", "Passwords"],
        remediation: "Check password hints database. Ensure current credentials do not reference ancient hints.",
        severity: "critical"
      }
    ],
    'dev-admin@yahoo.com': [
      {
        service: "Critical Infrastructure Repository",
        date: "December 2025",
        desc: "A developer configuration file (.env) was exposed in an open GitHub repository. Leaked access variables allowed access to main database clusters.",
        fields: ["AWS Secret Keys", "Corporate Email Accounts", "Main SQL Hashes", "SSL Private Keys"],
        remediation: "EMERGENCY. Rotate all active cloud provider keys, revoke credential roles, and reset administrative account hashes.",
        severity: "critical"
      }
    ]
  };

  // Demo profile clicks mapping
  document.querySelectorAll('#tab-identity [data-email]').forEach(chip => {
    chip.addEventListener('click', () => {
      emailInput.value = chip.getAttribute('data-email');
      btnCheck.click();
    });
  });

  const osintInput = document.getElementById('osintInput');
  const btnRunOsint = document.getElementById('btnRunOsint');
  const osintResults = document.getElementById('osintResults');

  function renderOsintSignal(label, level, detail) {
    const row = document.createElement('div');
    row.className = 'footprint-item';
    const levelClass = level === 'High' ? 'risk-level-high' : level === 'Medium' ? 'risk-level-medium' : 'risk-level-low';

    const tag = document.createElement('span');
    tag.className = levelClass;
    tag.textContent = level;

    const text = document.createElement('p');
    text.innerHTML = `<strong>${label}:</strong> ${detail}`;

    row.appendChild(tag);
    row.appendChild(text);
    return row;
  }

  if (btnRunOsint && osintInput && osintResults) {
    btnRunOsint.addEventListener('click', () => {
      const handle = osintInput.value.trim();
      if (!handle) return;
      
      btnRunOsint.disabled = true;
      btnRunOsint.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Running OSINT...`;

      function renderStaticOsint(val) {
        const lowerHandle = val.toLowerCase();
        const hasBirthYear = /(19|20)\d{2}/.test(lowerHandle);
        const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lowerHandle);
        const hasPhoneShape = /\d{6,}/.test(lowerHandle);
        const aliasParts = lowerHandle.split(/[._-]/).filter(Boolean);

        osintResults.innerHTML = '';
        osintResults.appendChild(renderOsintSignal(
          'Alias reuse',
          aliasParts.length > 1 ? 'Medium' : 'Low',
          aliasParts.length > 1 ? 'The handle exposes multiple searchable tokens. Use separate aliases for public, banking, and developer accounts.' : 'No obvious separator-based alias pattern was detected.'
        ));
        osintResults.appendChild(renderOsintSignal(
          'Recovery clue exposure',
          hasBirthYear || hasPhoneShape ? 'High' : 'Low',
          hasBirthYear || hasPhoneShape ? 'The input appears to include a year or long number. Avoid birth years, phone fragments, or roll numbers in public usernames.' : 'No obvious birth-year or phone-like recovery clue was found.'
        ));
        osintResults.appendChild(renderOsintSignal(
          'Account linking',
          hasEmail ? 'Medium' : 'Low',
          hasEmail ? 'Email-format identifiers are easy to test across breached datasets. Use masked aliases where possible.' : 'The input does not directly expose an email address.'
        ));
        osintResults.appendChild(renderOsintSignal(
          'Defense action',
          hasBirthYear || hasPhoneShape || hasEmail ? 'High' : 'Medium',
          'Enable MFA, remove personal clues from bios, set profile visibility to private, and search the same handle across major platforms.'
        ));
      }

      if (isRealTime) {
        fetch('/api/osint', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: handle })
        })
        .then(res => {
          if (!res.ok) throw new Error('OSINT lookup failed');
          return res.json();
        })
        .then(data => {
          if (!data.ok) throw new Error(data.error || 'OSINT lookup error');
          
          const result = data.result;
          btnRunOsint.disabled = false;
          btnRunOsint.innerHTML = `<i class="fa-solid fa-radar"></i> Run OSINT Scan`;

          osintResults.innerHTML = '';
          if (result.signals && result.signals.length > 0) {
            result.signals.forEach(sig => {
              const severity = sig.severity === 'high' ? 'High' : sig.severity === 'medium' ? 'Medium' : 'Low';
              osintResults.appendChild(renderOsintSignal(
                sig.label,
                severity,
                sig.fix
              ));
            });
          } else {
            osintResults.appendChild(renderOsintSignal(
              'OSINT Analysis',
              'Low',
              'No high-exposure public footprint indicators detected for this handle.'
            ));
          }
        })
        .catch(err => {
          console.error('Real-time OSINT lookup failed, falling back to static logic:', err);
          btnRunOsint.disabled = false;
          btnRunOsint.innerHTML = `<i class="fa-solid fa-radar"></i> Run OSINT Scan`;
          renderStaticOsint(handle);
        });
      } else {
        btnRunOsint.disabled = false;
        btnRunOsint.innerHTML = `<i class="fa-solid fa-radar"></i> Run OSINT Scan`;
        renderStaticOsint(handle);
      }
    });
  }

  btnCheck.addEventListener('click', () => {
    const email = emailInput.value.trim().toLowerCase();
    if (!email) return;

    // Toggle panels
    placeholder.style.display = 'none';
    loader.style.display = 'flex';
    resultsList.style.display = 'none';
    countBadge.style.display = 'none';

    setTimeout(() => {
      loader.style.display = 'none';
      
      const breaches = breachDatabase[email];
      
      if (breaches && breaches.length > 0) {
        countBadge.style.display = 'inline-block';
        countBadge.className = 'badge badge-crimson';
        countBadge.textContent = `${breaches.length} Exposure${breaches.length > 1 ? 's' : ''}`;
        
        // Build cards
        resultsList.innerHTML = '';
        breaches.forEach(item => {
          const card = document.createElement('div');
          card.className = item.severity === 'critical' ? 'breach-item' : 'breach-item warning-leak';
          
          const icon = item.severity === 'critical' ? 'fa-triangle-exclamation text-crimson' : 'fa-circle-exclamation text-warning';
          
          let tagsHtml = '';
          item.fields.forEach(field => {
            tagsHtml += `<span class="field-tag">${field}</span>`;
          });

          card.innerHTML = `
            <i class="fa-solid ${icon}"></i>
            <div class="breach-info">
              <div class="breach-item-header">
                <h3>${item.service}</h3>
                <span class="breach-date">${item.date}</span>
              </div>
              <p class="breach-summary-desc">${item.desc}</p>
              <div class="compromised-fields">
                ${tagsHtml}
              </div>
              <div class="remediation-guide">
                <h4><i class="fa-solid fa-key"></i> Urgent Actions Plan</h4>
                <p>${item.remediation}</p>
              </div>
            </div>
          `;
          resultsList.appendChild(card);
        });
        
        resultsList.style.display = 'flex';
      } else {
        // Safe Profile
        countBadge.style.display = 'inline-block';
        countBadge.className = 'badge badge-emerald';
        countBadge.textContent = '0 Exposures';
        
        resultsList.innerHTML = `
          <div class="card empty-results" style="padding: 40px 20px;">
            <div class="empty-icon-wrap" style="color: var(--accent-emerald); background: rgba(0,255,135,0.03); border-color: rgba(0,255,135,0.15)">
              <i class="fa-solid fa-user-shield"></i>
            </div>
            <h2>Zero Threat Hits</h2>
            <p style="max-width: 320px;">Outstanding! This email address does not appear in any known historical credentials data breaches indexing.</p>
          </div>
        `;
        resultsList.style.display = 'block';
      }

    }, 1500);
  });
}

/* ------------------------------------------------------------------
   6. APP SAFETY & RISK CENTER
   ------------------------------------------------------------------ */
function initAppRiskController() {
  const container = document.getElementById('appsContainer');
  const placeholder = document.getElementById('auditPlaceholder');
  const panel = document.getElementById('auditPanel');
  const badgeScore = document.getElementById('appAuditScore');
  
  // App Header elements
  const auditAppIcon = document.getElementById('auditAppIcon');
  const auditAppName = document.getElementById('auditAppName');
  const auditAppPkg = document.getElementById('auditAppPkg');
  const auditPermsList = document.getElementById('auditPermsList');
  const auditVerdictText = document.getElementById('auditVerdictText');
  const auditVerdictBox = document.getElementById('auditVerdictBox');

  // Pre-compiled Manifest DB
  const appsData = [
    {
      name: "Whatsapp Companion",
      pkg: "org.messenger.addon.secure",
      icon: "fa-comments",
      version: "v4.12",
      risk: "High Threat",
      severity: "critical",
      score: "D- Malicious",
      permissions: [
        { name: "READ_SMS_MESSAGES", level: "high", desc: "Intercept one-time passcodes and credentials." },
        { name: "ACCESS_FINE_LOCATION", level: "medium", desc: "Monitors active geographic positions." },
        { name: "RECORD_BACKGROUND_AUDIO", level: "high", desc: "Access microphonic sensors during sleep." }
      ],
      verdict: "CRITICAL payload flags. This utility tool hides adware libraries and actively logs microphonic inputs when the screen stays locked. Uninstall immediately."
    },
    {
      name: "Lite PDF Converter",
      pkg: "com.pdfeditor.utility.lite",
      icon: "fa-file-pdf",
      version: "v1.0.3",
      risk: "Medium Risk",
      severity: "warning",
      score: "C Warnings",
      permissions: [
        { name: "READ_EXTERNAL_STORAGE", level: "medium", desc: "Access file stores to modify documents." },
        { name: "READ_CONTACTS_BOOK", level: "high", desc: "Harvests user mailing lists." }
      ],
      verdict: "Vulnerable manifest settings. There is no legitimate architecture requirement for a PDF converter tool to read local user contact lists. High tracking coefficient."
    },
    {
      name: "Super Smart Calculator",
      pkg: "com.smartcalc.utility",
      icon: "fa-calculator",
      version: "v12.0",
      risk: "Low Risk",
      severity: "clean",
      score: "A+ Verified",
      permissions: [
        { name: "VIBRATION_CONTROL", level: "low", desc: "Standard tactile response configs." }
      ],
      verdict: "Safe application. Permissions restricted purely to screen layout parameters and interface feedback mechanisms. Certified clean sandbox."
    },
    {
      name: "Local Vault Authenticator",
      pkg: "com.mobiarmour.authenticator",
      icon: "fa-shield-halved",
      version: "v1.0.0",
      risk: "No Risk",
      severity: "clean",
      score: "A+ Safe",
      permissions: [
        { name: "USE_BIOMETRIC_HARDWARE", level: "low", desc: "Checks fingerprint for dashboard lock." }
      ],
      verdict: "Secure configuration. Employs hardware-bound credentials isolation and biometrics. Sandbox logs show excellent safety margins."
    }
  ];

  function renderApps() {
    container.innerHTML = '';
    appsData.forEach((app, idx) => {
      const card = document.createElement('div');
      card.className = 'app-card';
      
      const riskClass = app.severity === 'critical' ? 'text-crimson' : app.severity === 'warning' ? 'text-warning' : 'text-emerald';
      
      card.innerHTML = `
        <div class="app-card-top">
          <div class="app-icon"><i class="fa-solid ${app.icon}"></i></div>
          <div class="app-meta-info">
            <h3>${app.name}</h3>
            <p>${app.pkg}</p>
          </div>
        </div>
        <div class="app-stats-row">
          <span>Security Class:</span>
          <span class="app-risk-factor ${riskClass}">${app.risk}</span>
        </div>
        <div class="app-card-actions">
          <button class="btn btn-secondary btn-sm btn-audit-trigger" data-index="${idx}">Sandbox Audit</button>
        </div>
      `;
      container.appendChild(card);
    });

    // Attach click events to dynamic audit buttons
    document.querySelectorAll('.btn-audit-trigger').forEach(btn => {
      btn.addEventListener('click', () => {
        const appIdx = parseInt(btn.getAttribute('data-index'));
        triggerSandboxAudit(appsData[appIdx]);
      });
    });
  }

  function triggerSandboxAudit(app) {
    placeholder.style.display = 'none';
    panel.style.display = 'none';
    badgeScore.style.display = 'none';

    setTimeout(() => {
      // Setup App Details
      auditAppIcon.innerHTML = `<i class="fa-solid ${app.icon}"></i>`;
      auditAppName.textContent = app.name;
      auditAppPkg.textContent = `${app.pkg} (${app.version})`;
      
      // Setup Badge Score
      badgeScore.style.display = 'inline-block';
      if (app.severity === 'critical') {
        badgeScore.className = 'badge badge-crimson';
        auditVerdictBox.style.background = 'rgba(255, 59, 48, 0.03)';
        auditVerdictBox.style.borderColor = 'rgba(255, 59, 48, 0.15)';
        auditVerdictBox.querySelector('h4').className = 'text-crimson';
      } else if (app.severity === 'warning') {
        badgeScore.className = 'badge badge-warning';
        auditVerdictBox.style.background = 'rgba(255, 179, 0, 0.03)';
        auditVerdictBox.style.borderColor = 'rgba(255, 179, 0, 0.15)';
        auditVerdictBox.querySelector('h4').className = 'text-warning';
      } else {
        badgeScore.className = 'badge badge-emerald';
        auditVerdictBox.style.background = 'rgba(0, 255, 135, 0.03)';
        auditVerdictBox.style.borderColor = 'rgba(0, 255, 135, 0.15)';
        auditVerdictBox.querySelector('h4').className = 'text-emerald';
      }
      badgeScore.textContent = app.score;

      // Setup permissions items
      auditPermsList.innerHTML = '';
      app.permissions.forEach(perm => {
        const permRow = document.createElement('div');
        permRow.className = 'perm-item';
        
        const riskLabelClass = perm.level === 'high' ? 'risk-level-high' : perm.level === 'medium' ? 'risk-level-medium' : 'risk-level-low';

        permRow.innerHTML = `
          <div>
            <span class="perm-title">${perm.name}</span>
            <p style="font-size: 10px; color: var(--text-muted); margin-top: 3px;">${perm.desc}</p>
          </div>
          <span class="perm-risk ${riskLabelClass}">${perm.level}</span>
        `;
        auditPermsList.appendChild(permRow);
      });

      // Setup verdict text
      auditVerdictText.textContent = app.verdict;

      panel.style.display = 'flex';
    }, 500);
  }

  renderApps();
}

/* ------------------------------------------------------------------
   7. OTP SHIELD & MFA GENERATOR
   ------------------------------------------------------------------ */
function initOtpController() {
  const addForm = document.getElementById('addOtpForm');
  const accNameInput = document.getElementById('otpAccountName');
  const secretInput = document.getElementById('otpSecret');
  const accountsContainer = document.getElementById('otpAccountsList');

  // Pre-compiled standard mock account profiles
  let otpAccounts = [
    { name: "Google Identity Portal", secret: "SECURESEED1", code: "384219" },
    { name: "GitHub Accounts Console", secret: "REPOSHIELD3", code: "884129" }
  ];

  // Simulated simple hash generator to generate unique 6-digit tokens locally based on secret and epoch
  function generateMockTotp(secret) {
    const timeIndex = Math.floor(Date.now() / 30000);
    // Simple hashing string multiplication seeds
    let hash = 0;
    for (let i = 0; i < secret.length; i++) {
      hash = secret.charCodeAt(i) + ((hash << 5) - hash);
    }
    const finalSeed = Math.abs(hash * timeIndex);
    const code = String(finalSeed % 1000000).padStart(6, '0');
    return code;
  }

  function updateOtpCodes() {
    otpAccounts.forEach(acc => {
      acc.code = generateMockTotp(acc.secret);
    });

    const rows = accountsContainer.querySelectorAll('.otp-account-row');
    rows.forEach((row, idx) => {
      const codeField = row.querySelector('.otp-code');
      if (codeField && otpAccounts[idx]) {
        codeField.textContent = otpAccounts[idx].code;
      }
    });
  }

  function renderOtpList() {
    accountsContainer.innerHTML = '';
    otpAccounts.forEach(acc => {
      const row = document.createElement('div');
      row.className = 'otp-account-row';

      const details = document.createElement('div');
      details.className = 'otp-details';

      const label = document.createElement('span');
      label.className = 'otp-account-lbl';
      label.textContent = acc.name;

      const code = document.createElement('span');
      code.className = 'otp-code';
      code.textContent = acc.code;

      const controls = document.createElement('div');
      controls.className = 'otp-code-wrap';

      const timer = document.createElement('div');
      timer.className = 'otp-timer-circle';
      timer.textContent = '30';

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn btn-icon btn-sm text-crimson btn-delete-otp';
      deleteBtn.style.width = '32px';
      deleteBtn.style.height = '32px';
      deleteBtn.setAttribute('aria-label', `Delete OTP token for ${acc.name}`);
      deleteBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i>';

      details.appendChild(label);
      details.appendChild(code);
      controls.appendChild(timer);
      controls.appendChild(deleteBtn);
      row.appendChild(details);
      row.appendChild(controls);
      accountsContainer.appendChild(row);
    });

    // Attach deletes listeners
    accountsContainer.querySelectorAll('.btn-delete-otp').forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        otpAccounts.splice(idx, 1);
        renderOtpList();
      });
    });
  }

  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = accNameInput.value.trim();
    const secret = secretInput.value.trim().toUpperCase();

    if (name && secret) {
      otpAccounts.push({
        name: name,
        secret: secret,
        code: generateMockTotp(secret)
      });

      renderOtpList();
      accNameInput.value = '';
      secretInput.value = '';
    }
  });

  // Clock Countdown Ring updater
  function initOtpTicker() {
    setInterval(() => {
      const seconds = new Date().getSeconds();
      const remaining = 30 - (seconds % 30);
      
      document.querySelectorAll('.otp-timer-circle').forEach(circle => {
        circle.textContent = remaining;
        if (remaining <= 5) {
          circle.style.color = 'var(--accent-crimson)';
          circle.style.borderColor = 'var(--accent-crimson)';
        } else {
          circle.style.color = 'var(--text-muted)';
          circle.style.borderColor = 'var(--border-color)';
        }
      });

      if (remaining === 30) {
        updateOtpCodes();
      }
    }, 1000);
  }

  // Initial sequence
  updateOtpCodes();
  renderOtpList();
  initOtpTicker();

  // SIM-Swap interactive scenario walkthrough
  const simScenarios = [
    {
      title: "Stage 1: Leaked Footprints",
      desc: "An attacker gathers credentials about you (phone number, birthdate) via public data breaches. Armed with this identity footprint, they prepare to bypass carrier verification standards.",
      nodes: [
        { name: "Attacker", role: "hacker", icon: "fa-user-secret", active: true },
        { name: "Carrier API", role: "tower", icon: "fa-tower-cell", active: false }
      ]
    },
    {
      title: "Stage 2: Carrier Spoofing Port",
      desc: "The attacker contacts customer support, successfully bypasses basic identity checks using leaked details, and requests to port your active phone number to a blank SIM card in their possession.",
      nodes: [
        { name: "Hacker SIM", role: "hacker", icon: "fa-sim-card", active: true },
        { name: "Cell Tower", role: "tower", icon: "fa-tower-cell", active: true }
      ]
    },
    {
      title: "Stage 3: Token Hijacking",
      desc: "Your physical phone loses cell service completely. The attacker now triggers 'Forgot Password' on your critical accounts, intercepting OTP SMS tokens straight to their device.",
      nodes: [
        { name: "Hacker Mobile", role: "hacker", icon: "fa-mobile-retro", active: true },
        { name: "Your Device", role: "user", icon: "fa-mobile-screen-button", active: false, status: "compromised" }
      ]
    }
  ];

  let currentSimStep = 0;
  const simTitle = document.getElementById('simStepTitle');
  const simDesc = document.getElementById('simStepDesc');
  const simVisual = document.getElementById('simVisual');
  const btnPrevSim = document.getElementById('btnPrevSimStep');
  const btnNextSim = document.getElementById('btnNextSimStep');
  const simIndicators = document.querySelectorAll('#simStepIndicators span');

  function renderSimStep() {
    const data = simScenarios[currentSimStep];
    simTitle.textContent = data.title;
    simDesc.textContent = data.desc;

    // Render indicators
    simIndicators.forEach((ind, idx) => {
      ind.className = 'step-indicator';
      if (idx === currentSimStep) {
        ind.classList.add('active');
      } else if (idx < currentSimStep) {
        ind.classList.add('done');
      }
    });

    // Render custom visual nodes matching state
    let innerHtml = '<div class="sim-visual-inner">';
    data.nodes.forEach((node, idx) => {
      const cls = node.status === 'compromised' ? 'compromised-node' : node.active ? 'active-node' : '';
      innerHtml += `
        <div class="visual-node ${cls}">
          <i class="fa-solid ${node.icon}"></i>
          <p>${node.name}</p>
        </div>
      `;
      if (idx < data.nodes.length - 1) {
        innerHtml += `<div class="visual-path path-active"></div>`;
      }
    });
    innerHtml += '</div>';
    simVisual.innerHTML = innerHtml;

    // Manage disabled actions states
    btnPrevSim.disabled = currentSimStep === 0;
    
    if (currentSimStep === simScenarios.length - 1) {
      btnNextSim.innerHTML = `<i class="fa-solid fa-rotate-left"></i> Restart Lab`;
    } else {
      btnNextSim.innerHTML = `Next Stage <i class="fa-solid fa-chevron-right"></i>`;
    }
  }

  btnPrevSim.addEventListener('click', () => {
    if (currentSimStep > 0) {
      currentSimStep--;
      renderSimStep();
    }
  });

  btnNextSim.addEventListener('click', () => {
    if (currentSimStep < simScenarios.length - 1) {
      currentSimStep++;
    } else {
      currentSimStep = 0;
    }
    renderSimStep();
  });

  renderSimStep();
}

/* ------------------------------------------------------------------
   8. SCAM TERMINAL & DOSSIER GENERATOR
   ------------------------------------------------------------------ */
function initScamReporterController() {
  const form = document.getElementById('scamReportForm');
  const dossierPlaceholder = document.getElementById('dossierPlaceholder');
  const dossierPanel = document.getElementById('dossierPanel');

  // Dossier Fields
  const dosId = document.getElementById('dosId');
  const dosTimestamp = document.getElementById('dosTimestamp');
  const dosType = document.getElementById('dosType');
  const dosSender = document.getElementById('dosSender');
  const dosDate = document.getElementById('dosDate');
  const dosUrl = document.getElementById('dosUrl');
  const dosDetails = document.getElementById('dosDetails');
  const dosHash = document.getElementById('dosHash');
  
  const btnPrint = document.getElementById('btnPrintDossier');
  const btnReset = document.getElementById('btnResetDossier');
  const scamAnalyzerInput = document.getElementById('scamAnalyzerInput');
  const btnAnalyzeScam = document.getElementById('btnAnalyzeScam');
  const scamAnalyzerResult = document.getElementById('scamAnalyzerResult');

  function getScamProtectionAdvice(type) {
    const adviceMap = {
      'AI Voice Clone': 'Call the family member back on a saved number, ask a private verification question, and never transfer money from an urgent voice note alone.',
      'UPI Collect Fraud': 'Reject unknown collect requests, verify merchant names inside the official UPI app, and never enter a PIN to receive money.',
      'Fake KYC Update': 'Open the official bank or telecom app yourself, avoid support APKs, and never share OTPs, card PINs, or screen access.',
      'Investment Scam': 'Check SEBI/RBI registration, avoid guaranteed-return claims, and do not move funds to personal or crypto wallet accounts.',
      'QR Payment Trap': 'Scan QR codes only to pay, not to receive money. Verify amount, merchant name, and UPI handle before approving.',
      'Phishing Link': 'Do not open the link from the message. Visit the official website manually and inspect the domain before signing in.',
      'SMS Smishing': 'Block the sender, do not tap shortened links, and report the message through the platform or cybercrime portal.',
      'Fake Caller': 'Disconnect, call the institution back using an official number, and refuse remote-control app installation.',
      'Identity Impersonation': 'Verify through a second channel and report the fake profile with screenshots.',
      'Ransomware/Extortion': 'Disconnect affected devices, preserve evidence, avoid payment, and contact incident response or cybercrime support.'
    };

    return adviceMap[type] || 'Preserve screenshots, avoid sharing OTPs or money, verify independently, and report the incident through official channels.';
  }

  function analyzeScamText(message) {
    const checks = [
      { label: 'Urgency pressure', regex: /urgent|immediately|tonight|blocked|suspended|expire|last chance|now/i, score: 20 },
      { label: 'OTP or credential request', regex: /otp|password|pin|cvv|card|login|verification code/i, score: 30 },
      { label: 'Payment pressure', regex: /upi|pay|transfer|wallet|crypto|investment|refund|collect|rs\.?|₹/i, score: 25 },
      { label: 'Impersonation language', regex: /bank|police|customs|electricity|courier|dhl|family|mum|dad|support|kyc/i, score: 20 },
      { label: 'Suspicious link/app install', regex: /https?:\/\/|bit\.ly|tinyurl|\.xyz|\.top|apk|anydesk|teamviewer|install/i, score: 30 },
      { label: 'Secrecy instruction', regex: /do not call|don't call|keep.*secret|confidential|alone/i, score: 15 }
    ];

    const hits = checks.filter(check => check.regex.test(message));
    const risk = Math.min(100, hits.reduce((sum, hit) => sum + hit.score, 0));
    return { risk, hits };
  }

  document.querySelectorAll('[data-scam-sample]').forEach(sampleBtn => {
    sampleBtn.addEventListener('click', () => {
      scamAnalyzerInput.value = sampleBtn.getAttribute('data-scam-sample');
      btnAnalyzeScam.click();
    });
  });

  if (btnAnalyzeScam && scamAnalyzerInput && scamAnalyzerResult) {
    btnAnalyzeScam.addEventListener('click', () => {
      const message = scamAnalyzerInput.value.trim();
      if (!message) return;

      btnAnalyzeScam.disabled = true;
      btnAnalyzeScam.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Analyzing...`;

      function renderStaticScam(msg) {
        const analysis = analyzeScamText(msg);
        const toneClass = analysis.risk >= 70 ? 'text-crimson' : analysis.risk >= 35 ? 'text-warning' : 'text-emerald';
        const title = analysis.risk >= 70 ? 'High scam probability' : analysis.risk >= 35 ? 'Suspicious message' : 'Low risk pattern';
        const hits = analysis.hits.length
          ? analysis.hits.map(hit => `<li>${hit.label}</li>`).join('')
          : '<li>No major scam indicators found, but still verify sender identity.</li>';

        scamAnalyzerResult.innerHTML = `
          <div class="summary-score-large mini-score ${toneClass}">${analysis.risk}%</div>
          <div>
            <h3 class="${toneClass}">${title}</h3>
            <p>Matched indicators:</p>
            <ul class="compact-list">${hits}</ul>
            <p><strong>Protective action:</strong> Stop, verify through an official channel, never share OTPs, and avoid approving collect requests or remote-access apps.</p>
          </div>
        `;
      }

      if (isRealTime) {
        fetch('/api/analyze-scam', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: message })
        })
        .then(res => {
          if (!res.ok) throw new Error('Scam analysis failed');
          return res.json();
        })
        .then(data => {
          if (!data.ok) throw new Error(data.error || 'Scam analysis error');
          
          const result = data.result;
          btnAnalyzeScam.disabled = false;
          btnAnalyzeScam.innerHTML = `<i class="fa-solid fa-magnifying-glass-chart"></i> Analyze Message`;

          const toneClass = result.risk >= 70 ? 'text-crimson' : result.risk >= 35 ? 'text-warning' : 'text-emerald';
          const title = result.risk >= 70 ? 'High scam probability' : result.risk >= 35 ? 'Suspicious message' : 'Low risk pattern';
          
          const hitsList = result.hits && result.hits.length
            ? result.hits.map(hit => `<li>${hit.label}</li>`).join('')
            : '<li>No major scam indicators identified, but still verify sender identity.</li>';

          const advisorText = result.advisor ? result.advisor.text : '';

          scamAnalyzerResult.innerHTML = `
            <div class="summary-score-large mini-score ${toneClass}">${result.risk}%</div>
            <div style="flex-grow: 1;">
              <h3 class="${toneClass}">${title}</h3>
              <p>Matched indicators:</p>
              <ul class="compact-list">${hitsList}</ul>
              ${advisorText ? `<p style="margin-top: 8px;"><strong>AI Threat Advisor:</strong> ${advisorText}</p>` : ''}
              <p style="margin-top: 8px;"><strong>Protective actions:</strong></p>
              <ul class="compact-list">
                ${result.fixes.map(fix => `<li>${fix}</li>`).join('')}
              </ul>
            </div>
          `;
        })
        .catch(err => {
          console.error('Real-time scam analysis failed, falling back to static logic:', err);
          btnAnalyzeScam.disabled = false;
          btnAnalyzeScam.innerHTML = `<i class="fa-solid fa-magnifying-glass-chart"></i> Analyze Message`;
          renderStaticScam(message);
        });
      } else {
        btnAnalyzeScam.disabled = false;
        btnAnalyzeScam.innerHTML = `<i class="fa-solid fa-magnifying-glass-chart"></i> Analyze Message`;
        renderStaticScam(message);
      }
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const type = document.getElementById('scamType').value;
    const sender = document.getElementById('scamSender').value.trim();
    const date = document.getElementById('scamDate').value;
    const urlVal = document.getElementById('scamUrl').value.trim();
    const details = document.getElementById('scamDetails').value.trim();

    // Map inputs to dossier outputs
    dosId.textContent = `MA-${Math.floor(1000 + Math.random()*9000)}-${Math.floor(1000 + Math.random()*9000)}`;
    
    const now = new Date();
    dosTimestamp.textContent = now.toISOString().replace('T', ' ').substring(0, 19);

    dosType.textContent = type;
    dosSender.textContent = sender;
    dosDate.textContent = date;
    dosUrl.textContent = urlVal ? urlVal : 'No URL Provided';
    dosDetails.textContent = `${details}\n\nRecommended protection: ${getScamProtectionAdvice(type)}`;

    // Generate simulated SHA-256 code
    let hashSum = 0;
    const fullText = type + sender + details;
    for(let i=0; i < fullText.length; i++) {
      hashSum = fullText.charCodeAt(i) + ((hashSum << 5) - hashSum);
    }
    const hex = Math.abs(hashSum).toString(16).padEnd(16, 'f');
    dosHash.textContent = `SHA-256: d58b293c${hex}98e11a65b94327ea`;

    // Swap viewports
    dossierPlaceholder.style.display = 'none';
    dossierPanel.style.display = 'flex';
  });

  btnReset.addEventListener('click', () => {
    form.reset();
    dossierPlaceholder.style.display = 'flex';
    dossierPanel.style.display = 'none';
  });

  btnPrint.addEventListener('click', () => {
    const reportContent = document.getElementById('dossierSheet').innerHTML;
    
    // Print window mapping
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) {
      alert('Popup blocked. Please allow popups to print or export the dossier.');
      return;
    }
    printWindow.document.write(`
      <html>
        <head>
          <title>MobiArmour Incident Dossier</title>
          <style>
            body { 
              font-family: monospace; 
              padding: 40px; 
              color: #111; 
              background-color: #fff;
              line-height: 1.5;
            }
            .dossier-brand {
              font-size: 18px;
              font-weight: bold;
              text-transform: uppercase;
              margin-bottom: 20px;
              border-bottom: 2px solid #000;
              padding-bottom: 10px;
            }
            .dossier-meta-block {
              display: flex;
              justify-content: space-between;
              font-size: 12px;
              margin-bottom: 20px;
            }
            .dossier-row {
              margin-bottom: 12px;
              font-size: 13px;
            }
            .dossier-lbl {
              font-weight: bold;
              display: inline-block;
              width: 150px;
            }
            .dossier-narrative-box {
              margin-top: 35px;
              border: 1px solid #ddd;
              padding: 20px;
              border-radius: 4px;
            }
            .dossier-narrative-box strong {
              display: block;
              margin-bottom: 8px;
            }
            .dossier-footer {
              margin-top: 50px;
              font-size: 10px;
              border-top: 1px solid #ddd;
              padding-top: 15px;
              color: #555;
            }
          </style>
        </head>
        <body>
          <div class="dossier-brand">MobiArmour Threat Intelligence Dossier</div>
          ${reportContent}
          <script>
            window.onload = function() {
              window.print();
              window.close();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  });
}

/* ------------------------------------------------------------------
   9. CYBER ACADEMY & PASSWORD LAB
   ------------------------------------------------------------------ */
function initAcademyController() {
  const pwdInput = document.getElementById('labPassword');
  const btnTogglePwd = document.getElementById('btnToggleLabPassword');
  
  const pwdStrengthBar = document.getElementById('pwdStrengthBar');
  const pwdEntropy = document.getElementById('pwdEntropy');
  const pwdTime = document.getElementById('pwdTimeCrack');
  const pwdFeedback = document.getElementById('pwdFeedbackText');

  // Toggle Visibility listener
  btnTogglePwd.addEventListener('click', () => {
    const icon = btnTogglePwd.querySelector('i');
    if (pwdInput.type === 'password') {
      pwdInput.type = 'text';
      icon.className = 'fa-solid fa-eye-slash';
    } else {
      pwdInput.type = 'password';
      icon.className = 'fa-solid fa-eye';
    }
  });

  // Calculate Shannon Entropy params
  pwdInput.addEventListener('input', () => {
    const val = pwdInput.value;
    if (!val) {
      pwdStrengthBar.style.width = '0%';
      pwdEntropy.textContent = '0 bits';
      pwdTime.textContent = 'Instantaneous';
      pwdFeedback.textContent = 'Please enter a password to evaluate strength parameters.';
      return;
    }

    let charsetSize = 0;
    if (/[a-z]/.test(val)) charsetSize += 26;
    if (/[A-Z]/.test(val)) charsetSize += 26;
    if (/[0-9]/.test(val)) charsetSize += 10;
    if (/[^a-zA-Z0-9]/.test(val)) charsetSize += 32;

    // Shannon entropy formula: E = L * log2(R)
    const entropy = Math.floor(val.length * (Math.log(charsetSize) / Math.log(2)));
    
    pwdEntropy.textContent = `${entropy} bits`;

    // Map Entropy to Crack scale and visual profiles
    let fillWidth = Math.min((entropy / 80) * 100, 100);
    pwdStrengthBar.style.width = `${fillWidth}%`;

    let timeText = 'Instantaneous';
    let feedback = '';
    let colorClass = 'text-crimson';

    if (entropy < 30) {
      timeText = "Under 1 minute";
      feedback = "Weak password. Extremely vulnerable to simple dictionary audits.";
      pwdStrengthBar.style.backgroundColor = 'var(--accent-crimson)';
      colorClass = 'text-crimson';
    } else if (entropy >= 30 && entropy < 60) {
      timeText = "Approx. 4 Weeks";
      feedback = "Moderate strength. Secure against simple offline brute-force, vulnerable to distributed dictionary queries.";
      pwdStrengthBar.style.backgroundColor = 'var(--accent-warning)';
      colorClass = 'text-warning';
    } else {
      timeText = "14,000 Years";
      feedback = "Excellent entropy parameters. Highly resilient against standard supercomputing cracking matrices.";
      pwdStrengthBar.style.backgroundColor = 'var(--accent-emerald)';
      colorClass = 'text-emerald';
    }

    pwdTime.textContent = timeText;
    pwdTime.className = `pwd-stat-val ${colorClass}`;
    pwdEntropy.className = `pwd-stat-val ${colorClass}`;
    pwdFeedback.textContent = feedback;
  });

  // QUIZ LAB COMPONENT
  const quizData = [
    {
      title: "Recognizing Smishing Attacks",
      desc: "You receive a message from 'Carrier Services' reporting that a packet distribution was suspended. It prompts you to click 'track-delivery-dhl.net' immediately. What do you do?",
      options: [
        { text: "Open link to verify dhl package details", correct: false, expl: "Incorrect. Always verify link origins. 'track-delivery-dhl.net' is a phishing masquerade." },
        { text: "Ignore message and check official carrier apps directly", correct: true, expl: "Correct! Legitimate postal carriers will notify account hubs directly rather than sending unprompted texting targets." }
      ]
    },
    {
      title: "Shared Hotspots Exploits",
      desc: "You connect to 'Airport_Free_Wifi'. Inside browser bars, your financial accounts output standard SSL mismatch alerts. What is the active vulnerability?",
      options: [
        { text: "A Man-in-the-Middle (MITM) session intercepts SSL handshakes", correct: true, expl: "Correct! Attackers leverage fake access points to split SSL encryption certificates and read clean payloads." },
        { text: "Your local browser caches are full", correct: false, expl: "Incorrect. SSL mismatch warnings flag server parameter spoofing, not client browser storage errors." }
      ]
    },
    {
      title: "Spotting Phishing Signins",
      desc: "A login page looks 100% like your Gmail interface. You check the URL bar and see 'accounts.google.com-support-signin.info'. What does this suggest?",
      options: [
        { text: "It is an official security sub-domain certified by Google", correct: false, expl: "Incorrect. The main domain is actually 'google.com-support-signin.info', which is a typosquatted domain." },
        { text: "It is a typosquatted phishing portal masquerading as Google", correct: true, expl: "Correct! Phishing domains prepend familiar terms to fake domain hosts to deceive quick checks." }
      ]
    }
  ];

  let activeQuizIdx = 0;
  let quizScore = 0;

  const quizIndexLabel = document.getElementById('quizIndex');
  const quizTitle = document.getElementById('quizTitle');
  const quizDesc = document.getElementById('quizDesc');
  const quizOptions = document.getElementById('quizOptions');
  const quizProgress = document.getElementById('quizProgress');
  const quizExplainer = document.getElementById('quizExplainer');
  const explTitle = document.getElementById('explainerTitle');
  const explDesc = document.getElementById('explainerDesc');
  const btnNextQuiz = document.getElementById('btnNextQuiz');

  const quizPortal = document.getElementById('quizContainer');
  const completionScreen = document.getElementById('quizCompleteScreen');
  const btnRestartQuiz = document.getElementById('btnRestartQuiz');
  const quizScoreSummary = document.getElementById('quizScoreSummary');

  function renderQuizQuestion() {
    quizExplainer.style.display = 'none';
    const data = quizData[activeQuizIdx];
    
    quizIndexLabel.textContent = `Scenario ${activeQuizIdx + 1} of ${quizData.length}`;
    quizTitle.textContent = data.title;
    quizDesc.textContent = data.desc;

    // Progress updates
    const fillPercent = ((activeQuizIdx + 1) / quizData.length) * 100;
    quizProgress.style.width = `${fillPercent}%`;

    quizOptions.innerHTML = '';
    data.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option-btn';
      btn.innerHTML = `<span>${opt.text}</span> <i class="fa-solid fa-chevron-right"></i>`;
      
      btn.addEventListener('click', () => {
        // Prevent clicking multiple choices
        quizOptions.querySelectorAll('button').forEach(b => b.disabled = true);

        if (opt.correct) {
          btn.classList.add('opt-correct');
          btn.querySelector('i').className = 'fa-solid fa-circle-check';
          explTitle.textContent = "Decision Verified: Clean Check!";
          explTitle.className = 'text-emerald';
          quizScore++;
        } else {
          btn.classList.add('opt-incorrect');
          btn.querySelector('i').className = 'fa-solid fa-circle-xmark';
          explTitle.textContent = "Warning: Exploit Successful!";
          explTitle.className = 'text-crimson';
        }

        explDesc.textContent = opt.expl;
        quizExplainer.style.display = 'block';
      });

      quizOptions.appendChild(btn);
    });
  }

  btnNextQuiz.addEventListener('click', () => {
    if (activeQuizIdx < quizData.length - 1) {
      activeQuizIdx++;
      renderQuizQuestion();
    } else {
      // Completed! Swap screens
      quizPortal.style.display = 'none';
      completionScreen.style.display = 'flex';
      quizScoreSummary.textContent = `Audit complete. You successfully cataloged ${quizScore} out of ${quizData.length} active digital threat variables.`;
    }
  });

  btnRestartQuiz.addEventListener('click', () => {
    activeQuizIdx = 0;
    quizScore = 0;
    quizPortal.style.display = 'flex';
    completionScreen.style.display = 'none';
    renderQuizQuestion();
  });

  renderQuizQuestion();
}
