CREATE TABLE IF NOT EXISTS `sessions` (
	`code` text PRIMARY KEY NOT NULL,
	`a` text NOT NULL,
	`b` text,
	`at` integer NOT NULL,
	`host` text NOT NULL,
	`guest` text,
	`kind` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `scores` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`points` integer NOT NULL,
	`goals` integer NOT NULL
);
