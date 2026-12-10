import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InMemoryRateLimiter } from './rate-limiter.js';

test('permite envíos dentro del límite y decrementa remaining correctamente', () => {
    let currentMs = 1_000;
    const limiter = new InMemoryRateLimiter({
        maxRequests: 3,
        windowMs: 60_000,
        now: () => currentMs,
    });

    const first = limiter.consume('192.0.2.10');
    assert.equal(first.allowed, true);
    assert.equal(first.limit, 3);
    assert.equal(first.remaining, 2);
    assert.equal(first.retryAfterSeconds, 0);

    currentMs += 1_000;
    const second = limiter.consume('192.0.2.10');
    assert.equal(second.allowed, true);
    assert.equal(second.remaining, 1);

    currentMs += 1_000;
    const third = limiter.consume('192.0.2.10');
    assert.equal(third.allowed, true);
    assert.equal(third.remaining, 0);
});

test('bloquea envíos que superan el límite y calcula retryAfterSeconds', () => {
    let currentMs = 10_000;
    const limiter = new InMemoryRateLimiter({
        maxRequests: 2,
        windowMs: 60_000,
        now: () => currentMs,
    });

    assert.equal(limiter.consume('ip-a').allowed, true);
    currentMs += 5_000;
    assert.equal(limiter.consume('ip-a').allowed, true);

    currentMs += 1_000;
    const blocked = limiter.consume('ip-a');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.remaining, 0);
    assert.equal(blocked.resetAtMs, 70_000);
    assert.equal(blocked.retryAfterSeconds, 54);
});

test('aísla claves distintas y reinicia la ventana al expirar el tiempo', () => {
    let currentMs = 0;
    const limiter = new InMemoryRateLimiter({
        maxRequests: 1,
        windowMs: 30_000,
        now: () => currentMs,
    });

    assert.equal(limiter.consume('ip-1').allowed, true);
    assert.equal(limiter.consume('ip-1').allowed, false);
    assert.equal(limiter.consume('ip-2').allowed, true);

    currentMs = 30_000;
    const retried = limiter.consume('ip-1');
    assert.equal(retried.allowed, true);
    assert.equal(retried.remaining, 0);
});
