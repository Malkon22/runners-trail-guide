const express = require('express');
const router = express.Router();
const {
  startActivity,
  pauseActivity,
  endActivity,
  updateLocation,
  getHistory,
  getActivityById,
} = require('../controllers/activityController');
const { protect } = require('../middleware/auth');

// Todas las rutas de actividades requieren autenticación
router.use(protect);

router.post('/start', startActivity);
router.get('/history', getHistory);
router.get('/:id', getActivityById);
router.put('/:id/pause', pauseActivity);
router.put('/:id/end', endActivity);
router.put('/:id/location', updateLocation);

module.exports = router;
