import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { EciCategory } from '@prisma/client';
import { ExpenseService } from './expense.service';
import { sendSuccess, sendCreated } from '../../utils/response';

const EciCategoryEnum = z.nativeEnum(EciCategory);

const CreateExpenseSchema = z.object({
  date: z.coerce.date(),
  category: EciCategoryEnum,
  vendor: z.string().min(1).max(200),
  amount: z.number().int().positive(),
  description: z.string().max(500).optional(),
  eventId: z.string().uuid().optional(),
  invoiceUrl: z.string().url().optional(),
});

const UpdateExpenseSchema = CreateExpenseSchema.partial();

const ListExpensesSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  category: EciCategoryEnum.optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
});

export const ExpenseController = {
  async listExpenses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = ListExpensesSchema.parse(req.query);
      const result = await ExpenseService.listExpenses(req.tenantId!, query);
      sendSuccess(res, result.items, 200, result.meta);
    } catch (err) { next(err); }
  },

  async createExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = CreateExpenseSchema.parse(req.body);
      const expense = await ExpenseService.createExpense(req.tenantId!, req.user!.sub, dto);
      sendCreated(res, expense);
    } catch (err) { next(err); }
  },

  async updateExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = UpdateExpenseSchema.parse(req.body);
      const expense = await ExpenseService.updateExpense(req.params.id!, req.tenantId!, dto);
      sendSuccess(res, expense);
    } catch (err) { next(err); }
  },

  async lockExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await ExpenseService.lockExpense(req.params.id!, req.tenantId!);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  },

  async summary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await ExpenseService.summary(req.tenantId!);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  },

  async generateForm26a(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await ExpenseService.generateForm26a(req.tenantId!, req.user!.sub);
      sendCreated(res, result);
    } catch (err) { next(err); }
  },
};
