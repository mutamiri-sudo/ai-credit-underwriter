import { Router } from 'express';
import { analyze } from '../controllers/creditController.js';

export const creditRouter = Router();
creditRouter.post('/analyze', analyze);
