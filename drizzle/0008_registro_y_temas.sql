CREATE TABLE "articulo_temas" (
	"articulo_id" uuid PRIMARY KEY NOT NULL,
	"temas" text[] DEFAULT '{}' NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "preferencias" (
	"usuario_id" uuid PRIMARY KEY NOT NULL,
	"temas" text[] DEFAULT '{}' NOT NULL,
	"notificar" boolean DEFAULT true NOT NULL,
	"correo_verificado" text
);
--> statement-breakpoint
ALTER TABLE "articulo_temas" ADD CONSTRAINT "articulo_temas_articulo_id_articulos_id_fk" FOREIGN KEY ("articulo_id") REFERENCES "public"."articulos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "preferencias" ADD CONSTRAINT "preferencias_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
INSERT INTO "roles" ("clave", "nombre", "descripcion") VALUES ('lector', 'Lector', 'Recibe avisos de publicaciones sobre sus temas.') ON CONFLICT ("clave") DO NOTHING;
