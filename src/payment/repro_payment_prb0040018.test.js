
const test = require('node:test');
const assert = require('node:assert/strict');
const { charge } = require('./charge');

test('PRB0040018: Should successfully process payment for gold loyalty level', async () => {
    // Stub Math.random to ensure 'gold' loyalty level is selected
    const originalMathRandom = Math.random;
    Math.random = () => 0.3; // This will make random(['platinum', 'gold', 'silver', 'bronze']) return 'gold'

    try {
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

        // The buggy code will throw an error here.
        // We assert that a successful response is returned *after* the fix.
        const res = await charge(request);

        assert.ok(res, 'Response should not be null or undefined');
        assert.ok(res.transactionId, 'Response should contain a transactionId');
        console.log('Reproduction test passed: Expected behavior (transactionId received) observed.');

    } catch (error) {
        console.error('Reproduction test failed with an error:', error);
        // In the buggy state, an error is expected. For the repro test, we want it to fail in the buggy state.
        // If it reaches here, it means the test failed to assert the healthy behavior.
        // Re-throw the error to ensure the test fails.
        throw error;
    } finally {
        // Restore original Math.random
        Math.random = originalMathRandom;
    }
});
