/**
 * MobiArmour SOC Web Replica - OTP Secure Authenticator
 * Implements client-side dynamic 2FA vault database, custom accounts, and 30-sec ticking loops.
 */

(function () {
    // 1. Mount Check
    const mount = document.getElementById('otpguardMount');
    if (!mount) return;

    // 2. Local Authenticator Accounts Catalog
    let accounts = JSON.parse(localStorage.getItem('mobiarmour_otp_accounts')) || [
        { id: 1, issuer: 'Google Secure Control', name: 'admin@mobiarmour.com', secret: 'GSECURE123456789' },
        { id: 2, issuer: 'GitHub Dev', name: 'akash@github.com', secret: 'GITHUBKEYS2FA9988' }
    ];

    // 3. Render base layout template
    mount.innerHTML = `
        <div class="grid grid-cols-3">
            <!-- Left panel: Account Registrar Form -->
            <div class="cyber-card" style="grid-column: span 1; display: flex; flex-direction: column; gap: 20px;">
                <h3 style="font-size: 18px; font-weight: 600;">Registrar Token</h3>
                <p style="font-size: 13px; color: var(--text-secondary);">
                    Generate dynamic 2FA verification passcodes by binding accounts with manual setups.
                </p>

                <form id="otpAddForm" style="display: flex; flex-direction: column; gap: 14px;">
                    <div style="display: flex; flex-direction: column; gap: 6px;">
                        <label style="font-size: 11px; font-weight: 600; color: var(--text-secondary); text-transform: uppercase;">Issuer / App Name</label>
                        <input type="text" id="otpIssuer" placeholder="e.g. Slack, AWS, GitHub" required
                            style="width: 100%; background: rgba(0, 0, 0, 0.4); border: 1px solid var(--border-color); padding: 10px 12px; border-radius: 8px; font-size: 13px; color: white; outline: none;">
                    </div>
                    
                    <div style="display: flex; flex-direction: column; gap: 6px;">
                        <label style="font-size: 11px; font-weight: 600; color: var(--text-secondary); text-transform: uppercase;">Account Email / Username</label>
                        <input type="text" id="otpName" placeholder="e.g. user@domain.com" required
                            style="width: 100%; background: rgba(0, 0, 0, 0.4); border: 1px solid var(--border-color); padding: 10px 12px; border-radius: 8px; font-size: 13px; color: white; outline: none;">
                    </div>

                    <div style="display: flex; flex-direction: column; gap: 6px;">
                        <label style="font-size: 11px; font-weight: 600; color: var(--text-secondary); text-transform: uppercase;">Secret Key (Base32/String)</label>
                        <input type="text" id="otpSecret" placeholder="e.g. JBSWY3DPEHPK3PXP" required
                            style="width: 100%; background: rgba(0, 0, 0, 0.4); border: 1px solid var(--border-color); padding: 10px 12px; border-radius: 8px; font-family: var(--font-mono); font-size: 13px; color: white; outline: none;">
                    </div>

                    <button type="submit" class="btn btn-primary" style="justify-content: center; padding: 12px; margin-top: 6px;">
                        <i class="fa-solid fa-plus"></i>
                        <span>Register 2FA Token</span>
                    </button>
                </form>
            </div>

            <!-- Right panel: Interactive dynamic vault list -->
            <div class="cyber-card" style="grid-column: span 2; display: flex; flex-direction: column; min-height: 400px;">
                <div style="border-bottom: 1px solid var(--border-color); padding-bottom: 14px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
                    <h3 style="font-size: 18px; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                        <i class="fa-solid fa-key" style="color: var(--neon-cyan);"></i>
                        <span>Shield Authenticator Vault</span>
                    </h3>
                    
                    <!-- Circular ticking countdown ring -->
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <svg width="28" height="28" viewBox="0 0 36 36" style="transform: rotate(-90deg);">
                            <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="3"></circle>
                            <circle id="otpTimerCircle" cx="18" cy="18" r="15" fill="none" stroke="var(--neon-green)" stroke-width="3" stroke-dasharray="94.2" stroke-dashoffset="0" style="transition: stroke-dashoffset 1s linear, stroke 0.3s ease;"></circle>
                        </svg>
                        <span id="otpTimerSeconds" style="font-size: 13px; font-family: var(--font-mono); font-weight: 700; color: var(--neon-green); min-width: 18px;">30s</span>
                    </div>
                </div>

                <div id="otpVaultList" style="display: flex; flex-direction: column; gap: 16px; flex-grow: 1; max-height: 380px; overflow-y: auto; padding-right: 6px;">
                    <!-- Dynamically populated card modules -->
                </div>
            </div>
        </div>
    `;

    // 4. Time Synced pseudo-random TOTP algorithm generator
    // Generates a seed-consistent identical 6-digit code based strictly on Epoch intervals (30s)
    function generateTOTP(secret, epoch) {
        // String hashing function seed
        let hash = 0;
        const seedStr = secret.toUpperCase() + epoch.toString();
        for (let i = 0; i < seedStr.length; i++) {
            const char = seedStr.charCodeAt(i);
            hash = (hash << 5) - hash + char;
            hash = hash & hash; // Convert to 32bit integer
        }

        // Clamp hash to positive 6-digit integer
        const codeNum = Math.abs(hash) % 1000000;
        // Format to six digits string with zero padding
        return codeNum.toString().padStart(6, '0');
    }

    // 5. Render Accounts Vault List
    function renderOtpVault() {
        const vault = document.getElementById('otpVaultList');
        if (!vault) return;

        if (accounts.length === 0) {
            vault.innerHTML = `
                <div style="flex-grow: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 260px; color: var(--text-muted);">
                    <i class="fa-solid fa-lock" style="font-size: 38px; margin-bottom: 12px;"></i>
                    <p style="font-size: 13px;">No registered active credentials found in client vault.</p>
                </div>
            `;
            return;
        }

        const epoch = Math.floor(Math.floor(Date.now() / 1000) / 30);

        vault.innerHTML = accounts.map(acc => {
            const rawCode = generateTOTP(acc.secret, epoch);
            const displayCode = `${rawCode.substring(0, 3)} ${rawCode.substring(3)}`;

            return `
                <div class="feed-item" style="padding: 16px 20px; justify-content: space-between; border-color: rgba(255, 255, 255, 0.04); position: relative; overflow: hidden; animation: slideIn 0.3s ease;">
                    <div style="display: flex; align-items: center; gap: 18px; flex-grow: 1;">
                        <div class="feed-icon" style="background: rgba(0, 240, 255, 0.08); border: 1px solid rgba(0, 240, 255, 0.15); color: var(--neon-cyan); width: 44px; height: 44px; border-radius: 10px; font-size: 18px;">
                            <i class="fa-solid fa-shield-halved"></i>
                        </div>
                        <div>
                            <span style="font-weight: 700; font-size: 15px; color: white; display: block;">${acc.issuer}</span>
                            <span style="font-size: 12px; color: var(--text-secondary); font-family: var(--font-mono);">${acc.name}</span>
                        </div>
                    </div>
                    
                    <div style="display: flex; align-items: center; gap: 20px;">
                        <!-- OTP Display code -->
                        <div style="font-size: 28px; font-weight: 800; color: var(--neon-cyan); font-family: var(--font-mono); letter-spacing: 2px;" id="otpCodeDisplay_${acc.id}">
                            ${displayCode}
                        </div>
                        
                        <button class="btn btn-secondary" onclick="MobiArmourOTP_delete(${acc.id})" style="padding: 10px 12px; color: var(--text-muted); border-color: transparent;" title="Delete authentication credential.">
                            <i class="fa-solid fa-trash-can" style="font-size: 14px;"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 6. Global action handles for elements deleted
    window.MobiArmourOTP_delete = function(id) {
        accounts = accounts.filter(acc => acc.id !== id);
        localStorage.setItem('mobiarmour_otp_accounts', JSON.stringify(accounts));
        window.MobiArmour.log('Removed 2FA verification token from authenticator database.', 'warning');
        renderOtpVault();
    };

    // 7. Add Account Form Event Handle
    const form = document.getElementById('otpAddForm');
    const issuerInput = document.getElementById('otpIssuer');
    const nameInput = document.getElementById('otpName');
    const secretInput = document.getElementById('otpSecret');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const newAcc = {
            id: Date.now(),
            issuer: issuerInput.value.trim(),
            name: nameInput.value.trim(),
            secret: secretInput.value.trim()
        };

        accounts.push(newAcc);
        localStorage.setItem('mobiarmour_otp_accounts', JSON.stringify(accounts));
        window.MobiArmour.log(`Registered credentials vault: Successfully added 2FA verification index for ${newAcc.issuer}.`, 'success');
        
        // Reset fields
        issuerInput.value = '';
        nameInput.value = '';
        secretInput.value = '';

        renderOtpVault();
    });

    // 8. Ticking Time Synchronization loop (Precise Clock alignment)
    function tickTimerLoop() {
        const timeCircle = document.getElementById('otpTimerCircle');
        const timeLabel = document.getElementById('otpTimerSeconds');

        if (!timeCircle || !timeLabel) return;

        const time = Math.floor(Date.now() / 1000);
        const secRemaining = 30 - (time % 30);

        // Circumference for r=15 is 2 * Math.PI * 15 = 94.24
        const circumference = 94.24;
        const offset = (secRemaining / 30) * circumference;
        timeCircle.style.strokeDashoffset = circumference - offset;
        
        timeLabel.textContent = `${secRemaining}s`;

        // Switch color indicator based on danger profiles
        if (secRemaining > 15) {
            timeCircle.setAttribute('stroke', 'var(--neon-green)');
            timeLabel.style.color = 'var(--neon-green)';
        } else if (secRemaining > 5) {
            timeCircle.setAttribute('stroke', 'var(--warning-orange)');
            timeLabel.style.color = 'var(--warning-orange)';
        } else {
            timeCircle.setAttribute('stroke', 'var(--danger-red)');
            timeLabel.style.color = 'var(--danger-red)';
            // Add a minor pulsing visual glow when expiring
            timeLabel.style.animation = 'pulse 0.5s infinite alternate';
        }

        // Whenever time resets (secondsRemaining === 30), regenerate and refresh code displays
        if (secRemaining === 30) {
            renderOtpVault();
        }
    }

    // Initialize Loops
    renderOtpVault();
    setInterval(tickTimerLoop, 1000);
    tickTimerLoop();
})();
