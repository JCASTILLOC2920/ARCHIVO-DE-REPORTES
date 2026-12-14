// src/macrorecorder/api.js
// -------------------------------------------------------------------
// Express router exposing:
//   GET  /macrorecorder/trie      → JSON (gzip if accepted) + Cache‑Control
//   PUT  /macrorecorder/trie      → validate, persist, update integrity, cache
//   GET  /macrorecorder/integrity → returns integrity_registry.json
// -------------------------------------------------------------------

import express from 'express';
import { promises as fs } from 'fs';
import { pipeline, Readable } from 'stream';
import { createGzip } from 'zlib';
import crypto from 'crypto';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { Mutex } from 'async-mutex';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  loadFromIndexedDB,
  saveToIndexedDB,
  hasIndexedDB,
} from './trie_loader.js'; // must export these helpers

// -------------------------------------------------------------------
// Paths & constants
// -------------------------------------------------------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BENCHMARK_PATH = path.join(__dirname, 'benchmark_trie.json');
const INTEGRITY_PATH = path.join(__dirname, 'integrity_registry.json');
const PATOL_RAM_PATH = path.join(__dirname, 'patologia_ram.js');
const SCHEMA_PATH = path.join(__dirname, 'schema.json');

const MAX_TRIE_SIZE = 10 * 1024 * 1024; // 10 MiB
const CACHE_CONTROL = 'public, max-age=300';

// -------------------------------------------------------------------
// In‑memory singleton cache & concurrency control
// -------------------------------------------------------------------
let trieCache = null;               // holds the latest trie object
const putMutex = new Mutex();       // serialises concurrent PUTs

// -------------------------------------------------------------------
// AJV validator (compiled once)
// -------------------------------------------------------------------
const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const schema = JSON.parse(await fs.readFile(SCHEMA_PATH, 'utf8'));
const validate = ajv.compile(schema);

// -------------------------------------------------------------------
// Helper utilities
// -------------------------------------------------------------------
async function computeHash(obj) {
  const json = JSON.stringify(obj);
  return crypto.createHash('sha256').update(json).digest('hex');
}

async function writeIntegrity(hash) {
  const payload = {
    hash,
    timestamp: new Date().toISOString(),
  };
  await fs.writeFile(INTEGRITY_PATH, JSON.stringify(payload, null, 2));
  return payload;
}

/**
 * Generates patologia_ram.js.
 * The exported function returns a deep copy of the stored trie.
 */
async function generatePatologiaRam(data) {
  const deepCopy = JSON.parse(JSON.stringify(data));
  const content = `// AUTOGENERADO – NO MODIFICAR MANUALMENTE
export function buildTrie() {
  // Devuelve una copia profunda del trie almacenado
  return ${JSON.stringify(deepCopy, null, 2)};
}
`;
  await fs.writeFile(PATOL_RAM_PATH, content);
}

/**
 * Loads the trie from RAM cache, IndexedDB or fallback file.
 * Guarantees O(1) cache access after the first load.
 */
async function getTrie() {
  if (trieCache) return trieCache;

  // Try IndexedDB first (if environment supports it)
  if (await hasIndexedDB()) {
    const stored = await loadFromIndexedDB();
    if (stored && typeof stored === 'object') {
      trieCache = stored;
      return trieCache;
    }
  }

  // Fallback to disk
  try {
    const raw = await fs.readFile(BENCHMARK_PATH, 'utf8');
    trieCache = JSON.parse(raw);
    return trieCache;
  } catch (_) {
    // No persisted trie → return empty object
    trieCache = {};
    return trieCache;
  }
}

// -------------------------------------------------------------------
// Router definition
// -------------------------------------------------------------------
const router = express.Router();

// -------------------------------------------------------------------
// GET /macrorecorder/trie
// -------------------------------------------------------------------
router.get('/trie', async (req, res) => {
  try {
    // 1️⃣ Verificar disponibilidad de IndexedDB
    if (!await hasIndexedDB()) {
      return res.status(500).json({ error: 'IndexedDB no está disponible' });
    }

    // 2️⃣ Cargar trie directamente desde IndexedDB (solo‑lectura)
    const trie = await loadFromIndexedDB();

    // 3️⃣ Validar existencia de la clave
    if (trie === undefined) {
      return res.status(500).json({ error: 'Trie no encontrado en IndexedDB' });
    }

    // 4️⃣ Respuesta sin transformación ni compresión
    res.setHeader('Content-Type', 'application/json');
    res.status(200).json(trie);
  } catch (err) {
    console.error('GET /trie failed:', err);
    const message = err && err.message ? err.message : 'Internal Server Error';
    res.status(500).json({ error: message });
  }
});

// -------------------------------------------------------------------
// PUT /macrorecorder/trie
// -------------------------------------------------------------------
router.put('/macrorecorder/trie', async (req, res) => {
  const release = await putMutex.acquire(); // serialize
  try {
    const payload = req.body;

    // AJV validation
    const valid = validate(payload);
    if (!valid) {
      return res.status(422).json({
        error: 'Schema validation failed',
        details: validate.errors,
      });
    }

    // Size guard
    const size = Buffer.byteLength(JSON.stringify(payload), 'utf8');
    if (size > MAX_TRIE_SIZE) {
      return res.status(422).json({
        error: `Payload exceeds maximum allowed size of ${MAX_TRIE_SIZE} bytes`,
      });
    }

    // Compute hash
    const hash = await computeHash(payload);

    // Persist to disk
    await fs.writeFile(BENCHMARK_PATH, JSON.stringify(payload, null, 2));

    // Update integrity registry
    const integrity = await writeIntegrity(hash);

    // Generate patologia_ram.js
    await generatePatologiaRam(payload);

    // Persist to IndexedDB (if available)
    if (await hasIndexedDB()) {
      await saveToIndexedDB(payload);
    }

    // Update RAM cache (single source of truth)
    trieCache = payload;

    // Respond
    res.status(200).json(integrity);
  } catch (err) {
    console.error('PUT /macrorecorder/trie failed:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  } finally {
    release(); // unlock
  }
});

// -------------------------------------------------------------------
// GET /macrorecorder/integrity
// -------------------------------------------------------------------
router.get('/macrorecorder/integrity', async (req, res) => {
  try {
    const raw = await fs.readFile(INTEGRITY_PATH, 'utf8');
    const data = JSON.parse(raw);

    if (!data.hash || !data.timestamp) {
      throw new Error('Integrity file malformed');
    }

    res.setHeader('Cache-Control', CACHE_CONTROL);
    res.setHeader('Content-Type', 'application/json');
    res.status(200).json(data);
  } catch (err) {
    console.error('GET /macrorecorder/integrity failed:', err);
    res.status(500).json({ error: 'Integrity registry unavailable' });
  }
});

export default router;
module.exports = router;
