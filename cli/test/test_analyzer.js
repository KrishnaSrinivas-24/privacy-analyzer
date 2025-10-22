const assert = require('assert');
const { analyzeHTML } = require('../analyzer');

function run() {
  console.log('Running analyzer tests...\n');

  // Test 1: Detect third-party domains
  const html1 = `<!doctype html><html><head><script src="https://cdn.example.com/script.js"></script></head><body></body></html>`;
  const url1 = 'https://example.com';
  const result1 = analyzeHTML(html1, url1);
  assert.strictEqual(result1.summary.totalThirdPartyDomains, 1, 'should detect one third-party domain');
  console.log('✓ Test 1 passed: Third-party domain detection');

  // Test 2: Detect eval patterns
  const html2 = `<!doctype html><html><head><script>eval("evil")</script></head><body></body></html>`;
  const url2 = 'https://example.com';
  const result2 = analyzeHTML(html2, url2);
  assert.strictEqual(result2.summary.totalEvalPatterns, 1, 'should detect one eval pattern');
  console.log('✓ Test 2 passed: Eval pattern detection');

  // Test 3: Detect fingerprinting APIs
  const html3 = `<!doctype html><html><head><script>const fp = canvas.toDataURL();</script></head><body><canvas></canvas></body></html>`;
  const url3 = 'https://example.com';
  const result3 = analyzeHTML(html3, url3);
  assert.ok(result3.summary.totalFingerprintingAPIs >= 1, 'should detect at least one fingerprinting API');
  console.log('✓ Test 3 passed: Fingerprinting API detection');

  // Test 4: No detections on clean HTML
  const html4 = `<!doctype html><html><head><title>Clean Page</title></head><body><p>Hello</p></body></html>`;
  const url4 = 'https://example.com';
  const result4 = analyzeHTML(html4, url4);
  assert.strictEqual(result4.summary.totalThirdPartyDomains, 0, 'should detect no third-party domains');
  assert.strictEqual(result4.summary.totalEvalPatterns, 0, 'should detect no eval patterns');
  console.log('✓ Test 4 passed: Clean HTML has no detections');

  console.log('\n✅ All analyzer tests passed!');
}

if (require.main === module) run();

module.exports = { run };
