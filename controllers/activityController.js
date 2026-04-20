const Activity = require('../models/activity');

// @desc    Iniciar una nueva actividad
// @route   POST /api/activities/start
// @access  Private
const startActivity = async (req, res) => {
  try {
    const { rutaId } = req.body;

    // Verificar si ya hay una actividad en curso
    const actividadEnCurso = await Activity.findOne({
      usuarioId: req.user._id,
      estado: { $in: ['iniciada', 'pausada'] },
    });

    if (actividadEnCurso) {
      return res.status(400).json({
        success: false,
        message: 'Ya tienes una actividad en curso. Finalízala antes de iniciar otra.',
        data: actividadEnCurso,
      });
    }

    const activity = await Activity.create({
      usuarioId: req.user._id,
      rutaId: rutaId || null,
      estado: 'iniciada',
      fecha: new Date(),
    });

    res.status(201).json({ success: true, message: 'Actividad iniciada.', data: activity });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Pausar una actividad
// @route   PUT /api/activities/:id/pause
// @access  Private
const pauseActivity = async (req, res) => {
  try {
    const activity = await Activity.findOne({ _id: req.params.id, usuarioId: req.user._id });

    if (!activity) {
      return res.status(404).json({ success: false, message: 'Actividad no encontrada.' });
    }

    if (activity.estado !== 'iniciada') {
      return res.status(400).json({ success: false, message: 'Solo se puede pausar una actividad iniciada.' });
    }

    activity.estado = 'pausada';
    await activity.save();

    res.status(200).json({ success: true, message: 'Actividad pausada.', data: activity });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Finalizar una actividad y guardar datos
// @route   PUT /api/activities/:id/end
// @access  Private
const endActivity = async (req, res) => {
  try {
    const activity = await Activity.findOne({ _id: req.params.id, usuarioId: req.user._id });

    if (!activity) {
      return res.status(404).json({ success: false, message: 'Actividad no encontrada.' });
    }

    if (activity.estado === 'finalizada') {
      return res.status(400).json({ success: false, message: 'Esta actividad ya fue finalizada.' });
    }

    const { tiempo, distancia, ritmo, calorias, coordenadas } = req.body;

    activity.estado = 'finalizada';
    activity.tiempo = tiempo || activity.tiempo;
    activity.distancia = distancia || activity.distancia;
    activity.ritmo = ritmo || activity.ritmo;
    activity.calorias = calorias || activity.calorias;
    activity.coordenadas = coordenadas || activity.coordenadas;
    activity.fechaFin = new Date();

    await activity.save();
    await activity.populate('rutaId', 'nombre dificultad distancia');

    res.status(200).json({ success: true, message: 'Actividad finalizada y guardada.', data: activity });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Actualizar coordenadas en tiempo real
// @route   PUT /api/activities/:id/location
// @access  Private
const updateLocation = async (req, res) => {
  try {
    const { lat, lng } = req.body;

    if (lat === undefined || lng === undefined) {
      return res.status(400).json({ success: false, message: 'lat y lng son obligatorios.' });
    }

    const activity = await Activity.findOne({
      _id: req.params.id,
      usuarioId: req.user._id,
      estado: 'iniciada',
    });

    if (!activity) {
      return res.status(404).json({ success: false, message: 'Actividad activa no encontrada.' });
    }

    activity.coordenadas.push({ lat, lng, timestamp: new Date() });
    await activity.save();

    res.status(200).json({ success: true, message: 'Ubicación registrada.', totalPuntos: activity.coordenadas.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Historial de actividades del usuario
// @route   GET /api/activities/history
// @access  Private
const getHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const actividades = await Activity.find({ usuarioId: req.user._id, estado: 'finalizada' })
      .populate('rutaId', 'nombre dificultad imagen')
      .sort({ fecha: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Activity.countDocuments({ usuarioId: req.user._id, estado: 'finalizada' });

    res.status(200).json({
      success: true,
      total,
      pagina: parseInt(page),
      totalPaginas: Math.ceil(total / parseInt(limit)),
      data: actividades,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Obtener una actividad por ID
// @route   GET /api/activities/:id
// @access  Private
const getActivityById = async (req, res) => {
  try {
    const activity = await Activity.findOne({ _id: req.params.id, usuarioId: req.user._id }).populate(
      'rutaId',
      'nombre dificultad distancia imagen'
    );

    if (!activity) {
      return res.status(404).json({ success: false, message: 'Actividad no encontrada.' });
    }

    res.status(200).json({ success: true, data: activity });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

module.exports = { startActivity, pauseActivity, endActivity, updateLocation, getHistory, getActivityById };
