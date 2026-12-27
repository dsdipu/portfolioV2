import {integer,text,sqliteTable} from 'drizzle-orm/sqlite-core'
export const versions=sqliteTable('versions',{id:integer('id').primaryKey({autoIncrement:true}),body:text('body').notNull(),stamp:text('stamp').notNull(),live:integer('live').notNull()})
export const admins=sqliteTable('admins',{id:integer('id').primaryKey(),uid:text('uid').notNull()})
