const express = require('express');
const { createClient } = require('redis');

const app = express();
const redis = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
redis.on('error', (err) => console.error('Redis:', err.message));

app.get('/api/visits', async (req, res) => {
  try {
    res.json({ visits: await redis.incr('visits') });
  } catch (err) {
    res.status(500).json({ error: 'Redis unavailable' });
  }
});

redis.connect().then(() => app.listen(3000, () => console.log('API on 3000')));
