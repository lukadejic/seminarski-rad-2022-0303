CREATE UNIQUE INDEX "product_offers_supplier_code_idx" ON "product_offers" USING btree ("supplier_id","code");--> statement-breakpoint
ALTER TABLE "product_offers" ADD CONSTRAINT "product_offers_price_check" CHECK ("product_offers"."price" >= 0);--> statement-breakpoint
ALTER TABLE "product_offers" ADD CONSTRAINT "product_offers_dimensions_check" CHECK ("product_offers"."width" > 0 AND "product_offers"."height" > 0 AND "product_offers"."depth" > 0);--> statement-breakpoint
ALTER TABLE "containers" ADD CONSTRAINT "containers_dimensions_check" CHECK ("containers"."max_width" > 0 AND "containers"."max_height" > 0 AND "containers"."max_depth" > 0);--> statement-breakpoint
ALTER TABLE "container_offers" ADD CONSTRAINT "container_offers_quantity_check" CHECK ("container_offers"."quantity" > 0);