const test = require('node:test');
const assert = require('node:assert/strict');
const { charge } = require('./charge'); // Assuming charge.js exports `charge` directly

test('charge function should successfully process payment for gold loyalty level', async (t) => {
    let originalMathRandom;
    try {
        originalMathRandom = Math.random;
        // Stub Math.random to ensure 'gold' loyalty level is selected
        // LOYALTY_LEVEL = ['platinum', 'gold', 'silver', 'bronze']
        // index 1 is 'gold'. Math.floor(0.3 * 4) = 1.
        Math.random = () => 0.3;

        const request = {
            creditCard: {
                creditCardNumber: '4111111111111111', // Valid VISA test card
                creditCardCvv: '123',
                creditCardExpirationYear: 2032,
                creditCardExpirationMonth: 12,
            },
            amount: { units: 100, nanos: 0, currencyCode: 'USD' }
        };

        // On the buggy base_branch, this will throw a TypeError.
        // On the fixed branch, this should return a transaction ID.
        const res = await charge(request);

        assert.ok(res, 'Response should not be null or undefined');
        assert.ok(res.transactionId, 'Response should contain a transactionId');
        // Further assertions could be made if there were specific values to check for a successful gold transaction
        // However, the prompt only asks to assert res && res.transactionId for healthy/fixed behavior.

    } finally {
        if (originalMathRandom) {
            Math.random = originalMathRandom;
        }
    }
});