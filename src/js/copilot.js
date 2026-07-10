/**
 * MobiArmour SOC Web Replica - AI Security Copilot
 * Context-aware cybersecurity assistant featuring dynamic Gemini API connection or offline diagnostic models.
 */

(function () {
    // 1. Mount Check
    const mount = document.getElementById('copilotMount');
    if (!mount) return;

    // 2. Render Template Layout
    mount.innerHTML = `
        <div class="grid grid-cols-3" style="height: 520px;">
            <!-- Left panel: Context Audit details -->
            <div class="cyber-card" style="grid-column: span 1; display: flex; flex-direction: column; gap: 16px; height: 100%;">
                <h3 style="font-size: 18px; font-weight: 600;">System Context Map</h3>
                <p style="font-size: 12px; color: var(--text-secondary); line-height: 1.4;">
                    The copilot reads the live state of your security operations center in real time to suggest targeted security resolutions.
                </p>

                <!-- Active state parameters listing -->
                <div style="display: flex; flex-direction: column; gap: 10px; background: rgba(0,0,0,0.3); padding: 14px; border-radius: 10px; border: 1px solid var(--border-color); font-family: var(--font-mono); font-size: 11px; flex-grow: 1; overflow-y: auto;">
                    <span style="color: var(--neon-cyan); border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 6px; font-weight: 700; text-transform: uppercase;">Audit Vectors Map</span>
                    
                    <div style="display: flex; justify-content: space-between;">
                        <span>Protection Score:</span>
                        <span id="copilotScore" style="font-weight: 700;">--%</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>Active Breach count:</span>
                        <span id="copilotBreaches" style="font-weight: 700;">0</span>
                    </div>
                    
                    <span style="color: var(--neon-cyan); border-bottom: 1px solid rgba(255,255,255,0.05); padding-top: 10px; padding-bottom: 6px; font-weight: 700; text-transform: uppercase;">Compliance Status</span>
                    
                    <div style="display: flex; justify-content: space-between;">
                        <span>2FA Vault:</span>
                        <span id="copilot2fa" style="font-weight: 700;">--</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>Screen Lock:</span>
                        <span id="copilotScreen" style="font-weight: 700;">--</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>OS Kernel:</span>
                        <span id="copilotOs" style="font-weight: 700;">--</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>USB Debugging:</span>
                        <span id="copilotUsb" style="font-weight: 700;">--</span>
                    </div>
                </div>

                <!-- Sample Prompts -->
                <div style="padding: 10px; background: rgba(0, 240, 255, 0.03); border: 1px solid rgba(0, 240, 255, 0.1); border-radius: 8px;">
                    <span style="font-size: 11px; font-weight: 700; color: var(--neon-cyan); text-transform: uppercase; display: block; margin-bottom: 4px;">💡 Quick Prompts:</span>
                    <ul id="copilotPromptTips" style="list-style: none; display: flex; flex-direction: column; gap: 4px; font-size: 11px; color: var(--text-secondary);">
                        <li style="cursor: pointer; text-decoration: underline;" data-prompt="What are my active device vulnerabilities?">• Show my active vulnerabilities</li>
                        <li style="cursor: pointer; text-decoration: underline;" data-prompt="Tell me how to fix my exposed email leaks.">• How to fix exposed leaks</li>
                        <li style="cursor: pointer; text-decoration: underline;" data-prompt="Is my current Wi-Fi network secure?">• Wi-Fi security review</li>
                    </ul>
                </div>
            </div>

            <!-- Right panel: Terminal Chat Console window -->
            <div class="cyber-card" style="grid-column: span 2; display: flex; flex-direction: column; height: 100%; padding: 0; background: rgba(6, 8, 16, 0.8);">
                <!-- Chat Window Header -->
                <div style="padding: 16px 24px; border-bottom: 1px solid var(--border-color); display: flex; align-items: center; justify-content: space-between;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div class="pulse-dot" style="background-color: var(--neon-cyan); box-shadow: 0 0 8px var(--neon-cyan);"></div>
                        <span style="font-family: var(--font-sans); font-size: 15px; font-weight: 700;">MobiArmour Terminal Copilot</span>
                    </div>
                    <span id="copilotModeIndicator" style="font-size: 10px; font-family: var(--font-mono); color: var(--text-muted);">OFFLINE DIAGNOSTIC MODE</span>
                </div>

                <!-- Message stream window container -->
                <div id="copilotChatBox" style="flex-grow: 1; padding: 24px; overflow-y: auto; display: flex; flex-direction: column; gap: 16px; font-size: 14px;">
                    <div style="display: flex; gap: 12px; align-items: flex-start; max-width: 85%;">
                        <div class="feed-icon" style="background: rgba(0,240,255,0.08); border: 1px solid rgba(0,240,255,0.2); color: var(--neon-cyan); width: 36px; height: 36px; border-radius: 8px; flex-shrink: 0; font-size: 14px;">
                            <i class="fa-solid fa-robot"></i>
                        </div>
                        <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: 0 12px 12px 12px; padding: 12px 16px; line-height: 1.5; color: #e2e8f0;">
                            Hello! I am your <strong>MobiArmour AI Copilot</strong>. I have mapped your device states. 
                            <br><br>
                            How can I help you strengthen your security policies today?
                        </div>
                    </div>
                </div>

                <!-- Chat Input controls footer -->
                <div style="padding: 16px 20px; border-top: 1px solid var(--border-color); background: rgba(0,0,0,0.3);">
                    <form id="copilotInputForm" style="display: flex; gap: 10px; width: 100%;">
                        <input type="text" id="copilotTextInput" placeholder="Ask a security question... (e.g. How do I fix my screen lock vulnerability?)" required autocomplete="off"
                            style="flex-grow: 1; background: rgba(0,0,0,0.4); border: 1px solid var(--border-color); border-radius: 8px; padding: 12px 16px; font-size: 13px; color: white; outline: none; transition: border-color 0.2s;">
                        <button type="submit" class="btn btn-primary" style="padding: 12px 18px; border-radius: 8px;">
                            <i class="fa-solid fa-paper-plane"></i>
                        </button>
                    </form>
                </div>
            </div>
        </div>
    `;

    // 3. Compile Active SOC Dashboard State Payload context
    function compileContextPayload() {
        const state = window.MobiArmour.state;
        
        // Update Side-bar parameters in AI panel
        const scoreLabel = document.getElementById('copilotScore');
        const breachLabel = document.getElementById('copilotBreaches');
        const count2fa = document.getElementById('copilot2fa');
        const countScreen = document.getElementById('copilotScreen');
        const countOs = document.getElementById('copilotOs');
        const countUsb = document.getElementById('copilotUsb');

        if (scoreLabel) scoreLabel.textContent = `${state.score}%`;
        if (breachLabel) breachLabel.textContent = state.activeBreaches;
        
        const is2fa = state.auditItems.twoFactor;
        const isScreen = state.auditItems.screenLock;
        const isOs = state.auditItems.osUpdate;
        const isUsb = state.auditItems.usbDebug;

        if (count2fa) { count2fa.textContent = is2fa ? 'SECURED' : 'VULNERABLE'; count2fa.style.color = is2fa ? 'var(--neon-green)' : 'var(--danger-red)'; }
        if (countScreen) { countScreen.textContent = isScreen ? 'SECURED' : 'VULNERABLE'; countScreen.style.color = isScreen ? 'var(--neon-green)' : 'var(--danger-red)'; }
        if (countOs) { countOs.textContent = isOs ? 'SECURED' : 'VULNERABLE'; countOs.style.color = isOs ? 'var(--neon-green)' : 'var(--danger-red)'; }
        if (countUsb) { countUsb.textContent = !isUsb ? 'SECURED' : 'VULNERABLE'; countUsb.style.color = !isUsb ? 'var(--neon-green)' : 'var(--danger-red)'; }

        // Compile clean structured Text prompt for API execution context
        return {
            score: state.score,
            activeBreaches: state.activeBreaches,
            unresolvedVulnerabilities: [
                !is2fa ? 'Two-Factor Authentication is currently DISABLED.' : '',
                !isScreen ? 'Screen Lock passcode is currently DISABLED.' : '',
                !isOs ? 'Operating system version updates are currently DISABLED.' : '',
                isUsb ? 'USB debugging mode is currently ENABLED.' : ''
            ].filter(Boolean)
        };
    }

    // 4. Chat Message Display Helper
    const chatBox = document.getElementById('copilotChatBox');

    function appendMessage(sender, text, isHtml = false) {
        const msg = document.createElement('div');
        msg.style.display = 'flex';
        msg.style.gap = '12px';
        msg.style.alignItems = 'flex-start';
        msg.style.maxWidth = '85%';
        msg.style.animation = 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards';

        if (sender === 'user') {
            msg.style.alignSelf = 'flex-end';
            msg.style.flexDirection = 'row-reverse';
            msg.innerHTML = `
                <div class="feed-icon" style="background: rgba(26,140,255,0.08); border: 1px solid rgba(26,140,255,0.2); color: var(--neon-blue); width: 36px; height: 36px; border-radius: 8px; flex-shrink: 0; font-size: 14px;">
                    <i class="fa-solid fa-user"></i>
                </div>
                <div style="background: rgba(26,140,255,0.1); border: 1px solid rgba(26,140,255,0.2); border-radius: 12px 0 12px 12px; padding: 12px 16px; line-height: 1.5; color: white;">
                    ${text}
                </div>
            `;
        } else {
            msg.innerHTML = `
                <div class="feed-icon" style="background: rgba(0,240,255,0.08); border: 1px solid rgba(0,240,255,0.2); color: var(--neon-cyan); width: 36px; height: 36px; border-radius: 8px; flex-shrink: 0; font-size: 14px;">
                    <i class="fa-solid fa-robot"></i>
                </div>
                <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: 0 12px 12px 12px; padding: 12px 16px; line-height: 1.5; color: #e2e8f0; font-family: ${isHtml ? 'var(--font-sans)' : 'var(--font-mono)'}; font-size: ${isHtml ? '14px' : '12px'};">
                    ${text}
                </div>
            `;
        }

        chatBox.appendChild(msg);
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    // 5. Offline Knowledge-Base Fallback AI responses
    function getOfflineAiResponse(queryText, context) {
        const query = queryText.toLowerCase();

        let response = '';

        if (query.includes('vulnerability') || query.includes('fix') || query.includes('audit')) {
            if (context.unresolvedVulnerabilities.length === 0) {
                response = `[MobiArmour SOC Core: COMPLIANT]
All policy targets checked off as secured!
Current rating: ${context.score}%

Your system has screen locking, 2FA profiles, biometrics, and updates active. Continue to check Wi-Fi configurations regularly.`;
            } else {
                response = `[MobiArmour SOC Core: EXPOSURES FOUND]
Target Vulnerabilities list:
${context.unresolvedVulnerabilities.map(v => `• ${v}`).join('\n')}

Action Checklist:
1. Swap Vulnerability checklist switches in the "Device Audit" tab.
2. Restrict USB developer handles when connected to untrusted power networks.
3. Active mitigation immediately adds protection weight back to global gauges.`;
            }
        } else if (query.includes('breach') || query.includes('leak') || query.includes('exposed')) {
            if (context.activeBreaches === 0) {
                response = `[MobiArmour Database: CLEAN]
Credential records check yields zero exposed vectors inside mock breach datasets.

General mitigation:
• Setup OTP Vault 2FA keys.
• Scan accounts periodically on the "Breach Shield" tab.`;
            } else {
                response = `[MobiArmour Database: CRITICAL WARNING]
SOC sweeps mapped exactly ${context.activeBreaches} exposure vectors!

Exploit mitigations:
1. Re-verify credentials of compromised accounts and rotate passwords immediately.
2. Standardize on strong alphanumeric characters containing hashes and symbols.
3. Enable MFA authenticator vaults (OTP) on every account to seal entries.`;
            }
        } else if (query.includes('wifi') || query.includes('network') || query.includes('connection')) {
            response = `[MobiArmour Network: GATEWAY CHECK]
Public gateway: Fetching active ISP and public IP endpoints inside the "Wi-Fi Analyzer" tab.

Cyber recommendations:
• Enforce strong WPA3/WPA2 encryption standard routes on local routers.
• Block connections to public/open Wi-Fi zones without VPN tunnels.
• Run periodic DNS poisoning sweeps inside the gateway threats window.`;
        } else {
            response = `[MobiArmour SOC Expert Engine]
Command registered. I can query state data metrics.

Specific command targets:
• "Show my active vulnerabilities"
• "Review my Wi-Fi gateway safety details"
• "Mitigation plan for exposed database breaches"`;
        }

        return response.replace(/\n/g, '<br>');
    }

    // 6. Real Gemini API dynamic Generative AI handler
    async function queryGeminiApi(userPrompt, context) {
        const apiKey = window.MobiArmour.state.apiKey;
        if (!apiKey) return null;

        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        const systemPrompt = `You are a professional client-side cybersecurity terminal advisor styled after the MobiArmour iOS Security App.
You analyze system vulnerabilities, networks, and leaks, providing helpful, actionable security guidance in natural language.
Keep response concise and clean.

Current User Dashboard Context:
- Security score: ${context.score}%
- Exposed database breaches found: ${context.activeBreaches}
- Unresolved device vulnerabilities list:
${context.unresolvedVulnerabilities.map(v => `  - ${v}`).join('\n')}

Format responses cleanly. The user asks: "${userPrompt}"`;

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: systemPrompt }]
                    }]
                })
            });

            if (!response.ok) throw new Error('API request failed');

            const data = await response.json();
            // Extract response text from Gemini standard schema
            return data.candidates[0].content.parts[0].text;
        } catch (e) {
            console.error(e);
            return 'Gemini API Connection failed. Falling back gracefully to Local Diagnostic Engine...';
        }
    }

    // 7. Form Input Submission Handle
    const form = document.getElementById('copilotInputForm');
    const textInput = document.getElementById('copilotTextInput');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const question = textInput.value.trim();
        if (!question) return;

        // Display user message bubble
        appendMessage('user', question);
        textInput.value = '';

        const context = compileContextPayload();

        // Check if API Key exists to toggle dynamic mode
        const apiKey = window.MobiArmour.state.apiKey;
        const modeIndicator = document.getElementById('copilotModeIndicator');

        if (apiKey) {
            if (modeIndicator) {
                modeIndicator.textContent = 'GEMINI FLASH ACTIVE';
                modeIndicator.style.color = 'var(--neon-cyan)';
            }

            // Display spinner bubble
            const loadingBubble = document.createElement('div');
            loadingBubble.style.alignSelf = 'flex-start';
            loadingBubble.innerHTML = `
                <div style="display: flex; gap: 12px; align-items: center; color: var(--text-muted); font-size: 12px; font-family: var(--font-mono); margin-left: 48px;">
                    <i class="fa-solid fa-spinner fa-spin" style="color: var(--neon-cyan);"></i>
                    <span>Gemini is generating response...</span>
                </div>
            `;
            chatBox.appendChild(loadingBubble);
            chatBox.scrollTop = chatBox.scrollHeight;

            const aiResponse = await queryGeminiApi(question, context);
            chatBox.removeChild(loadingBubble);

            if (aiResponse) {
                // Convert simple double newlines to breaks or markdown
                const parsedResponse = aiResponse.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                appendMessage('copilot', parsedResponse, true);
                return;
            }
        }

        // Fallback Offline Mode
        if (modeIndicator) {
            modeIndicator.textContent = 'OFFLINE DIAGNOSTIC MODE';
            modeIndicator.style.color = 'var(--text-muted)';
        }

        setTimeout(() => {
            const reply = getOfflineAiResponse(question, context);
            appendMessage('copilot', reply, false);
        }, 600);
    });

    // 8. Bind Prompt tips click events
    const promptTips = document.getElementById('copilotPromptTips');
    if (promptTips) {
        promptTips.querySelectorAll('li').forEach(li => {
            li.addEventListener('click', () => {
                const text = li.getAttribute('data-prompt');
                textInput.value = text;
                form.dispatchEvent(new Event('submit'));
            });
        });
    }

    // 9. View Switch lifecycle trigger check (Refreshes side indicators)
    if (window.MobiArmour) {
        // Redraw stats map whenever the view gains focus
        const oldSwitch = window.MobiArmour.onPageSwitch;
        window.MobiArmour.onPageSwitch = function(pageId) {
            if (oldSwitch) oldSwitch(pageId);
            if (pageId === 'copilot') {
                compileContextPayload();
            }
        };
    }

    // Initialize Map indicators at boot
    compileContextPayload();
})();
