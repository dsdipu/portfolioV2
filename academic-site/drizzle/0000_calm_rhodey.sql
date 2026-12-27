CREATE TABLE `admins` (
	`id` integer PRIMARY KEY NOT NULL,
	`uid` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `versions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`body` text NOT NULL,
	`stamp` text NOT NULL,
	`live` integer NOT NULL
);
