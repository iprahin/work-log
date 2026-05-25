import { integer, numeric, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  role: text('role').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const workTypes = pgTable(
  'work_types',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    defaultUnit: text('default_unit').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    nameIdx: uniqueIndex('work_types_name_idx').on(table.name),
  }),
);

export const workLogs = pgTable('work_logs', {
  id: serial('id').primaryKey(),
  workDate: text('work_date').notNull(),
  workTypeId: integer('work_type_id')
    .notNull()
    .references(() => workTypes.id, { onDelete: 'restrict' }),
  quantity: numeric('quantity', { precision: 12, scale: 2 }).notNull(),
  unit: text('unit').notNull(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  comment: text('comment'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const workLogsRelations = relations(workLogs, ({ one }) => ({
  workType: one(workTypes, {
    fields: [workLogs.workTypeId],
    references: [workTypes.id],
  }),
  user: one(users, {
    fields: [workLogs.userId],
    references: [users.id],
  }),
}));
