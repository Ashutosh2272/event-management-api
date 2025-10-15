const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');

router.post('/', eventController.createEvent);
router.get('/upcoming', eventController.upcomingEvents);
router.get('/:id', eventController.getEventDetails);
router.post('/:id/register', eventController.registerUser);
router.delete('/:id/cancel', eventController.cancelRegistration);
router.get('/:id/stats', eventController.eventStats);

module.exports = router;
