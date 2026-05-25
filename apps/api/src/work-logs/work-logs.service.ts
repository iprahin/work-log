import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, desc, eq, gte, lte, sql } from 'drizzle-orm';
import { db } from '../db/db';
import { users, workLogs, workTypes } from '../db/schema';
import { CreateWorkLogDto, UpdateWorkLogDto } from './dto';

type ListParams = {
  dateFrom?: string;
  dateTo?: string;
  sort?: 'asc' | 'desc';
};

@Injectable()
export class WorkLogsService {
  getWorkTypes() {
    return db.select().from(workTypes).orderBy(asc(workTypes.name));
  }

  getUsers() {
    return db.select().from(users).orderBy(asc(users.fullName));
  }

  async getWorkLogs(params: ListParams) {
    const filters = [];

    if (params.dateFrom) filters.push(gte(workLogs.workDate, params.dateFrom));
    if (params.dateTo) filters.push(lte(workLogs.workDate, params.dateTo));

    const where = filters.length ? and(...filters) : undefined;
    const order = params.sort === 'asc' ? asc(workLogs.workDate) : desc(workLogs.workDate);

    return db
      .select({
        id: workLogs.id,
        workDate: workLogs.workDate,
        workTypeId: workLogs.workTypeId,
        workTypeName: workTypes.name,
        quantity: workLogs.quantity,
        unit: workLogs.unit,
        userId: workLogs.userId,
        userFullName: users.fullName,
        userRole: users.role,
        comment: workLogs.comment,
        createdAt: workLogs.createdAt,
        updatedAt: workLogs.updatedAt,
      })
      .from(workLogs)
      .innerJoin(workTypes, eq(workLogs.workTypeId, workTypes.id))
      .innerJoin(users, eq(workLogs.userId, users.id))
      .where(where)
      .orderBy(order, desc(workLogs.id));
  }

  async createWorkLog(dto: CreateWorkLogDto) {
    await this.ensureRefsExist(dto.workTypeId, dto.userId);

    const [created] = await db
      .insert(workLogs)
      .values({
        workDate: dto.workDate,
        workTypeId: dto.workTypeId,
        quantity: String(dto.quantity),
        unit: dto.unit.trim(),
        userId: dto.userId,
        comment: dto.comment?.trim() || null,
      })
      .returning();

    return created;
  }

  async updateWorkLog(id: number, dto: UpdateWorkLogDto) {
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('Invalid work log id');
    }

    const existing = await db.select().from(workLogs).where(eq(workLogs.id, id)).limit(1);
    if (!existing.length) throw new NotFoundException('Work log not found');

    await this.ensureRefsExist(dto.workTypeId, dto.userId);

    const [updated] = await db
      .update(workLogs)
      .set({
        ...(dto.workDate ? { workDate: dto.workDate } : {}),
        ...(dto.workTypeId ? { workTypeId: dto.workTypeId } : {}),
        ...(dto.quantity ? { quantity: String(dto.quantity) } : {}),
        ...(dto.unit ? { unit: dto.unit.trim() } : {}),
        ...(dto.userId ? { userId: dto.userId } : {}),
        ...(dto.comment !== undefined ? { comment: dto.comment.trim() || null } : {}),
        updatedAt: sql`NOW()`,
      })
      .where(eq(workLogs.id, id))
      .returning();

    return updated;
  }

  async deleteWorkLog(id: number) {
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('Invalid work log id');
    }

    const deleted = await db.delete(workLogs).where(eq(workLogs.id, id)).returning({ id: workLogs.id });
    if (!deleted.length) throw new NotFoundException('Work log not found');

    return { ok: true };
  }

  private async ensureRefsExist(workTypeId?: number, userId?: number) {
    if (workTypeId) {
      const type = await db.select({ id: workTypes.id }).from(workTypes).where(eq(workTypes.id, workTypeId)).limit(1);
      if (!type.length) throw new BadRequestException('Work type not found');
    }

    if (userId) {
      const user = await db.select({ id: users.id }).from(users).where(eq(users.id, userId)).limit(1);
      if (!user.length) throw new BadRequestException('User not found');
    }
  }
}
