CREATE TABLE `saved_artworks` (
	`id` integer PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`creator` text,
	`culture` text,
	`date` text,
	`image_url` text,
	`image_width` integer,
	`image_height` integer,
	`image_bytes` integer,
	`local_image_uri` text,
	`saved_at` integer NOT NULL
);
