
const test = require('node:test');
const assert = require('node:assert/strict');
const { charge } = require('./charge'); // Assuming charge is exported directly or as part of an object

test('PRB_HERO_PAY: charge with gold loyalty level should succeed', async (t) => {
    let originalMathRandom;
    try {
        // Stub Math.random to make loyalty_level deterministically 'gold'
        originalMathRandom = Math.random;
        Math.random = () => 0.3; // This value should result in 'gold' based on typical random ranges for loyalty levels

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

        // Assert that a transactionId is present, indicating success
        assert.ok(res, 'Response should not be null or undefined');
        assert.ok(res.transactionId, 'Response should contain a transactionId');

    } finally {
        // Restore original Math.random
        if (originalMathRandom) {
            Math.random = originalMathRandom;
        }
    }
});
