const test = require('node:test');
const assert = require('node:assert/strict');
const { charge } = require('./charge'); // Assuming charge is exported directly

test('charge function handles gold loyalty level gracefully', async (t) => {
    let originalMathRandom;
    try {
        originalMathRandom = Math.random;
        Math.random = () => 0.3; // This will make loyalty_level 'gold'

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

        // Expect the charge function to NOT throw an error for 'gold' loyalty level
        // and return a transactionId, asserting the healthy/fixed behavior.
        // The current buggy code should throw an error here.
        const res = await charge(request);

        assert.ok(res, 'Expected a response object');
        assert.ok(res.transactionId, 'Expected transactionId in the response');

    } finally {
        // Restore original Math.random
        if (originalMathRandom) {
            Math.random = originalMathRandom;
        }
    }
});
