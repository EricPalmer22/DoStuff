ALTER TABLE `task_events` ADD `effort` text DEFAULT 'small' NOT NULL;
--> statement-breakpoint
UPDATE `task_events` SET `effort` = (SELECT `effort` FROM `tasks` WHERE `tasks`.`id` = `task_events`.`task_id`);
