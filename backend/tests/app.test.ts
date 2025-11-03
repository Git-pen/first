import request from 'supertest';
import app from '../src/app.js';

describe('NovaCart API', () => {
  it('returns a healthy status', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('status', 'ok');
  });
});
