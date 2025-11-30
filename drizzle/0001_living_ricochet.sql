CREATE TABLE `lists` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`color` varchar(50) DEFAULT '#8B5CF6',
	`order` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `lists_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`theme` enum('light','dark') NOT NULL DEFAULT 'dark',
	`timerWork` int NOT NULL DEFAULT 25,
	`timerBreak` int NOT NULL DEFAULT 5,
	`notifications` boolean NOT NULL DEFAULT true,
	`sounds` boolean NOT NULL DEFAULT true,
	`fontPreference` varchar(50) DEFAULT 'default',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `settings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subtasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`taskId` int NOT NULL,
	`title` varchar(500) NOT NULL,
	`completed` boolean NOT NULL DEFAULT false,
	`order` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subtasks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`listId` int,
	`title` varchar(500) NOT NULL,
	`description` text,
	`notes` text,
	`dueDate` timestamp,
	`estimatedTime` int,
	`actualTime` int DEFAULT 0,
	`priority` enum('low','medium','high','urgent') DEFAULT 'medium',
	`status` enum('active','completed','archived') NOT NULL DEFAULT 'active',
	`recurringPattern` varchar(100),
	`tags` text,
	`order` int NOT NULL DEFAULT 0,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tasks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `timeSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`taskId` int,
	`userId` int NOT NULL,
	`startTime` timestamp NOT NULL,
	`endTime` timestamp,
	`duration` int DEFAULT 0,
	`sessionType` enum('pomodoro','break','manual') NOT NULL DEFAULT 'pomodoro',
	`completed` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `timeSessions_id` PRIMARY KEY(`id`)
);
