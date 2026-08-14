CREATE TABLE "users" (
	"id" serial PRIMARY KEY,
	"email" varchar(150) NOT NULL UNIQUE,
	"password" varchar(150) NOT NULL,
	"created_at" timestamp DEFAULT now()
);
