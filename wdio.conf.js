import diagnostics from './test/utils/failureDiagnostics.js';

const isCI = process.env.CI === 'true';

export const config = {
    runner: 'local',
    autoXvfb: false,

    specs: ['./test/specs/**/*.js'],

    maxInstances: 1,

    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',

        'appium:deviceName': isCI
            ? 'Android Emulator'
            : 'Samsung Galaxy Tab S7',

        ...(!isCI && {
            'appium:udid': 'R52N80DD0NW'
        }),

        'appium:appPackage': 'com.example.horizontravel',
        'appium:appActivity': '.ui.SplashActivity'
    }],

    logLevel: 'info',

    framework: 'mocha',

    reporters: ['spec'],

    mochaOpts: {
        timeout: 60000
    },

    afterTest: async function (test, context, { passed }) {
        if (!passed) {
            try {
                await diagnostics.captureFailureDiagnostics();
            } catch (error) {
                console.warn('[Diagnostics] Collection failed');
            }
        }
    },

    services: [
        ['appium', {
            command: 'appium'
        }]
    ]
};
