/**
 * MobiArmour SOC Web Replica - Device Vulnerability Auditor
 * Provides compliance checklist interfaces bound dynamically to the global Security Score.
 */

(function () {
    // 1. Mount Check
    const mount = document.getElementById('deviceauditMount');
    if (!mount) return;

    // 2. Local auditor structures mapping to global app state references
    const auditConfig = {
        screenLock: { label: 'Device Screen Passcode', weight: 10, detail: 'Requires a numeric or alphanumeric unlock passcode to secure local device folders.', icon: 'fa-lock' },
        twoFactor: { label: 'Two-Factor Authentication (2FA)', weight: 15, detail: 'Enforces dual-token authorization protocols across corporate portals.', icon: 'fa-shield-halved' },
        biometrics: { label: 'Biometric Gateway (TouchID/FaceID)', weight: 10, detail: 'Requests hardware biometric checks before signing raw API handshakes.', icon: 'fa-fingerprint' },
        osUpdate: { label: 'Operating System Version Updates', weight: 10, detail: 'Verifies active kernel patches contain up-to-date threat resolutions.', icon: 'fa-arrows-rotate' },
        usbDebug: { label: 'USB Debugging Interface (Developer Mode)', weight: 10, detail: 'Disabling USB debugging blocks execution of unauthorized shell binaries over hardware cables.', icon: 'fa-bug', invert: true }
    };

    // 3. Render HTML Layout
    mount.innerHTML = `
        <div class="grid grid-cols-3">
            <!-- Left panel: Vulnerability compliance chart -->
            <div class="cyber-card" style="grid-column: span 1; display: flex; flex-direction: column; gap: 20px;">
                <h3 style="font-size: 18px; font-weight: 600;">Compliance Diagnostic</h3>
                <p style="font-size: 13px; color: var(--text-secondary);">
                    Audit individual configuration indices to close hardware and browser-based entry points.
                </p>

                <div style="background: rgba(0, 0, 0, 0.3); border: 1px solid var(--border-color); border-radius: 12px; padding: 20px; text-align: center;">
                    <div style="font-size: 11px; text-transform: uppercase; color: var(--text-secondary); font-weight: 600; letter-spacing: 1px; margin-bottom: 6px;">Compliance Rating</div>
                    <div id="compliancePercent" style="font-size: 42px; font-weight: 800; color: var(--neon-cyan); font-family: var(--font-mono);">--%</div>
                    <div style="font-size: 11px; color: var(--text-muted); margin-top: 6px;">Resolved Parameters vs Total Weight</div>
                </div>

                <div style="padding: 14px; background: rgba(57, 255, 20, 0.02); border: 1px solid rgba(57, 255, 20, 0.1); border-radius: 10px;">
                    <h4 style="font-size: 13px; color: var(--neon-green); margin-bottom: 6px; font-weight: 600;">🔒 Policy Impact</h4>
                    <p style="font-size: 12px; color: var(--text-secondary); line-height: 1.4;">
                        Enabling screen locks, updates, and biometrics strengthens local system cryptographic operations, protecting cached tokens.
                    </p>
                </div>
            </div>

            <!-- Right panel: Interactive Swappable Audit Items -->
            <div class="cyber-card" style="grid-column: span 2; display: flex; flex-direction: column; min-height: 400px;">
                <div style="border-bottom: 1px solid var(--border-color); padding-bottom: 14px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
                    <h3 style="font-size: 18px; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                        <i class="fa-solid fa-list-check" style="color: var(--neon-cyan);"></i>
                        <span>Active System Audit Check</span>
                    </h3>
                    <span style="font-size: 11px; font-family: var(--font-mono); color: var(--text-muted);" id="complianceTotalCounter">-- / -- SECURED</span>
                </div>

                <div id="auditItemsContainer" style="display: flex; flex-direction: column; gap: 16px;">
                    <!-- Injected dynamically -->
                </div>
            </div>
        </div>
    `;

    // 4. Injected Styling for switches (premium toggles)
    const switchStyles = document.createElement('style');
    switchStyles.textContent = `
        .switch-container {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 16px 20px;
            background: rgba(255, 255, 255, 0.02);
            border: 1px solid rgba(255, 255, 255, 0.04);
            border-radius: 12px;
            transition: all 0.2s ease;
        }
        .switch-container:hover {
            border-color: rgba(0, 240, 255, 0.15);
            background: rgba(0, 240, 255, 0.01);
        }
        .cyber-switch {
            position: relative;
            display: inline-block;
            width: 46px;
            height: 24px;
        }
        .cyber-switch input {
            opacity: 0;
            width: 0;
            height: 0;
        }
        .slider-round {
            position: absolute;
            cursor: pointer;
            inset: 0;
            background-color: rgba(255, 255, 255, 0.08);
            border: 1px solid var(--border-color);
            transition: .3s cubic-bezier(0.16, 1, 0.3, 1);
            border-radius: 24px;
        }
        .slider-round:before {
            position: absolute;
            content: "";
            height: 16px;
            width: 16px;
            left: 3px;
            bottom: 3px;
            background-color: var(--text-secondary);
            transition: .3s cubic-bezier(0.16, 1, 0.3, 1);
            border-radius: 50%;
        }
        input:checked + .slider-round {
            background-color: rgba(57, 255, 20, 0.15);
            border-color: rgba(57, 255, 20, 0.3);
        }
        input:checked + .slider-round:before {
            transform: translateX(22px);
            background-color: var(--neon-green);
            box-shadow: 0 0 8px rgba(57, 255, 20, 0.6);
        }
    `;
    document.head.appendChild(switchStyles);

    // 5. Render Checklist controls
    function renderAuditChecklist() {
        const container = document.getElementById('auditItemsContainer');
        const stateItems = window.MobiArmour.state.auditItems;

        if (!container) return;

        let securedCount = 0;
        let totalItems = Object.keys(auditConfig).length;

        container.innerHTML = Object.entries(auditConfig).map(([key, cfg]) => {
            const isActive = stateItems[key];
            
            // Determine security state:
            // For standard items: active = secured
            // For inverted items (like usbDebug): inactive = secured
            const isSecured = cfg.invert ? !isActive : isActive;
            if (isSecured) securedCount++;

            return `
                <div class="switch-container">
                    <div style="display: flex; gap: 16px; align-items: flex-start; max-width: 80%;">
                        <div class="feed-icon" style="background: rgba(255, 255, 255, 0.02); border: 1px solid var(--border-color); color: ${isSecured ? 'var(--neon-green)' : 'var(--danger-red)'}; width: 40px; height: 40px; border-radius: 8px; font-size: 16px;">
                            <i class="fa-solid ${cfg.icon}"></i>
                        </div>
                        <div>
                            <span style="font-weight: 700; font-size: 14px; color: white; display: flex; align-items: center; gap: 8px;">
                                ${cfg.label}
                                <span style="font-size: 9px; font-weight: 700; padding: 1px 6px; border-radius: 8px; text-transform: uppercase;" class="gauge-status status-${isSecured ? 'success' : 'danger'}">
                                    ${isSecured ? 'COMPLIANT' : 'VULNERABLE'}
                                </span>
                            </span>
                            <p style="font-size: 12px; color: var(--text-secondary); margin-top: 4px; line-height: 1.4;">${cfg.detail}</p>
                        </div>
                    </div>

                    <label class="cyber-switch">
                        <input type="checkbox" id="auditSwitch_${key}" ${isActive ? 'checked' : ''}>
                        <span class="slider-round"></span>
                    </label>
                </div>
            `;
        }).join('');

        // Update Gauges & Stats
        const compliancePercent = Math.round((securedCount / totalItems) * 100);
        document.getElementById('compliancePercent').textContent = `${compliancePercent}%`;
        document.getElementById('complianceTotalCounter').textContent = `${securedCount} / ${totalItems} SECURED`;

        // Bind Change Toggles Event handlers
        Object.keys(auditConfig).forEach(key => {
            const toggle = document.getElementById(`auditSwitch_${key}`);
            if (toggle) {
                toggle.addEventListener('change', (e) => {
                    const checked = e.target.checked;
                    stateItems[key] = checked;

                    // Recalculate baseline security score
                    recalculateBaseScore();

                    // Log action to panel
                    const label = auditConfig[key].label;
                    const isSecured = auditConfig[key].invert ? !checked : checked;
                    if (isSecured) {
                        window.MobiArmour.log(`System compliance: Fixed vulnerability loop! Secured parameter: "${label}"`, 'success');
                    } else {
                        window.MobiArmour.log(`System compliance alert: Parameter "${label}" flagged as vulnerable!`, 'danger');
                    }

                    renderAuditChecklist();
                });
            }
        });
    }

    // 6. Recalculate Base Score
    function recalculateBaseScore() {
        const stateItems = window.MobiArmour.state.auditItems;
        let scoreOffset = 30; // Baseline offset minimum

        Object.entries(auditConfig).forEach(([key, cfg]) => {
            const isSecured = cfg.invert ? !stateItems[key] : stateItems[key];
            if (isSecured) {
                scoreOffset += cfg.weight;
            }
        });

        // Sync and update global metrics
        window.MobiArmour.setScore(scoreOffset);
    }

    // Initializer
    renderAuditChecklist();
    recalculateBaseScore(); // Update start parameters
})();
