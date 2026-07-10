/**
 * MobiArmour SOC Web Replica - Data Breach & OSINT Scanner
 * Performs mock database auditing and dynamic OSINT sweeps with premium styling.
 */

(function () {
    // 1. Module Setup
    const mount = document.getElementById('breachMount');
    if (!mount) return;

    // 2. Mock Breach Databases
    const mockBreachDatabase = {
        'test@gmail.com': [
            { source: 'Canva Leaks', date: '2023-05-12', severity: 'danger', type: 'Email, Passwords (plain-text), Phone, Name', desc: 'A massive data exposure containing raw customer login matrices.' },
            { source: 'Adobe Systems', date: '2019-10-04', severity: 'warning', type: 'Email, Passwords (encrypted), Hints', desc: 'Adobe user information database breach.' }
        ],
        'admin@mobiarmour.com': [
            { source: 'Corporate Gateway Phish', date: '2025-01-20', severity: 'danger', type: 'IPs, Auth Session Keys, Credentials', desc: 'Active phishing sweep targeting administrative staff portals.' }
        ],
        'leak@yahoo.com': [
            { source: 'LinkedIn Scraping Archive', date: '2021-06-11', severity: 'warning', type: 'Job Title, Profile URL, Email, Phones', desc: 'Aggregated dataset exposed via API vulnerabilities.' },
            { source: 'Zynga Gaming Core', date: '2019-09-02', severity: 'danger', type: 'Email, Salted SHA-1 Passwords, Name', desc: 'Player authentication server database breach.' },
            { source: 'Wattpad Exposure Hub', date: '2020-07-15', severity: 'danger', type: 'Passwords (bcrypt), Usernames, Emails', desc: 'Breached database sold on public exploit directories.' }
        ]
    };

    // 3. Render HTML Layout template
    mount.innerHTML = `
        <div class="grid grid-cols-3">
            <!-- Left panel: Search & Trigger -->
            <div class="cyber-card" style="grid-column: span 1; display: flex; flex-direction: column; gap: 20px;">
                <h3 style="font-size: 18px; font-weight: 600;">Breach Audit</h3>
                <p style="font-size: 13px; color: var(--text-secondary);">
                    Audit your email address or corporate credentials against public compromised catalogs.
                </p>
                
                <form id="breachSearchForm" style="display: flex; flex-direction: column; gap: 12px;">
                    <div style="display: flex; flex-direction: column; gap: 6px;">
                        <label style="font-size: 12px; font-weight: 600; color: var(--text-secondary); text-transform: uppercase;">Target Identity</label>
                        <div style="position: relative; display: flex; align-items: center;">
                            <i class="fa-solid fa-envelope" style="position: absolute; left: 14px; color: var(--text-muted); font-size: 14px;"></i>
                            <input type="text" id="breachInput" placeholder="email@domain.com" required
                                style="width: 100%; background: rgba(0, 0, 0, 0.4); border: 1px solid var(--border-color); padding: 12px 14px 12px 38px; border-radius: 8px; font-family: var(--font-mono); font-size: 13px; color: white; outline: none; transition: border-color 0.2s;">
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary" id="breachSubmitBtn" style="justify-content: center; padding: 12px;">
                        <i class="fa-solid fa-radar"></i>
                        <span>Scan for Exposures</span>
                    </button>
                </form>

                <!-- Mock quick tips -->
                <div style="margin-top: 10px; padding: 14px; background: rgba(0, 240, 255, 0.03); border: 1px solid rgba(0, 240, 255, 0.1); border-radius: 10px;">
                    <h4 style="font-size: 13px; color: var(--neon-cyan); margin-bottom: 6px; font-weight: 600;">💡 Try scanning:</h4>
                    <ul style="list-style: none; font-size: 12px; color: var(--text-secondary); display: flex; flex-direction: column; gap: 4px; font-family: var(--font-mono);">
                        <li>• test@gmail.com</li>
                        <li>• leak@yahoo.com</li>
                        <li>• admin@mobiarmour.com</li>
                    </ul>
                </div>
            </div>

            <!-- Right panel: Interactive OSINT Radar Map -->
            <div class="cyber-card" style="grid-column: span 2; display: flex; flex-direction: column; min-height: 400px;">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 14px; margin-bottom: 20px;">
                    <h3 style="font-size: 18px; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                        <i class="fa-solid fa-satellite-dish" style="color: var(--neon-cyan);"></i>
                        <span>Active Sweep Coordinates</span>
                    </h3>
                    <div id="radarMapStatus" style="font-size: 11px; font-family: var(--font-mono); color: var(--text-muted);">
                        SYSTEM READY
                    </div>
                </div>

                <!-- Live dynamic radar coordinate mapping canvas container -->
                <div id="radarDisplayBox" style="flex-grow: 1; display: flex; align-items: center; justify-content: center; position: relative; background: rgba(0, 0, 0, 0.4); border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.03); overflow: hidden; min-height: 280px;">
                    <div id="radarGrid" class="radar-matrix" style="position: absolute; inset: 0; display: grid; grid-template-columns: repeat(10, 1fr); grid-template-rows: repeat(10, 1fr); opacity: 0.25;">
                        <!-- dynamic square matrix elements for neon flashing maps -->
                    </div>
                    
                    <div id="radarScannerSweep" style="display: none; position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(180deg, transparent 0%, rgba(0, 240, 255, 0.2) 50%, transparent 100%); pointer-events: none; animation: radarSweepAnim 2s linear infinite;"></div>

                    <!-- Inner feedback panel -->
                    <div id="radarResultPanel" style="z-index: 5; text-align: center; max-width: 80%; padding: 20px; animation: fadeIn 0.4s ease;">
                        <i class="fa-solid fa-fingerprint" style="font-size: 54px; color: var(--text-muted); margin-bottom: 16px;"></i>
                        <h4 style="font-weight: 600; font-size: 16px;">System Waiting</h4>
                        <p style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">Submit an email to map identity vectors across databases.</p>
                    </div>
                </div>
            </div>
        </div>
    `;

    // 4. Inject Dynamic Radar Matrix Squares
    const grid = document.getElementById('radarGrid');
    if (grid) {
        let gridHtml = '';
        for (let i = 0; i < 100; i++) {
            gridHtml += `<div style="border: 1px solid rgba(255, 255, 255, 0.05); transition: background-color 0.8s ease;" id="matrix_cell_${i}"></div>`;
        }
        grid.innerHTML = gridHtml;
    }

    // 5. CSS animation for sweep grid
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
        @keyframes radarSweepAnim {
            0% { transform: translateY(-100%); }
            100% { transform: translateY(100%); }
        }
        .matrix-active-node {
            background-color: rgba(255, 59, 48, 0.15);
            border-color: var(--danger-red) !important;
            box-shadow: 0 0 8px rgba(255, 59, 48, 0.6);
        }
        .matrix-secure-node {
            background-color: rgba(57, 255, 20, 0.1);
            border-color: var(--neon-green) !important;
        }
    `;
    document.head.appendChild(styleSheet);

    // 6. Submit Event Handler
    const searchForm = document.getElementById('breachSearchForm');
    const submitBtn = document.getElementById('breachSubmitBtn');
    const radarResultPanel = document.getElementById('radarResultPanel');
    const radarSweep = document.getElementById('radarScannerSweep');
    const radarStatus = document.getElementById('radarMapStatus');
    const inputField = document.getElementById('breachInput');

    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const targetEmail = inputField.value.trim().toLowerCase();
        
        submitBtn.disabled = true;
        radarSweep.style.display = 'block';
        radarStatus.textContent = 'SWEEPING DATABASES...';
        radarStatus.style.color = 'var(--neon-cyan)';
        
        // Reset and clear matrix square classes
        for (let i = 0; i < 100; i++) {
            const cell = document.getElementById(`matrix_cell_${i}`);
            if (cell) cell.className = '';
        }

        radarResultPanel.innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; gap: 14px;">
                <i class="fa-solid fa-spinner fa-spin" style="font-size: 38px; color: var(--neon-cyan);"></i>
                <h4 style="font-weight: 600; font-size: 15px; font-family: var(--font-mono);">QUERYING EXPLOT REGISTERS</h4>
                <p style="font-size: 12px; color: var(--text-secondary);">Validating email token: ${targetEmail}</p>
            </div>
        `;

        // Pulse dynamic nodes in grid during scan
        const pulseInterval = setInterval(() => {
            const randomIndices = Array.from({ length: 5 }, () => Math.floor(Math.random() * 100));
            randomIndices.forEach(idx => {
                const cell = document.getElementById(`matrix_cell_${idx}`);
                if (cell) {
                    cell.classList.add('matrix-active-node');
                    setTimeout(() => cell.classList.remove('matrix-active-node'), 600);
                }
            });
        }, 300);

        // Execute scan finish
        setTimeout(() => {
            clearInterval(pulseInterval);
            radarSweep.style.display = 'none';
            submitBtn.disabled = false;

            const matches = mockBreachDatabase[targetEmail];
            
            if (matches && matches.length > 0) {
                // Threat breaches found!
                radarStatus.textContent = `ALERT: ${matches.length} BREACHES DETECTED`;
                radarStatus.style.color = 'var(--danger-red)';
                
                // Update global state variables
                window.MobiArmour.state.activeBreaches += matches.length;
                window.MobiArmour.log(`Identity audit alert: ${matches.length} credential exposures detected for ${targetEmail}!`, 'danger');

                // Depress the global Security Score slightly
                const targetScore = Math.max(20, window.MobiArmour.state.score - (matches.length * 15));
                window.MobiArmour.setScore(targetScore);

                // Highlight bad nodes in grid
                const badIndices = [12, 34, 56, 78, 90, 45, 23, 67];
                badIndices.forEach(idx => {
                    const cell = document.getElementById(`matrix_cell_${idx}`);
                    if (cell) cell.classList.add('matrix-active-node');
                });

                // Display breach details list
                radarResultPanel.innerHTML = `
                    <div style="width: 100%; text-align: left; animation: fadeIn 0.4s ease; max-height: 380px; overflow-y: auto; padding-right: 6px;">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 16px; border-bottom: 1px solid rgba(255,59,48,0.2); padding-bottom: 8px;">
                            <i class="fa-solid fa-circle-exclamation" style="color: var(--danger-red); font-size: 20px;"></i>
                            <h4 style="font-weight: 700; font-size: 15px; color: var(--text-primary);">SECURITY SCAN DETECTED COMPROMISES</h4>
                        </div>
                        <div style="display: flex; flex-direction: column; gap: 14px;">
                            ${matches.map(match => `
                                <div style="background: rgba(255, 59, 48, 0.05); border: 1px solid rgba(255, 59, 48, 0.15); border-radius: 8px; padding: 14px;">
                                    <div style="display: flex; justify-content: space-between; align-items: center;">
                                        <span style="font-weight: 700; font-size: 14px; color: white;">${match.source}</span>
                                        <span style="font-size: 10px; padding: 2px 8px; border-radius: 20px; font-weight: 700; text-transform: uppercase;" class="gauge-status status-${match.severity}">${match.severity === 'danger' ? 'Critical' : 'Medium'}</span>
                                    </div>
                                    <p style="font-size: 12px; color: var(--text-secondary); margin-top: 6px;">${match.desc}</p>
                                    <div style="margin-top: 10px; font-family: var(--font-mono); font-size: 11px; color: var(--text-muted);">
                                        <strong>Exposed Fields:</strong> ${match.type} <br>
                                        <strong>Compromised Date:</strong> ${match.date}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            } else {
                // Identity secure!
                radarStatus.textContent = 'SYSTEM SECURE';
                radarStatus.style.color = 'var(--neon-green)';
                window.MobiArmour.log(`Breach scan completed: Identity ${targetEmail} is secure inside database index.`, 'success');

                // Increase global Security Score slightly
                const targetScore = Math.min(100, window.MobiArmour.state.score + 5);
                window.MobiArmour.setScore(targetScore);

                // Highlight safe nodes in grid
                const safeIndices = [10, 20, 30, 40, 50, 60, 70, 80, 90, 44, 55];
                safeIndices.forEach(idx => {
                    const cell = document.getElementById(`matrix_cell_${idx}`);
                    if (cell) cell.classList.add('matrix-secure-node');
                });

                radarResultPanel.innerHTML = `
                    <div style="display: flex; flex-direction: column; align-items: center; gap: 14px;">
                        <div style="width: 50px; height: 50px; background: rgba(57, 255, 20, 0.1); border: 1px solid rgba(57, 255, 20, 0.3); border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 10px rgba(57, 255, 20, 0.2);">
                            <i class="fa-solid fa-check" style="font-size: 24px; color: var(--neon-green);"></i>
                        </div>
                        <h4 style="font-weight: 700; font-size: 16px;">No Exposures Found</h4>
                        <p style="font-size: 13px; color: var(--text-secondary); max-width: 320px; line-height: 1.5;">
                            Great news! ${targetEmail} does not appear inside cataloged leak indices.
                        </p>
                    </div>
                `;
            }
        }, 2200);
    });
})();
