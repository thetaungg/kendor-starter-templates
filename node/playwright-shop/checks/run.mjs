// The Tests tab: your suite on the real shop, then on each planted regression.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';

import { MUTANTS } from './mutants.js';

const lines = [];
let count = 0;
let failed = false;

function report(ok, title, message) {
    count += 1;
    lines.push(`${ok ? 'ok' : 'not ok'} ${count} - ${title}`);

    if (!ok && message) {
        const firstLine = message.split('\n')[0].replace(/\x1b\[[0-9;]*m/g, '');
        lines.push('  ---', `  message: ${JSON.stringify(firstLine)}`, '  ...');
    }

    if (!ok) {
        failed = true;
    }
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function startShop(port, mutant) {
    const env = { ...process.env, PORT: String(port) };

    if (mutant) {
        env.SHOP_MUTANT = mutant;
    }

    const server = spawn('node', ['server/index.js'], { env, stdio: 'ignore' });

    for (let attempt = 0; attempt < 60; attempt += 1) {
        try {
            const response = await fetch(`http://127.0.0.1:${port}/api/products`);

            if (response.ok) {
                return server;
            }
        } catch {
            // not listening yet
        }

        await sleep(250);
    }

    server.kill();
    throw new Error(`The shop didn't start on port ${port}`);
}

function runSuite(port, output) {
    const env = {
        ...process.env,
        BASE_URL: `http://127.0.0.1:${port}`,
        PLAYWRIGHT_JSON_OUTPUT_NAME: output,
    };

    return new Promise(resolve => {
        const child = spawn('npx', ['playwright', 'test', '--reporter=json'], { env, stdio: 'ignore' });
        child.on('close', code => resolve(code));
    });
}

function collectSpecs(suite, file, into) {
    for (const spec of suite.specs ?? []) {
        into.push({ file: spec.file ?? file, title: spec.title, test: spec.tests[0] });
    }

    for (const child of suite.suites ?? []) {
        collectSpecs(child, child.file ?? file, into);
    }
}

async function suiteOn(port, mutant, name) {
    const output = `test-results/review/${name}.json`;
    const server = await startShop(port, mutant);

    try {
        await runSuite(port, output);
    } finally {
        server.kill();
    }

    const result = JSON.parse(readFileSync(output, 'utf8'));
    const specs = [];

    for (const suite of result.suites ?? []) {
        collectSpecs(suite, suite.file, specs);
    }

    return specs;
}

function missedReason(caught, realFailures) {
    if (realFailures > 0) {
        return 'The suite fails on the real shop, so a failure here proves nothing';
    }

    if (!caught) {
        return 'Every test still passed on the broken shop';
    }

    return '';
}

rmSync('test-results/review', { recursive: true, force: true });
mkdirSync('test-results/review', { recursive: true });

const real = await suiteOn(3101, null, 'real');
let realFailures = 0;

for (const spec of real) {
    const status = spec.test?.status;

    if (status === 'skipped') {
        count += 1;
        lines.push(`ok ${count} - ${spec.file} › ${spec.title} # SKIP`);
        continue;
    }

    const ok = status === 'expected';

    if (!ok) {
        realFailures += 1;
    }

    const error = spec.test?.results?.at(-1)?.error?.message;
    report(ok, `${spec.file} › ${spec.title}`, error);
}

if (real.length === 0) {
    report(false, 'the suite has tests', 'Playwright found no tests in tests/');
}

let port = 3102;

for (const [mutant, description] of Object.entries(MUTANTS)) {
    const specs = await suiteOn(port, mutant, mutant);
    port += 1;

    let caught = false;

    for (const spec of specs) {
        if (spec.test?.status === 'unexpected') {
            caught = true;
        }
    }

    // A suite that already fails on the real shop catches nothing.
    const ok = caught && realFailures === 0;
    report(ok, `catches a regression: ${description}`, missedReason(caught, realFailures));
}

console.log('TAP version 13');

for (const line of lines) {
    console.log(line);
}

console.log(`1..${count}`);
process.exitCode = failed ? 1 : 0;
