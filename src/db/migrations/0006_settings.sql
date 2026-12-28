CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`morning_reminder` integer DEFAULT false NOT NULL,
	`morning_minutes` integer DEFAULT 480 NOT NULL,
	`evening_reminder` integer DEFAULT false NOT NULL,
	`evening_minutes` integer DEFAULT 1200 NOT NULL
);
--> statement-breakpoint
INSERT INTO `settings` (`id`) VALUES (1);
