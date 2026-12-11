const test = require('node:test');
const assert = require('node:assert/strict');
const { charge } = require('./charge'); // Import the real production module

test('PRB_HERO_PAY: charge fails when loyalty_level is gold due to missing tier fee rate', async (t) => {
  const originalMathRandom = Math.random;
  try {
    // Stub Math.random to ensure 'gold' loyalty_level is selected
    // LOYALTY_LEVEL = ['platinum', 'gold', 'silver', 'bronze']
    // Math.floor(0.3 * 4) = Math.floor(1.2) = 1, which corresponds to 'gold'
    Math.random = () => 0.3;

    const request = {
      creditCard: {
        creditCardNumber: '4111111111111111',
        creditCardCvv: '123',
        creditCardExpirationYear: 2032,
        creditCardExpirationMonth: 12,
      },
      amount: {
        units: 100,
        nanos: 0,
        currencyCode: 'USD',
      },
    };

    // Expect the charge function to succeed with a transactionId
    // On the buggy branch, this will throw an error, causing the test to fail.
    // On the fixed branch, it will pass.
    const res = await charge(request);

    assert.ok(res, 'Expected a response object');
    assert.ok(res.transactionId, 'Expected transactionId in the response');

  } finally {
    // Restore Math.random
    Math.random = originalMathRandom;
  }
});
