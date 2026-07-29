import { boolean, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const attendees = pgTable('attendees', {
  id: serial().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  paymentMethod: text('payment_method').notNull(),
  confirmed: boolean().notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const guestbookMessages = pgTable('guestbook_messages', {
  id: serial().primaryKey(),
  author: text().notNull(),
  message: text().notNull(),
  approved: boolean().notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
