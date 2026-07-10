const test = require('node:test');
const assert = require('node:assert');
const { spawn } = require('child_process');
const path = require('path');

test('MobiArmour SOC API Integration Tests', async (t) => {
  const testPort = 3542; // Dynamic high port for testing
  const serverPath = path.join(__dirname, '..', 'src', 'server.js');
  
  const serverProcess = spawn('node', [serverPath], {
    env: { ...process.env, PORT: testPort }
  });

  // Wait for server to boot up
  await new Promise((resolve) => {
    let resolved = false;
    serverProcess.stdout.on('data', (data) => {
      if (data.toString().includes('running at') && !resolved) {
        resolved = true;
        resolve();
      }
    });
    // Fallback safety timeout
    setTimeout(() => {
      if (!resolved) {
        resolved = true;
        resolve();
      }
    }, 2000);
  });

  // Run Subtests
  await t.test('GET /api/health returns status 200 and feature list', async () => {
    const res = await fetch(`http://localhost:${testPort}/api/health`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.ok, true);
    assert.ok(Array.isArray(data.features));
    assert.ok(data.features.includes('URL scan'));
  });

  await t.test('POST /api/analyze-scam flags smishing indicators', async () => {
    const res = await fetch(`http://localhost:${testPort}/api/analyze-scam`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'URGENT: Your account is suspended. Verify OTP now at http://scam-link.com' })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.ok, true);
    assert.ok(data.result.risk >= 50); // High risk for urgency + OTP + Link
    assert.ok(data.result.fixes.length > 0);
  });

  await t.test('POST /api/osint flags birth-year exposure in username', async () => {
    const res = await fetch(`http://localhost:${testPort}/api/osint`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'cyber_defender_1998' })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.ok, true);
    assert.ok(data.result.risk >= 45);
    const hasBirthYearSignal = data.result.signals.some(s => s.label.includes('Birth-year'));
    assert.ok(hasBirthYearSignal);
  });

  // Terminate background server process after tests finish
  serverProcess.kill();
});
