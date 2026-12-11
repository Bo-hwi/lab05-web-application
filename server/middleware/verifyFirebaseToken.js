// Express 5 guard for REST writes (slide 32). Pusher sockets do not pass through
// this server, so the guard protects the write path, not the socket (decision C5).

function readBearer(req) {
  const header = req.get('Authorization') ?? ''
  return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : ''
}

function toUser(decoded) {
  return {
    uid: decoded.uid,
    name: String(decoded.name ?? decoded.email ?? 'Signed-in user').slice(0, 80),
    // Decision C7: the role comes from a custom claim, never from the request body.
    role: decoded.role === 'moderator' ? 'moderator' : 'member',
  }
}

// Required: no valid token → 401.
export function createRequireAuth(verifyIdToken) {
  return async function verifyFirebaseToken(req, res, next) {
    if (!verifyIdToken) {
      return res.status(503).json({ error: 'Authentication is not configured' })
    }
    const token = readBearer(req)
    if (!token) {
      return res.status(401).json({ error: 'Missing token' })
    }
    try {
      req.user = toUser(await verifyIdToken(token))
    } catch {
      return res.status(401).json({ error: 'Unauthorized' })
    }
    next()
  }
}

// Optional: no token → anonymous; a token that is present must be valid (decision C10).
export function createOptionalAuth(verifyIdToken) {
  return async function optionalFirebaseUser(req, res, next) {
    const token = readBearer(req)
    if (!token || !verifyIdToken) return next()
    try {
      req.user = toUser(await verifyIdToken(token))
    } catch {
      return res.status(401).json({ error: 'Unauthorized' })
    }
    next()
  }
}
