# Self-Hosting Guide for AI Marketing Agent

This guide will help you deploy and run AI Marketing Agent on your own infrastructure.

## Prerequisites

- **Node.js** 22.x or higher
- **MySQL** 8.0 or higher (or TiDB/MariaDB compatible)
- **S3-compatible storage** (AWS S3, MinIO, DigitalOcean Spaces, etc.)
- **AI API access** (OpenAI API or compatible LLM service)
- **Domain name** (optional, for production)

## Architecture Overview

```
┌─────────────────┐
│   React SPA     │  ← Frontend (Vite + React)
│  (Port 3000)    │
└────────┬────────┘
         │
┌────────▼────────┐
│  Express Server │  ← Backend (tRPC API)
│  (Port 3000)    │
└────┬───────┬────┘
     │       │
┌────▼───┐ ┌▼────────┐
│ MySQL  │ │   S3    │
│   DB   │ │ Storage │
└────────┘ └─────────┘
```

## Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/ai-marketing-agent.git
cd ai-marketing-agent
```

## Step 2: Install Dependencies

```bash
# Install pnpm if you don't have it
npm install -g pnpm

# Install project dependencies
pnpm install
```

## Step 3: Set Up Database

### Option A: MySQL

1. Install MySQL 8.0+
2. Create a database:

```sql
CREATE DATABASE ai_marketing_agent CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'marketing_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON ai_marketing_agent.* TO 'marketing_user'@'localhost';
FLUSH PRIVILEGES;
```

### Option B: Docker MySQL

```bash
docker run -d \
  --name marketing-mysql \
  -e MYSQL_ROOT_PASSWORD=rootpassword \
  -e MYSQL_DATABASE=ai_marketing_agent \
  -e MYSQL_USER=marketing_user \
  -e MYSQL_PASSWORD=your_secure_password \
  -p 3306:3306 \
  mysql:8.0
```

## Step 4: Set Up S3 Storage

### Option A: AWS S3

1. Create an S3 bucket in AWS Console
2. Create an IAM user with S3 access
3. Note down: Access Key ID, Secret Access Key, Bucket Name, Region

### Option B: MinIO (Self-hosted)

```bash
docker run -d \
  --name marketing-minio \
  -p 9000:9000 \
  -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin \
  -e MINIO_ROOT_PASSWORD=minioadmin123 \
  -v /data/minio:/data \
  minio/minio server /data --console-address ":9001"
```

Create a bucket via MinIO console at http://localhost:9001

## Step 5: Configure Environment Variables

Create a `.env` file in the project root:

```bash
# Database
DATABASE_URL=mysql://marketing_user:your_secure_password@localhost:3306/ai_marketing_agent

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET=your-random-secret-key-here

# S3 Storage
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=ai-marketing-agent
# For MinIO, add:
# AWS_S3_ENDPOINT=http://localhost:9000

# AI Services - OpenAI
OPENAI_API_KEY=sk-your-openai-api-key
# Optional: Use custom base URL for OpenAI-compatible APIs
# OPENAI_BASE_URL=https://api.openai.com/v1

# OAuth (for user authentication)
# Option 1: Use Manus OAuth (requires Manus account)
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://auth.manus.im
VITE_APP_ID=your-manus-app-id

# Option 2: Implement custom OAuth (requires code changes)
# See CUSTOM_AUTH.md for instructions

# Owner Info (first user will be admin)
OWNER_OPEN_ID=admin
OWNER_NAME=Admin User

# Application
VITE_APP_TITLE=AI Marketing Agent
PORT=3000
NODE_ENV=production

# Meta OAuth (optional, for Facebook/Instagram posting)
META_APP_ID=your-meta-app-id
META_APP_SECRET=your-meta-app-secret
META_REDIRECT_URI=https://your-domain.com/api/meta/callback
```

## Step 6: Modify AI Service Configuration

Since you're self-hosting, you need to update the AI service integrations:

### Update LLM Integration

Edit `server/_core/llm.ts`:

```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL, // Optional
});

export async function invokeLLM(params: any) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: params.messages,
    temperature: params.temperature || 0.7,
    ...params,
  });
  return response;
}
```

### Update Image Generation

Edit `server/_core/imageGeneration.ts`:

```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateImage(params: { prompt: string }) {
  const response = await openai.images.generate({
    model: 'dall-e-3',
    prompt: params.prompt,
    size: '1024x1024',
    quality: 'standard',
  });
  
  return {
    url: response.data[0]?.url || '',
  };
}
```

### Update Storage Configuration

Edit `server/storage.ts` to use your S3 credentials:

```typescript
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
  endpoint: process.env.AWS_S3_ENDPOINT, // For MinIO
  forcePathStyle: !!process.env.AWS_S3_ENDPOINT, // Required for MinIO
});

