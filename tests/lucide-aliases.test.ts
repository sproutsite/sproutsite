import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
    deprecatedLucideNames,
    lucideReplacement,
} from '../src/lib/sproutsite/lucide-aliases.js';

// The Lucide package exports Astro components that Node cannot import, so the
// canonical names are read from its icon index.
const canonical = new Set(
    [
        ...readFileSync(
            'node_modules/@lucide/astro/src/icons/index.ts',
            'utf8',
        ).matchAll(/default as (\w+)/g),
    ].map((match) => match[1]),
);

test('maps renamed Lucide names to current canonical names', () => {
    assert.ok(canonical.has('Sprout'));
    for (const [oldName, newName] of Object.entries(deprecatedLucideNames)) {
        assert.ok(!canonical.has(oldName), `${oldName} is canonical again`);
        assert.ok(canonical.has(newName), `${newName} is not a Lucide icon`);
    }
    assert.equal(lucideReplacement('Bike'), 'PersonCycling');
    assert.equal(lucideReplacement('Sprout'), undefined);
    assert.equal(lucideReplacement('constructor'), undefined);
});
