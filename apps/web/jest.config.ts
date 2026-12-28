import type { Config } from 'jest';

const config: Config = {
  rootDir: './src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        tsconfig: {
          module: 'nodenext',
          moduleResolution: 'nodenext',
          rootDir: '.',
          types: ['node', 'jest'],
          strict: true,
        },
      },
    ],
  },
  testEnvironment: 'node',
};

export default config;
