export default {
  testEnvironment: "node",
  setupFiles: ["./jest.setup.js"],
  roots: ["<rootDir>/tests"],
  testMatch: ["**/tests/**/*.test.js"],
  forceExit: true,
  detectOpenHandles: true,
  testTimeout: 30000,
  verbose: true,
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
};
