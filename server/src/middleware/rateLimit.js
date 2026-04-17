const buckets = new Map();

export function rateLimit({ windowMs = 60_000, max = 20 } = {}) {
  return function (req, res, next) {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const windowStart = now - windowMs;
    const hits = (buckets.get(ip) || []).filter(ts => ts > windowStart);
    if (hits.length >= max) {
      const retryAfter = Math.ceil((hits[0] + windowMs - now) / 1000);
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: 'RateLimited',
        message: `Too many requests; retry in ${retryAfter}s`,
        requestId: req.id,
      });
    }
    hits.push(now);
    buckets.set(ip, hits);
    next();
  };
}
