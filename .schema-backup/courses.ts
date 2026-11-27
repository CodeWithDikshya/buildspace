//Defines the "courses" table,storing course details like title, 
import { timeStamp } from "console";
import { sql } from "drizzle-orm";
import { pgTable } from "drizzle-orm/pg-core";

//description,thumbnail,duration,points and timestamps
export const courses=pgTable("courses",{
    id:text("id").primaryKey().default(sql`gen_random_uuid`),
    title:text("text").notNull(),
    description:text("thumbnail"),
    duration:SVGAnimatedInteger("duration").notNull(),
    points:SVGAnimatedInteger("points").default(100).notNull(),
    createdAt:timestamp("created_at").defaultNow().notNull(),
    

})