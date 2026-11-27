import {pgTable, text, integer, timestamp} from "drizzle-orm/pg-core";
import { relations} from "drizzle-orm";
import { users } from "./users";
import { courses } from "./courses";
import { unique } from "next/dist/build/utils";

//Defines the "lessons" tables, storing lesson details
//Like title, content, video URL, order and course association.
export const lessons=pgTable("lessons",{
    id:text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
    title:text("title").notNull(),
    content:text("content").notNull(),
    videoUrl:text("video_url"),//Add this field for YouTube URLs
    order:integer("order").notNull(),
    courseId:text("course_id")
    .notNull()
    .references(()=>courses.id,{onDelete:"cascade"}),
    createdAt:timestamp("created_at").defaultNow().notNull(),
},
(table)=>{
    return{
        uniqueProgress: uniqueIndex("unique_progress_idx").on(
            table.userId,
            table.lessonId
        ),
    };
    }
);
//Sets up the relations:a progress records links to one user and one lesson.
export const progressRelations=relations(progress,({one})=>({
    user:one(users,{
        fields:[progress.userId]
        references:[lessons.id],
    })
    lesson:one(lessons,{
        fields:[progress.lessonId],
        references:[lessons.id],
    })
}));