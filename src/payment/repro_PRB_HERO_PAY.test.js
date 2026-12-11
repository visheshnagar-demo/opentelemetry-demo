
const test = require('node:test');
const assert = require('node:assert/strict');
const { charge } = require('./charge');

test('PRB_HERO_PAY: charge function handles gold loyalty level', async (t) => {
    let originalMathRandom;
    try {
        originalMathRandom = Math.random;
        // Stub Math.random to deterministically select 'gold' loyalty level
        // (0.3 is < 0.5 for gold tier, which is 0.25 of 1.0, so this makes gold deterministic)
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

        // Call the real charge function
        const res = await charge(request);

        // Assert for healthy behavior: a transaction ID should be returned
        assert.ok(res, 'Expected a response from charge function');
        assert.ok(res.transactionId, 'Expected transactionId in the response');
        console.log('Successfully received transactionId:', res.transactionId);

    } finally {
        // Restore original Math.random
        if (originalMathRandom) {
            Math.random = originalMathRandom;
        }
    }
});
