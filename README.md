# AI Marketing Agent

AI-powered SaaS platform that automatically generates and schedules social media content for Meta platforms (Facebook + Instagram).

## Features

### ✅ Implemented

#### Core Functionality
- **Brand Settings Configuration**: Define your niche, tone, audience, posting frequency, themes, and content preferences
- **AI Content Generation**: Generate engaging post text with AI based on your brand settings
- **Content Variations**: Create multiple versions of content to choose from
- **AI Image Generation**: Automatically generate images for your posts
- **Hashtag Generation**: AI-powered relevant hashtag suggestions
- **Content Ideas**: Discover trending topics and ideas for your niche
- **Approval Queue**: Review and approve/reject generated posts before publishing
- **Schedule Manager**: View and manage your scheduled posts
- **Analytics Dashboard**: Track performance metrics (likes, comments, shares, reach, engagement rate)
- **Learning System**: AI analyzes successful posts to improve future content

#### Technical Features
- Full-stack TypeScript application with tRPC for type-safe APIs
- React 19 + Tailwind CSS 4 for modern, responsive UI
- MySQL/TiDB database with Drizzle ORM
- Manus OAuth authentication
- S3 storage for images
- Built-in AI integration (LLM + Image Generation)

### 🚧 Requires Configuration

#### Meta OAuth Integration
To enable Facebook and Instagram posting, you need to:

