const test = require('node:test');
const assert = require('node:assert/strict');
const { charge } = require('./charge'); // Assuming charge.js is in the same directory

test('PRB_HERO_PAY: charge succeeds when loyalty_level is gold after fix', async (t) => {
    let originalMathRandom;
    try {
        originalMathRandom = Math.random;
        // Stub Math.random to ensure 'gold' loyalty level is selected
        // LOYALTY_LEVEL = ['platinum', 'gold', 'silver', 'bronze'];
        // index 1 corresponds to 'gold'. Math.floor(0.3 * 4) = 1.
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
        assert.ok(res && res.transactionId, 'Expected a transactionId to be returned');

    } finally {
        Math.random = originalMathRandom; // Restore original Math.random
    }
});
