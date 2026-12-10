import assert from 'node:assert/strict';
import test from 'node:test';
import { cardHintPrefix } from '../src/themes/default/components/molecules/Card/hintId.js';

test('card hint IDs count per page render and repeat for every build', () => {
    const page = new Request('https://example.com/showcase/cards/');
    assert.equal(cardHintPrefix(page), 'ss-card-hint-1');
    assert.equal(cardHintPrefix(page), 'ss-card-hint-2');

    const nextPage = new Request('https://example.com/de/showcase/cards/');
    assert.equal(cardHintPrefix(nextPage), 'ss-card-hint-1');

    const rebuild = new Request('https://example.com/showcase/cards/');
    assert.equal(cardHintPrefix(rebuild), 'ss-card-hint-1');
});
