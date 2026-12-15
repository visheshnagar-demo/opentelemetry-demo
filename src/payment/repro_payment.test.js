
const test = require('node:test');
const assert = require('node:assert/strict');
const { charge } = require('./charge');

test('PRB0040018: charge should successfully process payment for gold loyalty level', async () => {
    const originalMathRandom = Math.random;
    try {
        Math.random = () => 0.3; // This ensures 'gold' loyalty_level is selected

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

        assert.ok(res && res.transactionId, 'Expected a successful transaction with a transactionId');

    } finally {
        Math.random = originalMathRandom;
    }
});
