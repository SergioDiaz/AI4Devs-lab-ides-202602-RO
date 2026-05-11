import { Router } from 'express';
import {
  createCandidateHandler,
  getCandidatesListHandler,
  getCandidateSuggestionsHandler,
} from './candidateController';

const router = Router();

router.get('/', getCandidatesListHandler);
router.get('/suggestions', getCandidateSuggestionsHandler);
router.post('/', createCandidateHandler);

export default router;
