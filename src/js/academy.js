/**
 * MobiArmour SOC Web Replica - Cyber Academy
 * Interactive cybersecurity micro-lessons and dynamic multi-choice certificate quiz.
 */

(function () {
    // 1. Mount Check
    const mount = document.getElementById('academyMount');
    if (!mount) return;

    // 2. Mock Quiz Database
    const quizDatabase = [
        {
            question: "Which of the following domains represents a highly suspicious phishing mask?",
            options: [
                "secure.mobiarmour.com",
                "paypal.com-login-verify-account.xyz",
                "github.com/settings/security",
                "accounts.google.com"
            ],
            correct: 1,
            tip: "TLD suffixes like '.xyz' and long multi-subdomain chains are standard phishing indicators."
        },
        {
            question: "What primary threat factor does a WPA3 connection protect against compared to WPA2?",
            options: [
                "Denial of Service (DoS) server crashes",
                "Offline dictionary password brute-forcing attempts",
                "Data breach exposures on third-party databases",
                "Phishing links sent via email channels"
            ],
            correct: 1,
            tip: "WPA3 utilizes Simultaneous Authentication of Equals (SAE) to block offline dictionary crack sweeps."
        },
        {
            question: "Why should USB Debugging mode be disabled when not actively developing applications?",
            options: [
                "It increases the internet connection ping latency.",
                "It prevents physical access tools from running shell commands over standard charging cables.",
                "It consumes excessive device battery reserves.",
                "It disables multi-factor authenticator OTP rotations."
            ],
            correct: 1,
            tip: "USB debugging exposes the system Android Debug Bridge (ADB) shell, allowing malicious hardware implants."
        }
    ];

    let userAnswers = Array(quizDatabase.length).fill(null);
    let quizCertified = localStorage.getItem('mobiarmour_academy_certified') === 'true';

    // 3. Render HTML Layout
    function renderAcademy() {
        mount.innerHTML = `
            <div class="grid grid-cols-3">
                <!-- Left panel: Micro lessons list -->
                <div style="grid-column: span 1; display: flex; flex-direction: column; gap: 20px;">
                    <div class="cyber-card">
                        <h3 style="font-size: 18px; font-weight: 600; margin-bottom: 8px;">Academy Syllabus</h3>
                        <p style="font-size: 12px; color: var(--text-secondary); line-height: 1.4; margin-bottom: 16px;">
                            Study key protective disciplines and test your systems comprehension to unlock certified security credentials.
                        </p>
                        
                        <!-- Lesson Cards -->
                        <div style="display: flex; flex-direction: column; gap: 12px;">
                            
                            <div style="padding: 12px; background: rgba(0, 240, 255, 0.02); border: 1px solid rgba(0, 240, 255, 0.1); border-radius: 8px;">
                                <span style="font-size: 11px; font-weight: 700; color: var(--neon-cyan); text-transform: uppercase;">Lesson 1: Phishing Parameters</span>
                                <h4 style="font-size: 13px; font-weight: 600; color: white; margin-top: 4px;">Identifying Phishing Domain Masks</h4>
                                <p style="font-size: 11px; color: var(--text-secondary); margin-top: 6px; line-height: 1.4;">
                                    Phishing links masquerade as official portals by prepending trusted keywords (e.g. <i>paypal.com-login</i>) followed by unverified root extensions (.xyz, .cc).
                                </p>
                            </div>

                            <div style="padding: 12px; background: rgba(57, 255, 20, 0.02); border: 1px solid rgba(57, 255, 20, 0.1); border-radius: 8px;">
                                <span style="font-size: 11px; font-weight: 700; color: var(--neon-green); text-transform: uppercase;">Lesson 2: Gateway Protection</span>
                                <h4 style="font-size: 13px; font-weight: 600; color: white; margin-top: 4px;">Router Encryption Mechanics</h4>
                                <p style="font-size: 11px; color: var(--text-secondary); margin-top: 6px; line-height: 1.4;">
                                    Enforce WPA3 standard encryption keys. Avoid typing credentials on open networks where packets are routed unencrypted across standard ARP gateways.
                                </p>
                            </div>

                            <div style="padding: 12px; background: rgba(189, 0, 255, 0.02); border: 1px solid rgba(189, 0, 255, 0.1); border-radius: 8px;">
                                <span style="font-size: 11px; font-weight: 700; color: var(--neon-purple); text-transform: uppercase;">Lesson 3: Credentials Shielding</span>
                                <h4 style="font-size: 13px; font-weight: 600; color: white; margin-top: 4px;">Multi-Factor Authentication (OTP)</h4>
                                <p style="font-size: 11px; color: var(--text-secondary); margin-top: 6px; line-height: 1.4;">
                                    One-Time Passwords bind cryptographic seeds with Time-Based algorithms (TOTP) to rotate keys, neutralizing stolen database passwords.
                                </p>
                            </div>

                        </div>
                    </div>
                </div>

                <!-- Right panel: Interactive multi-choice quiz module -->
                <div class="cyber-card" style="grid-column: span 2; display: flex; flex-direction: column; min-height: 480px;">
                    <div style="border-bottom: 1px solid var(--border-color); padding-bottom: 14px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
                        <h3 style="font-size: 18px; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                            <i class="fa-solid fa-file-signature" style="color: var(--neon-cyan);"></i>
                            <span>Academy Certification Quiz</span>
                        </h3>
                        <span style="font-size: 11px; font-family: var(--font-mono); color: ${quizCertified ? 'var(--neon-green)' : 'var(--text-muted)'};" id="quizCertificateStatus">
                            ${quizCertified ? 'CERTIFIED SHIELD BADGE EARNED' : 'EXAM STANDBY'}
                        </span>
                    </div>

                    <div id="quizWorkspace" style="flex-grow: 1; display: flex; flex-direction: column;">
                        <!-- Dynamically populated quiz sections -->
                    </div>
                </div>
            </div>
        `;

        renderQuizWorkspace();
    }

    // 4. Render Quiz Workspace Views (Toggles between certified badge or active questions)
    function renderQuizWorkspace() {
        const workspace = document.getElementById('quizWorkspace');
        if (!workspace) return;

        if (quizCertified) {
            workspace.innerHTML = `
                <div style="flex-grow: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 20px; animation: fadeIn 0.4s ease;">
                    <div style="position: relative; width: 90px; height: 90px; background: rgba(57, 255, 20, 0.1); border: 2px solid rgba(57, 255, 20, 0.4); border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 25px rgba(57, 255, 20, 0.25);">
                        <i class="fa-solid fa-medal" style="font-size: 46px; color: var(--neon-green); text-shadow: 0 0 10px rgba(57, 255, 20, 0.5);"></i>
                    </div>
                    
                    <div>
                        <h4 style="font-weight: 800; font-size: 20px; color: white;">MobiArmour Shield Certified</h4>
                        <p style="font-size: 13px; color: var(--text-secondary); max-width: 380px; margin: 6px auto 0; line-height: 1.5;">
                            Excellent! You have successfully passed the dynamic SOC systems examination module and locked in your security credentials.
                        </p>
                    </div>

                    <div style="display: flex; gap: 14px; margin-top: 10px;">
                        <span style="font-family: var(--font-mono); font-size: 11px; padding: 6px 14px; background: rgba(0, 0, 0, 0.3); border: 1px solid var(--border-color); border-radius: 20px; color: var(--neon-green); font-weight: 700;">
                            QUIZ COMPLETED: 100%
                        </span>
                        <span style="font-family: var(--font-mono); font-size: 11px; padding: 6px 14px; background: rgba(0, 240, 255, 0.08); border: 1px solid rgba(0, 240, 255, 0.2); border-radius: 20px; color: var(--neon-cyan); font-weight: 700;">
                            SOC SCORE MODIFIER: +15 SECURED
                        </span>
                    </div>

                    <button class="btn btn-secondary" id="quizResetBtn" style="margin-top: 10px; font-size: 12px; padding: 8px 16px;">
                        <i class="fa-solid fa-rotate-left"></i>
                        <span>Retake Exam</span>
                    </button>
                </div>
            `;

            // Reset credentials click event
            document.getElementById('quizResetBtn').addEventListener('click', () => {
                quizCertified = false;
                localStorage.setItem('mobiarmour_academy_certified', 'false');
                userAnswers = Array(quizDatabase.length).fill(null);
                
                // Adjust score down
                window.MobiArmour.setScore(Math.max(30, window.MobiArmour.state.score - 15));
                window.MobiArmour.log('Cyber Academy credential certification exam reset.', 'info');
                
                renderAcademy();
            });
            return;
        }

        // Render Active Quiz Form steps
        workspace.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 24px; flex-grow: 1;">
                ${quizDatabase.map((q, idx) => `
                    <div style="display: flex; flex-direction: column; gap: 10px;">
                        <span style="font-family: var(--font-mono); font-size: 11px; color: var(--neon-cyan); font-weight: 700; text-transform: uppercase;">
                            Question 0${idx + 1}
                        </span>
                        <h4 style="font-size: 14px; font-weight: 600; color: white;">${q.question}</h4>
                        
                        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 6px;">
                            ${q.options.map((opt, optIdx) => `
                                <button class="btn btn-secondary quiz-opt-btn" 
                                    id="quizBtn_${idx}_${optIdx}" 
                                    onclick="MobiArmourAcademy_select(${idx}, ${optIdx})"
                                    style="justify-content: flex-start; text-align: left; font-size: 13px; font-weight: 500; padding: 12px 16px; border-radius: 8px; width: 100%; transition: all 0.15s ease;">
                                    <span style="min-width: 22px; font-weight: 700; font-family: var(--font-mono); color: var(--text-muted);">${String.fromCharCode(65 + optIdx)}.</span>
                                    <span>${opt}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
                
                <div style="display: flex; justify-content: flex-end; margin-top: 14px; border-top: 1px solid var(--border-color); padding-top: 16px;">
                    <button class="btn btn-primary" id="quizSubmitBtn" style="padding: 12px 24px;" disabled>
                        <i class="fa-solid fa-certificate"></i>
                        <span>Validate Credentials</span>
                    </button>
                </div>
            </div>
        `;

        refreshQuizSelections();
    }

    // 5. Select and Highlight Option Handles
    window.MobiArmourAcademy_select = function(questionIdx, optionIdx) {
        if (quizCertified) return;

        userAnswers[questionIdx] = optionIdx;
        refreshQuizSelections();

        // Check if all questions are answered
        const allAnswered = userAnswers.every(ans => ans !== null);
        const submitBtn = document.getElementById('quizSubmitBtn');
        if (submitBtn) submitBtn.disabled = !allAnswered;
    };

    function refreshQuizSelections() {
        userAnswers.forEach((ans, qIdx) => {
            const numOptions = quizDatabase[qIdx].options.length;
            for (let oIdx = 0; oIdx < numOptions; oIdx++) {
                const btn = document.getElementById(`quizBtn_${qIdx}_${oIdx}`);
                if (!btn) continue;

                if (ans === oIdx) {
                    btn.style.borderColor = 'var(--neon-cyan)';
                    btn.style.background = 'rgba(0, 240, 255, 0.06)';
                    btn.querySelector('span').style.color = 'var(--neon-cyan)';
                } else {
                    btn.style.borderColor = 'var(--border-color)';
                    btn.style.background = 'rgba(255, 255, 255, 0.01)';
                    btn.querySelector('span').style.color = 'var(--text-muted)';
                }
            }
        });
    }

    // 6. Submit Quiz Verification Core Tiers
    function bindQuizSubmission() {
        mount.addEventListener('click', (e) => {
            const submitBtn = e.target.closest('#quizSubmitBtn');
            if (!submitBtn) return;

            // Audit answers match
            let score = 0;
            userAnswers.forEach((ans, idx) => {
                if (ans === quizDatabase[idx].correct) score++;
            });

            if (score === quizDatabase.length) {
                // Perfect score! Certify student
                quizCertified = true;
                localStorage.setItem('mobiarmour_academy_certified', 'true');
                
                // Play neon verification validation chime sound
                playValidationAudio();
                
                // Increase dashboard score
                window.MobiArmour.setScore(Math.min(100, window.MobiArmour.state.score + 15));
                window.MobiArmour.log('Cyber Academy Certified: Passed the SOC exam with a 100% score! Medal earned.', 'success');

                renderAcademy();
            } else {
                // Fail
                window.MobiArmour.log(`Cyber Academy exam results: Failed to certify. Core score: ${score}/${quizDatabase.length}. Review lesson tips.`, 'warning');
                alert(`Vulnerability detected in compliance responses! You answered ${score} out of ${quizDatabase.length} questions correctly. Please review the micro lessons and try again.`);
                userAnswers = Array(quizDatabase.length).fill(null);
                refreshQuizSelections();
                submitBtn.disabled = true;
            }
        });
    }

    function playValidationAudio() {
        try {
            const context = new (window.AudioContext || window.webkitAudioContext)();
            
            // Dual chime cord
            const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 major triad chords
            notes.forEach((freq, idx) => {
                const osc = context.createOscillator();
                const gain = context.createGain();
                osc.connect(gain);
                gain.connect(context.destination);
                osc.frequency.value = freq;
                gain.gain.setValueAtTime(0.08, context.currentTime);
                osc.start(context.currentTime + (idx * 0.08));
                osc.stop(context.currentTime + (idx * 0.08) + 0.25);
            });
        } catch (e) {
            // silent handles
        }
    }

    // Initialize Academy views
    renderAcademy();
    bindQuizSubmission();
})();
