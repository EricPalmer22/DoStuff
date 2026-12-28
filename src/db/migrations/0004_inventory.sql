CREATE TABLE `inventory` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`item_id` text NOT NULL,
	`price_paid` integer NOT NULL,
	`acquired_day` text NOT NULL,
	`x` real,
	`y` real
);
