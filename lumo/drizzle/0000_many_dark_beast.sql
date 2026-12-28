CREATE TABLE `blocks` (
	`key` text PRIMARY KEY NOT NULL,
	`uid` text,
	`other` text
);
--> statement-breakpoint
CREATE TABLE `calls` (
	`id` text PRIMARY KEY NOT NULL,
	`sender` text,
	`recipient` text,
	`offer` text,
	`answer` text,
	`video` integer,
	`time` integer
);
--> statement-breakpoint
CREATE TABLE `gifts` (
	`id` text PRIMARY KEY NOT NULL,
	`uid` text,
	`sender` text,
	`item` integer,
	`time` integer
);
--> statement-breakpoint
CREATE TABLE `members` (
	`key` text PRIMARY KEY NOT NULL,
	`uid` text,
	`room` text,
	`seen` integer
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`room` text,
	`uid` text,
	`body` text,
	`file` text,
	`kind` text,
	`time` integer
);
--> statement-breakpoint
CREATE TABLE `reactions` (
	`key` text PRIMARY KEY NOT NULL,
	`mid` integer,
	`uid` text,
	`emoji` text
);
--> statement-breakpoint
CREATE TABLE `rooms` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text,
	`title` text,
	`owner` text
);
--> statement-breakpoint
CREATE TABLE `stories` (
	`id` text PRIMARY KEY NOT NULL,
	`uid` text,
	`body` text,
	`file` text,
	`time` integer
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`auth` text,
	`nick` text,
	`name` text,
	`bio` text,
	`avatar` text,
	`seen` integer,
	`plus` integer,
	`badge` integer,
	`emoji` text,
	`stars` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_auth_unique` ON `users` (`auth`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_nick_unique` ON `users` (`nick`);