CREATE TABLE `brand_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`niche` varchar(100) NOT NULL,
	`tone` varchar(50) NOT NULL,
	`audience` text NOT NULL,
	`posting_frequency` int NOT NULL DEFAULT 3,
	`themes` json NOT NULL,
	`include_visuals` boolean NOT NULL DEFAULT true,
	`include_hashtags` boolean NOT NULL DEFAULT true,
	`include_emojis` boolean NOT NULL DEFAULT true,
	`auto_approve` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `brand_settings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `content_ideas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`niche` varchar(100) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`category` varchar(100) NOT NULL,
	`relevance_score` int NOT NULL DEFAULT 50,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `content_ideas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `learning_insights` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`insight_type` varchar(100) NOT NULL,
	`insight_data` json NOT NULL,
	`confidence` int NOT NULL DEFAULT 50,
	`based_on_posts` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `learning_insights_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `meta_accounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`platform` enum('facebook','instagram') NOT NULL,
	`account_id` varchar(255) NOT NULL,
	`account_name` varchar(255) NOT NULL,
	`access_token` text NOT NULL,
	`token_expires_at` timestamp,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `meta_accounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `post_analytics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`post_id` int NOT NULL,
	`likes` int NOT NULL DEFAULT 0,
	`comments` int NOT NULL DEFAULT 0,
	`shares` int NOT NULL DEFAULT 0,
	`reach` int NOT NULL DEFAULT 0,
	`impressions` int NOT NULL DEFAULT 0,
	`engagement_rate` int NOT NULL DEFAULT 0,
	`fetched_at` timestamp NOT NULL DEFAULT (now()),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `post_analytics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `posts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`meta_account_id` int NOT NULL,
	`content` text NOT NULL,
	`image_url` text,
	`image_key` text,
	`hashtags` text,
	`status` enum('pending','approved','rejected','scheduled','published','failed') NOT NULL DEFAULT 'pending',
	`scheduled_for` timestamp NOT NULL,
	`published_at` timestamp,
	`meta_post_id` varchar(255),
	`generation_mode` enum('manual','automated') NOT NULL DEFAULT 'automated',
	`theme` varchar(100),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `posts_id` PRIMARY KEY(`id`)
);
