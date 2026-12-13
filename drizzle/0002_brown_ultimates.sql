ALTER TABLE `saved_artworks` ADD `details_saved` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `saved_artworks` ADD `type` text;--> statement-breakpoint
ALTER TABLE `saved_artworks` ADD `technique` text;--> statement-breakpoint
ALTER TABLE `saved_artworks` ADD `department` text;--> statement-breakpoint
ALTER TABLE `saved_artworks` ADD `measurements` text;--> statement-breakpoint
ALTER TABLE `saved_artworks` ADD `location` text;--> statement-breakpoint
ALTER TABLE `saved_artworks` ADD `credit_line` text;--> statement-breakpoint
ALTER TABLE `saved_artworks` ADD `description` text;--> statement-breakpoint
ALTER TABLE `saved_artworks` ADD `web_url` text;--> statement-breakpoint
ALTER TABLE `saved_artworks` ADD `accession_number` text;