import { createServer } from 'node:http';
import { loadSiteConfig } from '../../src/lib/sproutsite/site-config.js';
import { readFormTestKey, showcaseFormProxy } from './proxy.js';

if (!(await readFormTestKey()))
    throw new Error(
        'Set CONTACT_TEST_KEY in the private .env before starting the Showcase form service.',
    );

const submit = showcaseFormProxy(loadSiteConfig(), false);
createServer({ requestTimeout: 20000 }, (request, response) => {
    submit(request, response, () => response.writeHead(404).end());
}).listen(4372, '127.0.0.1', () => {
    console.log('Showcase form service listening on http://127.0.0.1:4372.');
});
