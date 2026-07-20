const express = require('express');
const router = express.Router();

const kategoriController = require('../controllers/kategori_surat.controller');

// list
router.get('/kategori-surat', kategoriController.listKategori);

// create form
router.get('/kategori-surat/tambah', kategoriController.createKategoriForm);

// create
router.post('/kategori-surat', kategoriController.createKategori);

// detail
router.get('/kategori-surat/:id', kategoriController.showKategori);

module.exports = router;
