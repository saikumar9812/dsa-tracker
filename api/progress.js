// Saves and loads tracker progress in Upstash Redis. Protected by the TRACKER_PASS secret.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'dsa-tracker:state';
const redis = async cmd => {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).result;
};
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN || !process.env.TRACKER_PASS) return res.status(503).json({ error: 'not configured' });
  if (req.headers['x-pass'] !== process.env.TRACKER_PASS) return res.status(401).json({ error: 'wrong passphrase' });
  try {
    if (req.method === 'GET') {
      const v = await redis(['GET', KEY]);
      return res.status(200).json({ data: v ? JSON.parse(v) : null });
    }
    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || !body.data || !body.data.problems || !body.data.meta) return res.status(400).json({ error: 'not tracker data' });
      await redis(['SET', KEY, JSON.stringify(body.data)]);
      return res.status(200).json({ ok: true, savedAt: body.data.savedAt || null });
    }
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).end();
  } catch (e) {
    return res.status(502).json({ error: String(e.message || e) });
  }
};
