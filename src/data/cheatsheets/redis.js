const redis = {
  id: 'redis', title: 'Redis', color: 'red',
  category: 'Databases',
  description: 'Data types, expiry, caching, locks, streams, pub/sub and persistence',
  sections: [
    {
      title: 'Core Commands',
      items: [
        { label: 'Keys and expiry', language: 'bash', code: `SET user:1 "Ada" EX 3600       # expires in an hour\nGET user:1\nTTL user:1                     # seconds left; -1 no expiry, -2 no such key\nEXPIRE user:1 60\nPERSIST user:1                 # remove the expiry\nDEL user:1                     # UNLINK deletes big keys in the background\nEXISTS user:1\nTYPE user:1\nSCAN 0 MATCH user:* COUNT 100  # never KEYS * in production: it blocks everything` },
        { label: 'Strings and counters', language: 'bash', code: `SET key value NX               # only if it does not exist\nSET key value XX               # only if it exists\nMSET a 1 b 2\nMGET a b\nINCR visits\nINCRBY visits 10\nINCRBYFLOAT price 0.5\nAPPEND log "more"` },
        { label: 'Hashes', language: 'bash', code: `HSET user:1 name Ada age 36\nHGET user:1 name\nHGETALL user:1\nHMGET user:1 name age\nHINCRBY user:1 age 1\nHDEL user:1 age` },
      ]
    },
    {
      title: 'Collections',
      items: [
        { label: 'Lists', language: 'bash', code: `LPUSH queue job1               # add at the left\nRPUSH queue job2               # add at the right\nLPOP queue\nBRPOP queue 5                  # wait up to 5 seconds for an item\nLRANGE queue 0 -1              # everything\nLTRIM recent 0 99              # keep the newest 100` },
        { label: 'Sets', language: 'bash', code: `SADD online ada bob\nSISMEMBER online ada\nSMEMBERS online\nSCARD online                   # how many\nSINTER friends:ada friends:bob # friends in common\nSREM online bob\nSRANDMEMBER online 2` },
        { label: 'Sorted sets', language: 'bash', code: `ZADD board 100 ada 85 bob\nZINCRBY board 5 bob\nZRANGE board 0 9 REV WITHSCORES           # top 10\nZREVRANK board ada                        # position, from 0\nZRANGE board 90 +inf BYSCORE\nZREMRANGEBYRANK board 0 -101              # keep the top 100` },
        { label: 'More types', language: 'bash', code: `PFADD visitors ada bob          # HyperLogLog: about how many unique, in 12 KB\nPFCOUNT visitors\nSETBIT active:2026-01-31 42 1   # one bit per user id\nBITCOUNT active:2026-01-31\nGEOADD shops 3.37 6.52 lagos\nGEOSEARCH shops FROMLONLAT 3.4 6.5 BYRADIUS 10 km ASC` },
      ]
    },
    {
      title: 'Patterns',
      items: [
        { label: 'Cache-aside', language: 'javascript', code: `async function getUser(id) {\n  const key = \`user:\${id}\`\n  const hit = await redis.get(key)\n  if (hit) return JSON.parse(hit)\n\n  const user = await db.users.find(id)\n  const ttl = 300 + Math.floor(Math.random() * 60)   // spread out expiry\n  await redis.set(key, JSON.stringify(user), { EX: ttl })\n  return user\n}\n// After an update: write the database first, then delete the key` },
        { label: 'Rate limiter', language: 'javascript', code: `async function allowed(ip, limit = 100, seconds = 60) {\n  const key = \`rate:\${ip}:\${Math.floor(Date.now() / 1000 / seconds)}\`\n  const [count] = await redis.multi().incr(key).expire(key, seconds).exec()\n  return count <= limit\n}` },
        { label: 'Lock', language: 'javascript', code: `const token = crypto.randomUUID()\nconst got = await redis.set('lock:report', token, { NX: true, PX: 10_000 })\nif (got) {\n  try { await buildReport() }\n  finally {\n    // delete it only if it is still ours\n    await redis.eval(\n      "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) end return 0",\n      { keys: ['lock:report'], arguments: [token] })\n  }\n}` },
      ]
    },
    {
      title: 'Messaging',
      items: [
        { label: 'Pub/Sub', language: 'bash', code: `SUBSCRIBE news\nPUBLISH news "hello"           # returns how many received it\nPSUBSCRIBE news.*`, note: 'Fire and forget: anyone not connected at that moment misses the message. Use streams to keep messages.' },
        { label: 'Streams', language: 'bash', code: `XADD orders * id 7 total 99                      # * = make an id\nXRANGE orders - +\nXGROUP CREATE orders billing $ MKSTREAM\nXREADGROUP GROUP billing worker1 COUNT 10 BLOCK 5000 STREAMS orders >\nXACK orders billing 1700000000000-0              # done\nXPENDING orders billing                          # taken but not confirmed\nXTRIM orders MAXLEN ~ 100000` },
      ]
    },
    {
      title: 'Transactions & Speed',
      items: [
        { label: 'MULTI, WATCH and Lua', language: 'bash', code: `MULTI\nDECRBY balance:a 10\nINCRBY balance:b 10\nEXEC                           # runs together, with nothing in between; no rollback\n\nWATCH stock                    # EXEC does nothing if stock changes first\nEVAL "return redis.call('incr', KEYS[1])" 1 counter` },
        { label: 'Pipelining', language: 'javascript', code: `const pipeline = redis.multi()\nfor (const id of ids) pipeline.get(\`user:\${id}\`)\nconst users = await pipeline.execAsPipeline()     // one round trip instead of hundreds` },
        { label: 'Find problems', language: 'bash', code: `redis-cli --bigkeys\nredis-cli --latency\nredis-cli INFO memory\nredis-cli SLOWLOG GET 10\nredis-cli MEMORY USAGE user:1\nredis-cli MONITOR              # every command: slows the server, debugging only` },
      ]
    },
    {
      title: 'Running Redis',
      items: [
        { label: 'Persistence', language: 'text', code: `RDB    snapshot every so often    small, quick restart, may lose minutes\nAOF    log of every write         loses about 1 second at most (everysec)\nBoth   recommended when the data matters\nNone   fine for a pure cache` },
        { label: 'Memory limits', language: 'bash', code: `CONFIG SET maxmemory 512mb\nCONFIG SET maxmemory-policy allkeys-lru\n# noeviction     writes fail when full (default)\n# allkeys-lru    drop the least recently used: good for caches\n# volatile-ttl   drop keys closest to expiring` },
        { label: 'Safety and scaling', language: 'text', code: `Never expose port 6379 to the internet; set a password and use TLS\nSentinel    automatic failover for one main server with replicas\nCluster     splits keys over 16,384 slots on several servers\nHash tags   {user:1}:cart and {user:1}:prefs land on the same server\nOne slow command blocks everyone: avoid KEYS, and huge HGETALL or SMEMBERS` },
      ]
    },
  ]
}

export default redis
