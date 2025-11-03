import { comparePassword, hashPassword } from '../src/utils/password.js';

describe('password utils', () => {
  it('hashes and verifies passwords', async () => {
    const password = 'SuperSecret123!';
    const hash = await hashPassword(password);
    expect(hash).not.toBe(password);
    const matches = await comparePassword(password, hash);
    expect(matches).toBe(true);
  });
});
