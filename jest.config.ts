
/** @type {import('ts-jest').JestConfigWithTsJest} */
export default {
    preset: 'ts-jest',
    testEnvironment: 'node',
    setupFiles: ['./jest.setup.ts'],
    roots: ['<rootDir>/tests'],
    testMatch: ['**/tests/**/*.test.ts'],
    moduleNameMapper: {
        "^(\\.{1,2}/.*)\\.js$": "$1",
    },
    // transform: {
    //   '^.+\\.ts$': 'ts-jest',
    // },
};
