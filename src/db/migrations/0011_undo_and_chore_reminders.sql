ALTER TABLE `settings` ADD `chore_reminders` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `task_events` ADD `previous_due_day` text;