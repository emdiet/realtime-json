module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    // test/test exports the chunk generator used by the demo and stream tests.
    testPathIgnorePatterns: ['/node_modules/', '<rootDir>/test/test\\.[jt]s$'],
};