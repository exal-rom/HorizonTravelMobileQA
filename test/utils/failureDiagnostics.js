const fs = require('node:fs/promises');
const path = require('node:path');

async function captureFailureDiagnostics() {
    const timestamp = new Date().toISOString()
        .replace(/[:.]/g, '-');

    const directory = path.resolve(
        'reports', 'diagnostics', timestamp
    );

    try {
        await fs.mkdir(directory, { recursive: true });
    } catch (error) {
        console.warn('[Diagnostics] Cannot create directory');
        return;
    }

    const capture = async (name, operation) => {
        try {
            await operation();
            console.log(`[Diagnostics] ${name} captured`);
        } catch (error) {
            console.warn(`[Diagnostics] ${name} unavailable`);
        }
    };

    await capture('Screenshot', async () => {
        await browser.saveScreenshot(
            path.join(directory, 'screenshot.png')
        );
    });

    await capture('UI hierarchy', async () => {
        const source = await browser.getPageSource();
        await fs.writeFile(
            path.join(directory, 'hierarchy.xml'),
            source,
            'utf8'
        );
    });

    await capture('Application state', async () => {
        const state = {
            timestamp: new Date().toISOString(),
            package: await browser.getCurrentPackage(),
            activity: await browser.getCurrentActivity()
        };

        await fs.writeFile(
            path.join(directory, 'application-state.json'),
            JSON.stringify(state, null, 2),
            'utf8'
        );
    });
}

module.exports = { captureFailureDiagnostics };
