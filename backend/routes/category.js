import { Router } from "express";
import Category from "../models/category.js";
import checkAuth from "../middlewares/check-auth.js";
import checkAdmin from "../middlewares/check-admin.js";

const router = new Router();

// Erreurs qui viennent de données invalides envoyées par le client => 422
const validationErrors = ["SequelizeValidationError", "SequelizeUniqueConstraintError"];

// CGET => collection GET => list resources (tout user connecté)
router.get('', checkAuth, async (req, res) => {
    const categories = await Category.findAll({ order: [["name", "ASC"]] });
    res.json(categories);
});

// POST => collection => create a resource (admin)
router.post('', checkAuth, checkAdmin, async (req, res) => {
    try {
        const category = await Category.create({ name: req.body.name });
        res.status(201).json(category);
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
    const category = await Category.findByPk(req.params.id);

    if (category) return res.json(category);
    res.sendStatus(404);
});

// PATCH => item => partial update (admin)
router.patch('/:id', checkAuth, checkAdmin, async (req, res) => {
    try {
        const [nbUpdated, [category]] = await Category.update(req.body, {
            where: { id: req.params.id },
            fields: ["name"],
            returning: true
        });
        if (nbUpdated) return res.json(category);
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
    const nbDeleted = await Category.destroy({
        where: { id: req.params.id }
    });

    if (nbDeleted) return res.sendStatus(204);
    res.sendStatus(404);
});

export default router;
