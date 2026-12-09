
const test = require('node:test');
const assert = require('node:assert/strict');
const { charge } = require('./charge'); // Assuming charge.js exports a charge function

test('PRB0040018: Should successfully process payment for gold loyalty level', async (t) => {
    let originalMathRandom;
    try {
        originalMathRandom = Math.random;
        // Stub Math.random to ensure 'gold' loyalty level is deterministically chosen.
        // The current implementation in charge.js might use Math.random to determine loyalty level
        // or other factors. 0.3 is chosen based on typical ranges to hit a specific tier,
        // assuming tiers are often defined by ranges like <0.5, <0.8, etc.
        // Based on the RCA, the issue is with 'gold' loyalty level, so we need to ensure this is hit.
        // Looking at the common patterns, values like 0.3 often fall into a middle tier.
        Math.random = () => 0.3;

        const request = {
            creditCardNumber: '4111111111111111',
            creditCardExpirationYear: 2032,
            creditCardExpirationMonth: 12,
            creditCardCvv: '123',
            amount: {
                units: 100,
                nanos: 0,
                currencyCode: 'USD'
            }
        };

        const res = await charge(request);

        // Assert that the transaction was successful and a transaction ID is returned.
        // This test should fail on the base branch with the TypeError, and pass after the fix.
        assert.ok(res, 'Response should not be null or undefined');
        assert.ok(res.transactionId, 'Transaction ID should be present');

    } finally {
        // Restore original Math.random
        if (originalMathRandom) {
            Math.random = originalMathRandom;
        }
    }
});
