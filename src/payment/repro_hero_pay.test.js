const test = require('node:test');
const assert = require('node:assert/strict');
const { charge } = require('./charge');

test('PRB_HERO_PAY: charge should succeed for gold loyalty level after fix', async (t) => {
    let originalMathRandom;
    try {
        originalMathRandom = Math.random;
        // Stub Math.random to a value that causes loyaltyLevel to be 'gold'
        // The prompt specifically asks for Math.random = () => 0.3
        Math.random = () => 0.3;

        const request = {
            creditCard: {
                creditCardNumber: '4111111111111111',
                creditCardCvv: '123',
                creditCardExpirationYear: 2032,
                creditCardExpirationMonth: 12
            },
            amount: {
                units: 100,
                nanos: 0,
                currencyCode: 'USD'
            }
        };

        const res = await charge(request);

        assert.ok(res, 'Expected a response from charge function');
        assert.ok(res.transactionId, 'Expected transactionId in the response');

    } finally {
        Math.random = originalMathRandom;
    }
});
