CREATE TABLE `account` (
	`id` integer PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`token` text NOT NULL,
	`display_name` text NOT NULL,
	`recovery_code` text
);
--> statement-breakpoint
ALTER TABLE `settings` ADD `share_task_titles` integer DEFAULT false NOT NULL;