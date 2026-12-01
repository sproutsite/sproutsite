import { createServer } from 'node:http';
import { loadSiteConfig } from '../../src/lib/sproutsite/site-config.js';
import { readFormKey, readFormTestKey, formProxy } from './proxy.js';

if (!(await readFormTestKey()) && !(await readFormKey()))
    throw new Error(
        'Set FORM_TEST_KEY or FORM_KEY in the private .env before starting the form service.',
    );

const submit = formProxy(loadSiteConfig(), false, true);
createServer({ requestTimeout: 20000 }, (request, response) => {
    submit(request, response, () => response.writeHead(404).end());
}).listen(4372, '127.0.0.1', () => {
    console.log('Form service listening on http://127.0.0.1:4372.');
});
