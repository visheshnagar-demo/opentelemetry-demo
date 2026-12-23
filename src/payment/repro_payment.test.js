const test = require('node:test');
const assert = require('node:assert/strict');
const charge = require('./charge'); // Assuming charge.js is in the same directory as the test

test('PRB0040059: Should successfully process a payment with gold loyalty level', async (t) => {
    let originalMathRandom;
    try {
        originalMathRandom = Math.random;
        Math.random = () => 0.3; // Stub to ensure loyalty_level hits 'gold'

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

        const response = await charge(request);

        assert.ok(response, 'Response should not be null or undefined');
        assert.ok(response.transactionId, 'Response should contain a transactionId');
        assert.equal(typeof response.transactionId, 'string', 'transactionId should be a string');
        assert.notEqual(response.transactionId.length, 0, 'transactionId should not be empty');

    } finally {
        if (originalMathRandom) {
            Math.random = originalMathRandom; // Restore Math.random
        }
    }
});