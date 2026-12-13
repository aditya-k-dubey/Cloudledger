process.env.NODE_ENV = 'test';

const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('costs API', () => {
  beforeEach(async () => {
    await mongoose.connection.db.dropDatabase();
  });

  test('creates a cost and returns 201', async () => {
    const response = await request(app)
      .post('/api/costs')
      .send({
        provider: 'AWS',
        service: 'EC2',
        amount: 125.5,
        month: '2026-12',
      });

    expect(response.status).toBe(201);
    expect(response.body.data).toEqual(expect.objectContaining({
      provider: 'AWS',
      service: 'EC2',
      category: 'other',
      amount: 125.5,
      month: '2026-12',
      notes: '',
    }));
    expect(response.body.data._id).toBeDefined();
  });

  test('returns 400 for invalid create data', async () => {
    const response = await request(app)
      .post('/api/costs')
      .send({
        provider: 'DigitalOcean',
        service: ' ',
        amount: 0,
        month: '2026-13',
      });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe('Validation failed');
    expect(response.body.error.details.length).toBeGreaterThan(0);
  });

  test('returns 400 for an invalid id', async () => {
    const response = await request(app).get('/api/costs/not-an-object-id');

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe('Invalid id: not-an-object-id');
  });

  test('returns 404 when a cost does not exist', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();
    const response = await request(app).get(`/api/costs/${missingId}`);

    expect(response.status).toBe(404);
    expect(response.body.error.message).toBe('Cost entry not found');
  });

  test('patches only the requested field and keeps other fields', async () => {
    const created = await request(app)
      .post('/api/costs')
      .send({
        provider: 'GCP',
        service: 'Compute Engine',
        category: 'compute',
        amount: 300,
        month: '2026-12',
        notes: 'Original note',
      });

    const response = await request(app)
      .patch(`/api/costs/${created.body.data._id}`)
      .send({ amount: 450 });

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(expect.objectContaining({
      provider: 'GCP',
      service: 'Compute Engine',
      category: 'compute',
      amount: 450,
      month: '2026-12',
      notes: 'Original note',
    }));
  });

  test('deletes a cost with 204 and returns 404 when deleting it again', async () => {
    const created = await request(app)
      .post('/api/costs')
      .send({
        provider: 'Azure',
        service: 'Blob Storage',
        amount: 75,
        month: '2026-12',
      });
    const id = created.body.data._id;

    const deleted = await request(app).delete(`/api/costs/${id}`);
    expect(deleted.status).toBe(204);
    expect(deleted.text).toBe('');

    const repeatedDelete = await request(app).delete(`/api/costs/${id}`);
    expect(repeatedDelete.status).toBe(404);
    expect(repeatedDelete.body.error.message).toBe('Cost entry not found');
  });
});