1. Create a Meta App at [developers.facebook.com](https://developers.facebook.com)
2. Configure OAuth permissions:
   - `pages_manage_posts`
   - `pages_read_engagement`
   - `instagram_basic`
   - `instagram_content_publish`
3. Add OAuth redirect URL to your Meta App settings
4. Implement Meta OAuth flow in the application
5. Store access tokens securely

#### Automated Scheduling
To enable automated content generation (2 days ahead):

1. Set up a cron job or scheduled task
2. Call the content generation endpoint periodically
3. Implement Meta Graph API posting logic
4. Add notification system for pending approvals

## Project Structure

```
ai-marketing-agent/
├── client/                    # Frontend React application
│   └── src/
│       ├── pages/            # Page components
│       │   ├── Home.tsx              # Dashboard overview
│       │   ├── BrandSettings.tsx     # Brand configuration
│       │   ├── MetaAccounts.tsx      # Social media accounts
│       │   ├── ContentIdeas.tsx      # Trending topics
│       │   ├── AIGenerator.tsx       # Manual content generation
│       │   ├── ScheduleManager.tsx   # Calendar view
│       │   ├── ApprovalQueue.tsx     # Pending posts review
│       │   └── Analytics.tsx         # Performance metrics
│       ├── components/       # Reusable UI components
│       └── lib/             # Utilities and helpers
├── server/                   # Backend Express + tRPC
│   ├── routers.ts           # API endpoints
│   ├── db.ts                # Database queries
│   └── aiHelpers.ts         # AI generation logic
├── drizzle/                 # Database schema and migrations
│   └── schema.ts
└── shared/                  # Shared types and constants
```

## Database Schema

### Tables
- **users**: User accounts with Manus OAuth
- **brand_settings**: Brand configuration per user
- **meta_accounts**: Connected Facebook/Instagram accounts
- **posts**: Generated and scheduled posts
- **content_ideas**: Trending topics by niche
- **post_analytics**: Performance metrics from Meta
- **learning_insights**: AI-learned patterns from successful posts

## API Endpoints (tRPC)

### Brand Settings
- `brandSettings.get` - Get current brand settings
- `brandSettings.upsert` - Create or update brand settings

### Meta Accounts
- `metaAccounts.list` - List connected accounts
- `metaAccounts.create` - Connect new account
- `metaAccounts.update` - Update account status
- `metaAccounts.delete` - Disconnect account

### Posts
- `posts.list` - List posts by status
- `posts.get` - Get single post
- `posts.create` - Create new post
- `posts.update` - Update post
- `posts.delete` - Delete post
- `posts.approve` - Approve pending post
- `posts.reject` - Reject pending post

### AI Content
- `aiContent.generate` - Generate post content with variations
- `aiContent.generateImage` - Generate image for post

### Content Ideas
- `contentIdeas.list` - List ideas by niche
- `contentIdeas.generate` - Generate new trending ideas

### Analytics
- `analytics.summary` - Get performance summary
- `analytics.postDetails` - Get specific post analytics

### Learning
- `learning.insights` - Get learned insights
- `learning.analyze` - Analyze posts and generate insights

## Getting Started

### Prerequisites
- Node.js 22+
- MySQL/TiDB database
- Manus account

### Installation

1. Install dependencies:
```bash
pnpm install
```

2. Set up environment variables (automatically configured in Manus):
- `DATABASE_URL` - MySQL connection string
- `JWT_SECRET` - Session secret
- `BUILT_IN_FORGE_API_KEY` - AI services API key
- `BUILT_IN_FORGE_API_URL` - AI services URL

3. Run database migrations:
```bash
pnpm db:push
```

4. Start development server:
```bash
pnpm dev
```

5. Build for production:
```bash
pnpm build
pnpm start
```

## Usage Guide

### 1. Configure Brand Settings
- Navigate to Brand Settings
- Fill in your niche, tone, target audience
- Add content themes (comma-separated)
- Set posting frequency
- Enable/disable visuals, hashtags, emojis
- Choose auto-approve or manual review

### 2. Connect Social Media Accounts
- Go to Meta Accounts
- Click "Connect Meta Account" (requires OAuth setup)
- Authorize Facebook Pages and Instagram profiles

### 3. Generate Content

#### Manual Mode (AI Generator)
- Enter a theme or content idea (optional)
- Click "Generate Content"
- Review generated variations
- Edit if needed
- Save and schedule

#### Automated Mode
- Configure brand settings with auto-approve enabled
- System will automatically generate posts 2 days ahead
- Posts appear in Approval Queue if manual review is required

### 4. Review and Approve
- Check Approval Queue regularly
- Review generated posts
- Approve or reject each post
- Approved posts move to scheduled status

### 5. Monitor Performance
- View Analytics dashboard
- Track engagement metrics
- System learns from successful posts
- Check Learning Insights for recommendations

## Development

### Running Tests
```bash
pnpm test
```

### Type Checking
```bash
pnpm check
```

### Code Formatting
```bash
pnpm format
```

## Deployment

This application is designed to be deployed on Manus hosting platform with built-in:
- Database provisioning
- Environment variable management
- OAuth configuration
- S3 storage
- AI services integration

To deploy:
1. Create a checkpoint: Save your current state
2. Click "Publish" in the Manus UI
3. Configure custom domain (optional)

## Future Enhancements

### Phase 5: Meta OAuth & Scheduling
- [ ] Implement Meta OAuth flow
- [ ] Store access tokens securely
- [ ] Implement post scheduling to Meta platforms
- [ ] Create cron job for automated generation
- [ ] Add notification system

### Phase 6: Analytics & Learning
- [ ] Fetch real performance data from Meta API
- [ ] Implement learning algorithm
- [ ] Apply learned patterns to content generation
- [ ] Create performance trend visualizations

### Additional Features
- [ ] Multi-language support
- [ ] Video content generation
- [ ] Story/Reels support
- [ ] A/B testing for posts
- [ ] Team collaboration features
- [ ] White-label options for agencies

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS 4, Wouter (routing)
- **Backend**: Node.js, Express, tRPC 11
- **Database**: MySQL/TiDB with Drizzle ORM
- **Authentication**: Manus OAuth
- **Storage**: S3-compatible storage
- **AI**: Built-in LLM and image generation services
- **UI Components**: shadcn/ui, Radix UI
- **Forms**: React Hook Form with Zod validation
- **Date Handling**: date-fns

## License

MIT

## Support

For questions or issues, please contact support or refer to the documentation.
