ALTER TABLE `settings` ADD `onboarded` integer DEFAULT false NOT NULL;
--> statement-breakpoint
UPDATE `settings` SET `onboarded` = true WHERE EXISTS (SELECT 1 FROM `tasks`);
