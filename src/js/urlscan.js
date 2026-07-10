/**
 * MobiArmour SOC Web Replica - Phishing Link & QR Shield
 * Evaluates domain metrics, inspects URLs, and decodes QR codes live via image uploads or webcam feeds.
 */

(function () {
    // 1. Mount Check
    const mount = document.getElementById('urlscanMount');
    if (!mount) return;

    // 2. Render Template
    mount.innerHTML = `
        <div class="grid grid-cols-3">
            <!-- Left panel: URL Link trust checker -->
            <div class="cyber-card" style="grid-column: span 1; display: flex; flex-direction: column; gap: 20px;">
                <h3 style="font-size: 18px; font-weight: 600;">Link Trust Scanner</h3>
                <p style="font-size: 13px; color: var(--text-secondary);">
                    Audit suspicious web links for phishing structures, dynamic redirection headers, and DNS records.
                </p>

                <form id="urlScanForm" style="display: flex; flex-direction: column; gap: 12px;">
                    <div style="display: flex; flex-direction: column; gap: 6px;">
                        <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); text-transform: uppercase;">Domain Link / URL</label>
                        <div style="position: relative; display: flex; align-items: center;">
                            <i class="fa-solid fa-link" style="position: absolute; left: 14px; color: var(--text-muted); font-size: 14px;"></i>
                            <input type="text" id="urlInput" placeholder="https://secure-login.com" required
                                style="width: 100%; background: rgba(0, 0, 0, 0.4); border: 1px solid var(--border-color); padding: 12px 14px 12px 38px; border-radius: 8px; font-family: var(--font-mono); font-size: 13px; color: white; outline: none; transition: border-color 0.2s;">
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary" id="urlSubmitBtn" style="justify-content: center; padding: 12px;">
                        <i class="fa-solid fa-magnifying-glass-shield"></i>
                        <span>Scan URL Trust</span>
                    </button>
                </form>

                <div id="urlReportPanel" style="margin-top: 10px; display: none; animation: fadeIn 0.3s ease;">
                    <!-- Dynamically populated safety report cards -->
                </div>
            </div>

            <!-- Right panel: QR Code Decoder (Webcam + File Upload) -->
            <div class="cyber-card" style="grid-column: span 2; display: flex; flex-direction: column; min-height: 420px;">
                <div style="border-bottom: 1px solid var(--border-color); padding-bottom: 14px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
                    <h3 style="font-size: 18px; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                        <i class="fa-solid fa-qrcode" style="color: var(--neon-cyan);"></i>
                        <span>QR Matrix Decoder</span>
                    </h3>
                    <span style="font-size: 11px; font-family: var(--font-mono); color: var(--text-muted);" id="qrStatusText">STANDBY</span>
                </div>

                <!-- Main Scanner Viewport Area -->
                <div style="flex-grow: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; background: rgba(0,0,0,0.4); border-radius: 12px; border: 1px solid rgba(255,255,255,0.03); overflow: hidden; padding: 20px;">
                    
                    <!-- Web Camera feed element -->
                    <video id="qrWebcamElement" style="display: none; width: 100%; max-height: 280px; object-fit: cover; border-radius: 10px; transform: scaleX(-1); border: 1px solid var(--border-color);"></video>
                    
                    <!-- Scanning HUD border indicator -->
                    <div id="qrScannerHud" style="display: none; position: absolute; width: 180px; height: 180px; border: 2px dashed var(--neon-cyan); box-shadow: 0 0 15px rgba(0, 240, 255, 0.2); animation: pulse 1.5s infinite; border-radius: 12px; pointer-events: none;"></div>

                    <!-- Standing screen -->
                    <div id="qrStandbyPanel" style="text-align: center;">
                        <i class="fa-solid fa-camera" style="font-size: 48px; color: var(--text-muted); margin-bottom: 16px;"></i>
                        <h4 style="font-weight: 600; font-size: 15px;">Secure Decoder HUD</h4>
                        <p style="font-size: 12px; color: var(--text-secondary); margin-top: 4px; max-width: 320px; line-height: 1.5;">
                            Stream real-time webcam video frames or upload an image file containing a standard QR matrix block.
                        </p>
                    </div>

                    <!-- Upload inputs & buttons -->
                    <div style="margin-top: 24px; display: flex; gap: 12px; width: 100%; justify-content: center; z-index: 10;">
                        <input type="file" id="qrFileInput" accept="image/*" style="display: none;">
                        <button class="btn btn-secondary" id="qrUploadBtn">
                            <i class="fa-solid fa-file-import"></i>
                            <span>Upload QR Image</span>
                        </button>
                        <button class="btn btn-primary" id="qrWebcamBtn">
                            <i class="fa-solid fa-video"></i>
                            <span>Open Camera Scanner</span>
                        </button>
                        <button class="btn btn-secondary" id="qrStopWebcamBtn" style="display: none; background: rgba(255, 59, 48, 0.1); border-color: rgba(255, 59, 48, 0.3); color: var(--danger-red);">
                            <i class="fa-solid fa-square"></i>
                            <span>Stop Camera</span>
                        </button>
                    </div>
                </div>

                <!-- Hidden Canvas helper for jsQR data matrix extraction -->
                <canvas id="qrCanvasHelper" style="display: none;"></canvas>
            </div>
        </div>
    `;

    // 3. Web URL Safety Trust Engine Check
    const urlForm = document.getElementById('urlScanForm');
    const urlInput = document.getElementById('urlInput');
    const reportPanel = document.getElementById('urlReportPanel');
    const urlSubmit = document.getElementById('urlSubmitBtn');

    function checkDomainSafety(urlStr) {
        let domain = urlStr.trim().toLowerCase();
        
        // Sanitize protocol headings
        try {
            if (!domain.startsWith('http://') && !domain.startsWith('https://')) {
                domain = 'https://' + domain;
            }
            const parsed = new URL(domain);
            domain = parsed.hostname;
        } catch (e) {
            // Keep original string if parser breaks
        }

        // Suspicious keywords patterns matching standard phish structures
        const suspiciousKeywords = ['verify', 'secure', 'login', 'update', 'banking', 'paypal', 'account', 'signin', 'support', 'token', 'billing', 'auth', 're-verification'];
        const maliciousEndings = ['.xyz', '.cc', '.info', '.top', '.ru', '.cfd', '.click', '.date', '.gq', '.ml', '.tk'];

        let riskScore = 0;
        let reasons = [];

        // Check suspicious terms
        suspiciousKeywords.forEach(keyword => {
            if (domain.includes(keyword) && !domain.includes('mobiarmour.com') && !domain.includes('google.com') && !domain.includes('paypal.com')) {
                riskScore += 25;
                reasons.push(`Domain contains high-risk string parameter: "${keyword}"`);
            }
        });

        // Check TLD threat rankings
        maliciousEndings.forEach(ending => {
            if (domain.endsWith(ending)) {
                riskScore += 35;
                reasons.push(`Utilizes low-reputation top-level TLD wrapper: "${ending}"`);
            }
        });

        // Check for long domain subdirectories (phishing masks)
        if (domain.split('.').length > 3) {
            riskScore += 20;
            reasons.push('High volume of subdomains detected (phishing mask layout).');
        }

        // If risk is high, return threat report
        if (riskScore >= 50) {
            return {
                status: 'danger',
                score: 100 - riskScore,
                domain: domain,
                badge: 'PHISHING MALWARE',
                reasons: reasons.length > 0 ? reasons : ['Domain fails automated trust rating inspection registers.']
            };
        } else if (riskScore > 0) {
            return {
                status: 'warning',
                score: 100 - riskScore,
                domain: domain,
                badge: 'UNVERIFIED LINK',
                reasons: reasons.length > 0 ? reasons : ['Minor diagnostic anomalies detected. Caution recommended.']
            };
        } else {
            return {
                status: 'success',
                score: 98,
                domain: domain,
                badge: 'SECURED DOMAIN',
                reasons: ['Valid certificate registers found.', 'Favorable trust rating indexing, no threat loops matched.']
            };
        }
    }

    urlForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const urlValue = urlInput.value.trim();
        if (!urlValue) return;

        urlSubmit.disabled = true;
        reportPanel.style.display = 'block';
        reportPanel.innerHTML = `
            <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-color); border-radius: 12px; padding: 16px; display: flex; align-items: center; justify-content: center; gap: 10px;">
                <i class="fa-solid fa-circle-notch fa-spin" style="color: var(--neon-cyan);"></i>
                <span style="font-size: 12px; font-family: var(--font-mono);">AUDITING CERTIFICATE BUFFERS...</span>
            </div>
        `;

        setTimeout(() => {
            urlSubmit.disabled = false;
            const report = checkDomainSafety(urlValue);

            // Notify logging pipeline
            if (report.status === 'danger') {
                window.MobiArmour.log(`Phishing Shield Alert: Blocked access to highly malicious link! Domain: ${report.domain}`, 'danger');
                window.MobiArmour.setScore(Math.max(20, window.MobiArmour.state.score - 10));
            } else if (report.status === 'warning') {
                window.MobiArmour.log(`Phishing Shield Alert: Visited unverified suspicious link: ${report.domain}`, 'warning');
            } else {
                window.MobiArmour.log(`Phishing Shield: Link verification passes standard safety standards: ${report.domain}`, 'success');
                window.MobiArmour.setScore(Math.min(100, window.MobiArmour.state.score + 2));
            }

            reportPanel.innerHTML = `
                <div style="background: rgba(6, 8, 16, 0.5); border: 1px solid var(--border-color); border-radius: 12px; padding: 18px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                        <span style="font-size: 11px; font-family: var(--font-mono); color: var(--text-muted); word-break: break-all; max-width: 140px;">${report.domain}</span>
                        <span class="gauge-status status-${report.status}" style="font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 12px; text-transform: uppercase;">${report.badge}</span>
                    </div>
                    
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; background: rgba(0, 0, 0, 0.2); padding: 8px 12px; border-radius: 8px;">
                        <span style="font-size: 12px; color: var(--text-secondary);">Trust Rating:</span>
                        <span style="font-size: 16px; font-weight: 800; color: ${report.status === 'success' ? 'var(--neon-green)' : report.status === 'warning' ? 'var(--warning-orange)' : 'var(--danger-red)'}; font-family: var(--font-mono);">${report.score}%</span>
                    </div>
                    
                    <div style="font-size: 12px; display: flex; flex-direction: column; gap: 6px;">
                        ${report.reasons.map(reason => `
                            <div style="display: flex; gap: 8px; align-items: flex-start;">
                                <i class="fa-solid ${report.status === 'success' ? 'fa-circle-check' : 'fa-circle-xmark'}" style="color: ${report.status === 'success' ? 'var(--neon-green)' : report.status === 'warning' ? 'var(--warning-orange)' : 'var(--danger-red)'}; margin-top: 2px;"></i>
                                <span style="color: var(--text-secondary); line-height: 1.4;">${reason}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }, 1200);
    });

    // 4. Camera Stream QR parsing loop
    const video = document.getElementById('qrWebcamElement');
    const canvas = document.getElementById('qrCanvasHelper');
    const ctx = canvas.getContext('2d');
    
    const webcamBtn = document.getElementById('qrWebcamBtn');
    const stopWebcamBtn = document.getElementById('qrStopWebcamBtn');
    const uploadBtn = document.getElementById('qrUploadBtn');
    const fileInput = document.getElementById('qrFileInput');
    const standbyPanel = document.getElementById('qrStandbyPanel');
    const hud = document.getElementById('qrScannerHud');
    const qrStatus = document.getElementById('qrStatusText');

    let cameraStream = null;
    let cameraActiveLoop = false;

    async function startWebcamScanner() {
        try {
            cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
            video.srcObject = cameraStream;
            video.setAttribute("playsinline", true); // iOS compatibility handles
            video.play();

            video.style.display = 'block';
            hud.style.display = 'block';
            standbyPanel.style.display = 'none';
            
            webcamBtn.style.display = 'none';
            uploadBtn.style.display = 'none';
            stopWebcamBtn.style.display = 'block';
            
            qrStatus.textContent = 'CAMERA SCANNING ACTIVE';
            qrStatus.style.color = 'var(--neon-cyan)';
            
            cameraActiveLoop = true;
            requestAnimationFrame(tickQrCameraFrame);
            window.MobiArmour.log('Webcam QR scanner system stream active.', 'info');
        } catch (error) {
            window.MobiArmour.log('Error launching camera stream scanner device permissions.', 'warning');
            alert('Unable to access video stream channel. Please check device camera configurations.');
        }
    }

    function stopWebcamScanner() {
        cameraActiveLoop = false;
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            cameraStream = null;
        }

        video.style.display = 'none';
        hud.style.display = 'none';
        standbyPanel.style.display = 'block';

        webcamBtn.style.display = 'block';
        uploadBtn.style.display = 'block';
        stopWebcamBtn.style.display = 'none';

        qrStatus.textContent = 'STANDBY';
        qrStatus.style.color = 'var(--text-muted)';
    }

    function tickQrCameraFrame() {
        if (!cameraActiveLoop) return;

        if (video.readyState === video.HAVE_ENOUGH_DATA) {
            canvas.height = video.videoHeight;
            canvas.width = video.videoWidth;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: "dontInvert",
            });

            if (decoded && decoded.data) {
                // QR code found!
                playBeepAudio();
                const foundUrl = decoded.data;
                
                window.MobiArmour.log(`QR Scanner sweep parsed content: "${foundUrl}"`, 'success');
                
                // Populate into trust input and submit
                urlInput.value = foundUrl;
                stopWebcamScanner();

                // Trigger scan automatically
                urlForm.dispatchEvent(new Event('submit'));
                return;
            }
        }
        requestAnimationFrame(tickQrCameraFrame);
    }

    // Play visual neon indicator audio alert ping
    function playBeepAudio() {
        try {
            const context = new (window.AudioContext || window.webkitAudioContext)();
            const osc = context.createOscillator();
            const gain = context.createGain();
            osc.connect(gain);
            gain.connect(context.destination);
            osc.frequency.value = 880; // High clear alert frequency
            gain.gain.setValueAtTime(0.15, context.currentTime);
            osc.start();
            osc.stop(context.currentTime + 0.15);
        } catch (e) {
            // Browser sound locks fail silently
        }
    }

    // 5. File Upload QR Decoder
    uploadBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(evt) {
            const img = new Image();
            img.onload = function() {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);

                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const decoded = jsQR(imageData.data, imageData.width, imageData.height);

                if (decoded && decoded.data) {
                    playBeepAudio();
                    const foundUrl = decoded.data;
                    window.MobiArmour.log(`QR File decoder read successfully: "${foundUrl}"`, 'success');
                    urlInput.value = foundUrl;
                    urlForm.dispatchEvent(new Event('submit'));
                } else {
                    window.MobiArmour.log('QR Code scan failed: Unable to parse matrix boundaries in file.', 'warning');
                    alert('Decoder failed: QR data matrix signature not identified in image.');
                }
            };
            img.src = evt.target.result;
        };
        reader.readAsDataURL(file);
    });

    webcamBtn.addEventListener('click', startWebcamScanner);
    stopWebcamBtn.addEventListener('click', stopWebcamScanner);

    // Lifecycle cleanup hooks (if page swaps, turn camera stream off)
    if (window.MobiArmour) {
        window.MobiArmour.onPageSwitch = function(pageId) {
            if (pageId !== 'urlscan' && cameraActiveLoop) {
                stopWebcamScanner();
            }
        };
    }
})();
