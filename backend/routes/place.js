import { Router } from "express";
import Place from "../models/place.js";
import checkAuth from "../middlewares/check-auth.js";
import checkAdmin from "../middlewares/check-admin.js";

const router = new Router();

// CGET => collection GET => list resources (tout user connecté)
router.get('', checkAuth, async (req, res) => {
    const places = await Place.findAll({ order: [["name", "ASC"]] });
    res.json(places);
});

// POST => collection => create a resource (admin)
router.post('', checkAuth, checkAdmin, async (req, res) => {
    // On ne prend que les champs prévus (jamais l'id envoyé par le client)
    const { name, address, city } = req.body;

    try {
        const place = await Place.create({ name, address, city });
        res.status(201).json(place);
    } catch (error) {
        if (error.name === "SequelizeValidationError") {
            res.sendStatus(422);
        } else {
            console.error(error.message);
            res.sendStatus(500);
        }
    }
});

// GET => item => get one resource (tout user connecté)
router.get('/:id', checkAuth, async (req, res) => {
    const place = await Place.findByPk(req.params.id);

    if (place) return res.json(place);
    res.sendStatus(404);
});

// PATCH => item => partial update (admin)
router.patch('/:id', checkAuth, checkAdmin, async (req, res) => {
    try {
        const [nbUpdated, [place]] = await Place.update(req.body, {
            where: { id: req.params.id },
            fields: ["name", "address", "city"],
            returning: true
        });
        if (nbUpdated) return res.json(place);
        res.sendStatus(404);
    } catch (error) {
        if (error.name === "SequelizeValidationError") {
            res.sendStatus(422);
        } else {
            console.error(error.message);
            res.sendStatus(500);
        }
    }
});

// DELETE => item => delete a resource (admin)
router.delete('/:id', checkAuth, checkAdmin, async (req, res) => {
    const nbDeleted = await Place.destroy({
        where: { id: req.params.id }
    });

    if (nbDeleted) return res.sendStatus(204);
    res.sendStatus(404);
});

export default router;
