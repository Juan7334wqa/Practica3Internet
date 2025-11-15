import { Router } from "express";
import { AuthRequest, verifyToken } from "../middleware/verifyToken";
import { getDb } from "../mongo";
import { ObjectId } from "mongodb";
import { Comic } from "../types";

const router = Router();

const comicsCollection = () =>getDb().collection<Comic>("comics");

// GET /comics → listar comics del usuario
router.get("/", verifyToken, async (req: AuthRequest, res) => {
    try {
        const user = req.user as { id: string };
        const comics = await comicsCollection()
            .find({ userId: user.id })
            .toArray();

        res.json(comics);
    } catch (err) {
        res.status(500).json({ message: "Error obteniendo comics", error: err });
    }
});

// POST /comics → crear un comic
router.post("/", verifyToken, async (req: AuthRequest, res) => {
    try {
        const { title, author, year, publisher } = req.body;
        const user = req.user as { id: string };

        if (!title || !author || !year) {
            return res.status(400).json({ message: "Faltan campos obligatorios" });
        }

        const nuevoComic: Comic = {
            title,
            author,
            year,
            publisher,
            userId: user.id
        };

        await comicsCollection().insertOne(nuevoComic);

        res.status(201).json({ message: "Comic creado correctamente" });
    } catch (err) {
        res.status(500).json({ message: "Error creando comic", error: err });
    }
});

// PUT /comics/:id → actualizar comic del usuario
router.put("/:id", verifyToken, async (req: AuthRequest, res) => {
    try {
        const comicId = req.params.id;
        const user = req.user as { id: string };

        const comic = await comicsCollection().findOne({
            _id: new ObjectId(comicId),
            userId: user.id
        });

        if (!comic) {
            return res.status(404).json({ message: "Comic no encontrado o no pertenece al usuario" });
        }

        const updates = req.body;

        await comicsCollection().updateOne(
            { _id: new ObjectId(comicId) },
            { $set: updates }
        );

        res.json({ message: "Comic actualizado" });
    } catch (err) {
        res.status(500).json({ message: "Error actualizando comic", error: err });
    }
});

// DELETE /comics/:id → eliminar comic del usuario
router.delete("/:id", verifyToken, async (req: AuthRequest, res) => {
    try {
        const comicId = req.params.id;
        const user = req.user as { id: string };

        const deleted = await comicsCollection().deleteOne({
            _id: new ObjectId(comicId),
            userId: user.id
        });

        if (deleted.deletedCount === 0) {
            return res.status(404).json({ message: "Comic no encontrado o no pertenece al usuario" });
        }

        res.json({ message: "Comic eliminado" });
    } catch (err) {
        res.status(500).json({ message: "Error eliminando comic", error: err });
    }
});

export default router;
