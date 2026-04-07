
import express from "express";
import pool from "../config/config.js";
import {
  filtrarjoyas,
  ObtenerTodasJoyas,
  Obtenerjoyaslimitadas,
  prepararHATEOAS,
} from "../controllers/controllers.js";

const router = express.Router();

/* ===================== RUTA DEBUG ===================== */
router.get("/debug", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM inventario");
    res.json(result.rows);
  } catch (err) {
    console.error("ERROR DEBUG:", err);
    res.status(500).json({
      error: err.message,
      stack: err.stack,
    });
  }
});

/* ===================== GET /joyas ===================== */
router.get("/joyas", async (req, res) => {
  try {
    const { limits = 10, page = 1, order_by = "id_ASC" } = req.query;

    const inventario = await ObtenerTodasJoyas(
      Number(limits),
      Number(page),
      order_by
    );

    const HATEOAS = prepararHATEOAS(inventario);

    res.json({
      status: "success",
      HATEOAS,
    });
  } catch (error) {
    console.error("ERROR REAL:", error.message);
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

/* ===================== GET /joyas/limit ===================== */
router.get("/joyas/limit", async (req, res) => {
  try {
    const inventario = await Obtenerjoyaslimitadas(req.query);
    const HATEOAS = prepararHATEOAS(inventario);

    res.json({
      status: "success",
      HATEOAS,
    });
  } catch (error) {
    console.error("ERROR REAL:", error.message);
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

/* ===================== GET /joyas/filter ===================== */
router.get("/joyas/filter", async (req, res) => {
  try {
    const inventario = await filtrarjoyas(req.query);

    if (inventario.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "No se encontraron joyas con los filtros aplicados",
      });
    }

    res.status(200).json({
      status: "success",
      data: inventario,
    });
  } catch (error) {
    console.error("ERROR REAL:", error.message);
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

export default router;
