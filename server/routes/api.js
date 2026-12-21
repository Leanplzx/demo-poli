const express = require("express");
const router = express.Router();
const MatrizController = require("../controllers/matrizController");
router.post("/login", MatrizController.login);
router.get("/matriz", MatrizController.getMatriz);
router.post("/evaluaciones", MatrizController.updateEvaluacion);
router.get("/audit", MatrizController.getAudit);
module.exports=router;
