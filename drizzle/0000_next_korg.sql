CREATE TABLE `last_search` (
	`id` integer PRIMARY KEY NOT NULL,
	`query` text NOT NULL,
	`total` integer NOT NULL,
	`items` text NOT NULL,
	`saved_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`high_contrast` integer DEFAULT false NOT NULL,
	`data_saver` integer DEFAULT false NOT NULL,
	`updated_at` integer NOT NULL
);
