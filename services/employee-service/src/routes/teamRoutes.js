const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teamController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { teamSchema, idParamSchema, teamQuerySchema } = require('../validations/employeeValidation');

router.use(authenticate);

router.get('/', validate(teamQuerySchema, 'query'), teamController.getTeams);
router.get('/:id', validate(idParamSchema, 'params'), teamController.getTeamById);
router.post('/', authorize('ADMIN', 'HR'), validate(teamSchema), teamController.createTeam);
router.put(
  '/:id',
  authorize('ADMIN', 'HR'),
  validate(idParamSchema, 'params'),
  validate(teamSchema),
  teamController.updateTeam
);
router.delete('/:id', authorize('ADMIN', 'HR'), validate(idParamSchema, 'params'), teamController.deleteTeam);

module.exports = router;
