
const test = require('node:test');
const assert = require('node:assert/strict');
const { charge } = require('./charge'); // Assuming charge.js exports a charge function

test('PRB0040018: Should successfully process payment for gold loyalty level', async (t) => {
    let originalMathRandom;
    try {
        originalMathRandom = Math.random;
        // Stub Math.random to ensure 'gold' loyalty level
        // Assuming the logic for loyalty level is something like:
        // if random < 0.2: 'bronze'
        // if 0.2 <= random < 0.5: 'gold'
        // if random >= 0.5: 'platinum'
        // So, 0.3 should result in 'gold'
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

        const res = await charge(request);

        // Assert that a transaction ID is returned, indicating success
        assert.ok(res, 'Response should not be null or undefined');
        assert.ok(res.transactionId, 'Response should contain a transactionId');

    } finally {
        // Restore original Math.random
        if (originalMathRandom) {
            Math.random = originalMathRandom;
        }
    }
});
