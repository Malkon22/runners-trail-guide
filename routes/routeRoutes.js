const express = require('express');
const router = express.Router();
const {
  createTrail,
  getAllTrails,
  getTrailById,
  updateTrail,
  deleteTrail,
  rateTrail,
  toggleFavorite,
  getFavorites,
} = require('../controllers/routeController');
const { protect } = require('../middleware/auth');

// Rutas públicas
router.get('/', getAllTrails);
router.get('/favorites', protect, getFavorites);
router.get('/:id', getTrailById);

// Rutas protegidas
router.post('/', protect, createTrail);
router.put('/:id', protect, updateTrail);
router.delete('/:id', protect, deleteTrail);
router.post('/:id/rate', protect, rateTrail);
router.post('/:id/favorite', protect, toggleFavorite);

module.exports = router;
