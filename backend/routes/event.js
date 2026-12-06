import { Router } from "express";
import Event from "../models/event.js";
import Category from "../models/category.js";
import Place from "../models/place.js";
import Registration from "../models/registration.js";
import checkAuth from "../middlewares/check-auth.js";
import checkAdmin from "../middlewares/check-admin.js";

const router = new Router();

// Champs qu'un admin a le droit d'envoyer (jamais id, createdAt...)
const fields = ["title", "description", "startAt", "capacity", "categoryId", "placeId"];

// Erreurs qui viennent de données invalides envoyées par le client => 422
// (ForeignKeyConstraintError = categoryId ou placeId qui n'existe pas)
const validationErrors = ["SequelizeValidationError", "SequelizeForeignKeyConstraintError"];

// CGET => collection GET => list resources (tout user connecté)
// ex : /api/events?categoryId=1&sort=-startAt&page=1&itemsPerPage=10
router.get('', checkAuth, async (req, res) => {
    const { page, itemsPerPage, sort, ...filters } = req.query;
    const othersParams = {};

    if (page) {
        othersParams.limit = Number(itemsPerPage) || 10;
        othersParams.offset = (Number(page) - 1) * othersParams.limit;
    }
    if (sort) {
        const direction = sort[0] === "-" ? "DESC" : "ASC";
        const key = sort[0] === "-" ? sort.slice(1) : sort;
        othersParams.order = [[key, direction]];
    }

    const events = await Event.findAll({
        where: filters,
        // include => renvoie aussi la catégorie et le lieu de chaque événement
        include: [Category, Place],
        ...othersParams
    });

    // nombre d'inscrits pour afficher les places restantes
    for (const event of events) {
        const nbRegistrations = await Registration.count({ where: { eventId: event.id } });
        event.setDataValue("nbRegistrations", nbRegistrations);
    }

    res.json(events);
});

// POST => collection => create a resource (admin)
router.post('', checkAuth, checkAdmin, async (req, res) => {
    try {
        const event = await Event.create(req.body, { fields });
        res.status(201).json(event);
    } catch (error) {
        if (validationErrors.includes(error.name)) {
            res.sendStatus(422);
        } else {
            console.error(error.message);
            res.sendStatus(500);
        }
    }
});

// GET => item => get one resource (tout user connecté)
router.get('/:id', checkAuth, async (req, res) => {
    const event = await Event.findByPk(req.params.id, {
        include: [Category, Place]
    });

    if (event) return res.json(event);
    res.sendStatus(404);
});

// PATCH => item => partial update (admin)
router.patch('/:id', checkAuth, checkAdmin, async (req, res) => {
    try {
        const [nbUpdated, [event]] = await Event.update(req.body, {
            where: { id: req.params.id },
            fields,
            returning: true
        });
        if (nbUpdated) return res.json(event);
        res.sendStatus(404);
    } catch (error) {
        if (validationErrors.includes(error.name)) {
            res.sendStatus(422);
        } else {
            console.error(error.message);
            res.sendStatus(500);
        }
    }
});

// DELETE => item => delete a resource (admin)
router.delete('/:id', checkAuth, checkAdmin, async (req, res) => {
    const nbDeleted = await Event.destroy({
        where: { id: req.params.id }
    });

    if (nbDeleted) return res.sendStatus(204);
    res.sendStatus(404);
});

export default router;