export async function storagePut(
  key: string,
  data: Buffer | Uint8Array | string,
  contentType?: string
) {
  await s3Client.send(
    new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET!,
      Key: key,
      Body: data,
      ContentType: contentType,
    })
  );

  const url = process.env.AWS_S3_ENDPOINT
    ? `${process.env.AWS_S3_ENDPOINT}/${process.env.AWS_S3_BUCKET}/${key}`
    : `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

  return { key, url };
}
```

## Step 7: Run Database Migrations

```bash
pnpm db:push
```

This will create all necessary tables in your database.

## Step 8: Build and Start

### Development Mode

```bash
pnpm dev
```

Access at: http://localhost:3000

### Production Mode

```bash
# Build frontend and backend
pnpm build

# Start production server
pnpm start
```

## Step 9: Set Up Reverse Proxy (Production)

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Enable HTTPS with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## Step 10: Set Up Process Manager (Production)

### Using PM2

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start npm --name "ai-marketing-agent" -- start

# Save PM2 configuration
pm2 save

# Set up PM2 to start on system boot
pm2 startup
```

### Using systemd

Create `/etc/systemd/system/ai-marketing-agent.service`:

```ini
[Unit]
Description=AI Marketing Agent
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/ai-marketing-agent
Environment=NODE_ENV=production
ExecStart=/usr/bin/node dist/index.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Enable and start:

```bash
sudo systemctl enable ai-marketing-agent
sudo systemctl start ai-marketing-agent
```

## Step 11: Set Up Automated Content Generation (Optional)

Create a cron job to generate content automatically:

```bash
crontab -e
```

Add:

```cron
# Generate content twice daily at 9 AM and 9 PM
0 9,21 * * * curl -X POST http://localhost:3000/api/trpc/aiContent.generateScheduled
```

Or create a dedicated script `scripts/auto-generate.sh`:

```bash
#!/bin/bash
cd /var/www/ai-marketing-agent
curl -X POST http://localhost:3000/api/trpc/aiContent.generateScheduled
```

## Monitoring and Maintenance

### View Logs

```bash
# PM2 logs
pm2 logs ai-marketing-agent

# systemd logs
sudo journalctl -u ai-marketing-agent -f
```

### Database Backups

```bash
# Backup
mysqldump -u marketing_user -p ai_marketing_agent > backup_$(date +%Y%m%d).sql

# Restore
mysql -u marketing_user -p ai_marketing_agent < backup_20260130.sql
```

### Update Application

```bash
cd /var/www/ai-marketing-agent
git pull origin main
pnpm install
pnpm db:push
pnpm build
pm2 restart ai-marketing-agent
```

## Troubleshooting

### Database Connection Issues

- Check MySQL is running: `sudo systemctl status mysql`
- Verify credentials in `.env`
- Test connection: `mysql -u marketing_user -p -h localhost ai_marketing_agent`

### S3 Upload Failures

- Verify AWS credentials
- Check bucket permissions (public read access for uploaded images)
- For MinIO, ensure endpoint is accessible

### AI Generation Errors

- Verify OpenAI API key is valid
- Check API quota/billing
- Review error logs for specific error messages

### Port Already in Use

```bash
# Find process using port 3000
sudo lsof -i :3000

# Kill process
sudo kill -9 <PID>
```

## Security Recommendations

1. **Use strong passwords** for database and JWT secret
2. **Enable HTTPS** with valid SSL certificate
3. **Set up firewall** to restrict database access
4. **Regular updates** of dependencies: `pnpm update`
5. **Monitor logs** for suspicious activity
6. **Backup database** regularly
7. **Use environment-specific configs** (don't commit `.env` to git)
8. **Implement rate limiting** for API endpoints
9. **Set up monitoring** (e.g., Prometheus, Grafana)

## Docker Deployment (Alternative)

Create `Dockerfile`:

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

EXPOSE 3000

CMD ["pnpm", "start"]
```

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=mysql://marketing_user:password@db:3306/ai_marketing_agent
      - JWT_SECRET=${JWT_SECRET}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    depends_on:
      - db
      - minio

  db:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=rootpassword
      - MYSQL_DATABASE=ai_marketing_agent
      - MYSQL_USER=marketing_user
      - MYSQL_PASSWORD=password
    volumes:
      - mysql_data:/var/lib/mysql

  minio:
    image: minio/minio
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      - MINIO_ROOT_USER=minioadmin
      - MINIO_ROOT_PASSWORD=minioadmin123
    command: server /data --console-address ":9001"
    volumes:
      - minio_data:/data

volumes:
  mysql_data:
  minio_data:
```

Run:

```bash
docker-compose up -d
```

## Support

For issues or questions:
- Check the main README.md
- Review application logs
- Open an issue on GitHub

## License

MIT
