import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';

const TEST_DB = 'mongodb://localhost:27017/analytics_test';

beforeAll(async () => {
  await mongoose.connect(TEST_DB);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

const validEvent = {
  session_id: 'test-session-123',
  event_type: 'page_view',
  page_url: 'http://localhost:3000/',
  timestamp: new Date().toISOString(),
  metadata: {
    viewport: { width: 1920, height: 1080 },
    browser: 'Chrome 120',
    device_type: 'desktop',
    user_agent: 'Mozilla/5.0',
  },
};

describe('POST /api/events', () => {
  it('should create an event and return 201', async () => {
    const res = await request(app).post('/api/events').send(validEvent);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.session_id).toBe(validEvent.session_id);
  });

  it('should reject invalid event with 400', async () => {
    const res = await request(app)
      .post('/api/events')
      .send({ session_id: '', event_type: 'invalid' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should create a click event with coordinates', async () => {
    const clickEvent = {
      ...validEvent,
      event_type: 'click',
      coordinates: { x: 150, y: 300 },
    };
    const res = await request(app).post('/api/events').send(clickEvent);
    expect(res.status).toBe(201);
    expect(res.body.data.coordinates).toEqual({ x: 150, y: 300 });
  });
});

describe('POST /api/events/batch', () => {
  it('should create multiple events', async () => {
    const res = await request(app)
      .post('/api/events/batch')
      .send({ events: [validEvent, { ...validEvent, event_type: 'click', coordinates: { x: 100, y: 200 } }] });
    expect(res.status).toBe(201);
    expect(res.body.data.count).toBe(2);
  });
});

describe('GET /api/sessions', () => {
  it('should return paginated sessions', async () => {
    const res = await request(app).get('/api/sessions');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('data');
    expect(res.body.data).toHaveProperty('total');
    expect(res.body.data).toHaveProperty('page');
  });
});

describe('GET /api/sessions/:sessionId', () => {
  it('should return session detail', async () => {
    const res = await request(app).get('/api/sessions/test-session-123');
    expect(res.status).toBe(200);
    expect(res.body.data.session.session_id).toBe('test-session-123');
    expect(Array.isArray(res.body.data.events)).toBe(true);
  });

  it('should return 404 for unknown session', async () => {
    const res = await request(app).get('/api/sessions/nonexistent-session-xyz');
    expect(res.status).toBe(404);
  });
});

describe('GET /api/heatmap', () => {
  it('should return heatmap data for a URL', async () => {
    const res = await request(app)
      .get('/api/heatmap')
      .query({ page_url: 'http://localhost:3000/' });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('url');
    expect(res.body.data).toHaveProperty('clicks');
    expect(Array.isArray(res.body.data.clicks)).toBe(true);
  });

  it('should require page_url query param', async () => {
    const res = await request(app).get('/api/heatmap');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/analytics/summary', () => {
  it('should return analytics summary', async () => {
    const res = await request(app).get('/api/analytics/summary');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('totalEvents');
    expect(res.body.data).toHaveProperty('totalSessions');
    expect(res.body.data).toHaveProperty('avgEventsPerSession');
  });
});

describe('GET /api/analytics/top-pages', () => {
  it('should return top pages', async () => {
    const res = await request(app).get('/api/analytics/top-pages');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('pages');
    expect(Array.isArray(res.body.data.pages)).toBe(true);
  });
});

describe('GET /api/analytics/event-breakdown', () => {
  it('should return event breakdown', async () => {
    const res = await request(app).get('/api/analytics/event-breakdown');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('breakdown');
    expect(Array.isArray(res.body.data.breakdown)).toBe(true);
  });
});

describe('GET /health', () => {
  it('should return health status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
