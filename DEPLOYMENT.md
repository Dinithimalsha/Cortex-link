# Deployment Guide - Cortex-Link v2

## Prerequisites
- Node.js 20+ 
- Docker (optional, for containerized deployment)
- SSL certificate (for production HTTPS)

---

## Quick Start (Development)

### 1. Install Dependencies
```bash
# Frontend
npm install

# Backend
cd server
npm install
```

### 2. Start Services
```bash
# Terminal 1: Backend
cd server
npm run dev

# Terminal 2: Frontend
npm run dev
```

Access:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`
- Health Check: `http://localhost:3001/health`

---

## Production Deployment

### Option 1: Traditional (PM2)

#### Build Applications
```bash
# Frontend
npm run build
# Output: dist/

# Backend
cd server
npm run build
# Output: server/dist/
```

#### Install PM2
```bash
npm install -g pm2
```

#### Start Services
```bash
# Backend
cd server
pm2 start dist/index.js --name cortex-server

# Frontend (serve static files)
pm2 serve dist 5173 --spa --name cortex-client
```

#### Save PM2 Configuration
```bash
pm2 save
pm2 startup
```

---

### Option 2: Docker

#### Create docker-compose.yml
```yaml
version: '3.8'

services:
  server:
    build:
      context: ./server
      dockerfile: Dockerfile
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - PORT=3001
    restart: always

  client:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "80:80"
    depends_on:
      - server
    restart: always
```

#### Server Dockerfile
```dockerfile
# server/Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3001
CMD ["node", "dist/index.js"]
```

#### Client Dockerfile
```dockerfile
# Dockerfile (root)
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Deploy
```bash
docker-compose up -d
```

---

## Environment Variables

### Backend (.env)
```bash
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://your-domain.com
```

### Frontend (.env.production)
```bash
VITE_API_URL=https://api.your-domain.com
```

---

## SSL/HTTPS Setup

### Using Nginx Reverse Proxy
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    # Frontend
    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket (Socket.io)
    location /socket.io {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

---

## Performance Optimization

### Frontend
- ✅ Build optimization (Vite)
- ✅ Code splitting (dynamic imports)
- ✅ Asset compression (gzip)
- ✅ Service Worker (PWA, optional)

### Backend
- ✅ Enable compression middleware
- ✅ Use Redis for session storage (optional)
- ✅ Implement rate limiting
- ✅ Enable HTTP/2

---

## Monitoring & Observability

### Health Checks
```bash
# Backend health
curl http://localhost:3001/health

# Response:
{
  "status": "ok",
  "operators": 2,
  "uptime": 3600,
  "forensics": {
    "biometricCount": 1500,
    "eventCount": 45
  }
}
```

### Logging
- PM2 logs: `pm2 logs`
- Docker logs: `docker-compose logs -f`

### Metrics (Optional)
- Integrate Prometheus + Grafana
- Monitor WebSocket connections
- Track handoff latency

---

## Database Migration (Optional - TimeScaleDB)

### Install TimeScaleDB
```bash
docker run -d --name timescaledb \
  -p 5432:5432 \
  -e POSTGRES_PASSWORD=password \
  timescale/timescaledb:latest-pg15
```

### Create Schema
```sql
CREATE TABLE biometric_log (
  time TIMESTAMPTZ NOT NULL,
  operator_id TEXT NOT NULL,
  heart_rate INTEGER,
  stress_index FLOAT,
  gaze_x FLOAT,
  gaze_y FLOAT,
  is_fixated BOOLEAN,
  active_tasks TEXT[]
);

SELECT create_hypertable('biometric_log', 'time');

CREATE TABLE system_event (
  time TIMESTAMPTZ NOT NULL,
  event_type TEXT NOT NULL,
  operator_id TEXT,
  task_id TEXT,
  metadata JSONB
);

SELECT create_hypertable('system_event', 'time');
```

### Update Backend
Replace `ForensicLogger` in-memory storage with PostgreSQL client.

---

## Troubleshooting

### WebSocket Connection Issues
- Check CORS settings
- Verify firewall rules
- Enable WebSocket upgrade headers

### High Memory Usage (Backend)
- Forensic logs are in-memory
- Solution: Export logs periodically or migrate to TimeScaleDB

### WebHID Not Working
- Requires HTTPS in production
- Only supported in Chrome/Edge
- User must grant permission

---

## Security Checklist

- [ ] Enable HTTPS
- [ ] Set up CORS properly
- [ ] Implement rate limiting
- [ ] Use environment variables for secrets
- [ ] Enable CSP headers
- [ ] Regular dependency updates (`npm audit`)
- [ ] Sanitize user inputs

---

## Support

For issues, contact your system administrator or refer to:
- Architecture: `ARCHITECTURE.md`
- Walkthrough: `walkthrough.md`
