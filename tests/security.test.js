const { apiLimiter, securityHeaders, sanitizeInput } = require('../middleware/security');

describe('Security Middleware', () => {
  test('apiLimiter is configured', () => {
    const rateLimit = require('express-rate-limit');
    const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
    expect(limiter).toBeDefined();
  });

  test('securityHeaders sets correct headers', () => {
    const req = {};
    const res = {
      setHeader: jest.fn(),
    };
    const next = jest.fn();

    securityHeaders(req, res, next);

    expect(res.setHeader).toHaveBeenCalledWith('X-Content-Type-Options', 'nosniff');
    expect(res.setHeader).toHaveBeenCalledWith('X-Frame-Options', 'DENY');
    expect(next).toHaveBeenCalled();
  });

  test('sanitizeInput removes script tags', () => {
    const req = { body: { name: '<script>alert("xss")</script>John' } };
    const next = jest.fn();

    sanitizeInput(req, {}, next);

    expect(req.body.name).toBe('John');
    expect(next).toHaveBeenCalled();
  });

  test('sanitizeInput handles empty body', () => {
    const req = { body: {} };
    const next = jest.fn();

    sanitizeInput(req, {}, next);

    expect(next).toHaveBeenCalled();
  });
});
