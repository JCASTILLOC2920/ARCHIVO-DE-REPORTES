// src/macrorecorder/trieLoader.js
/*  ES6 module – carga, validación y búsqueda de un Trie  */
/*  Dependencias externas estrictas: ajv (v8) y idb (v7)  */

import Ajv from "ajv";
import { openDB } from "idb";
import schema from "./schema.json" assert { type: "json" };

// unchanged
>>>

/* ---------- Trie structures ---------- */
class TrieNode {
  constructor() {
    this.children = new Map(); // char → TrieNode
    this.isWord = false;
    this.terms = new Set(); // only for terminal nodes
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
    this.insertionOrder = []; // original term order
    this._seen = new Set();   // O(1) duplicate check for insertionOrder
  }

  static _norm(token) {
    return String(token).normalize("NFC");
  }

  insert(token, originalTerm) {
    const norm = Trie._norm(token);
    let node = this.root;
    for (const ch of norm) {
      if (!node.children.has(ch)) node.children.set(ch, new TrieNode());
      node = node.children.get(ch);
    }
    if (!node.isWord) {
      node.isWord = true;
      node.terms = new Set();
    }
    if (!node.terms.has(originalTerm)) node.terms.add(originalTerm);
    if (!this._seen.has(originalTerm)) {
      this._seen.add(originalTerm);
      this.insertionOrder.push(originalTerm);
    }
  }

  search(prefix) {
    const norm = Trie._norm(prefix);
    let node = this.root;
    for (const ch of norm) {
      if (!node.children.has(ch)) return [];
      node = node.children.get(ch);
    }
    const resultSet = new Set();
    const stack = [node];
    while (stack.length) {
      const cur = stack.pop();
      if (cur.isWord) {
        for (const t of cur.terms) resultSet.add(t);
      }
      for (const child of cur.children.values()) stack.push(child);
    }
    return this.insertionOrder.filter(t => resultSet.has(t));
  }

  /* ----- Serialization ----- */
  static _serializeNode(node) {
    const obj = {
      isWord: node.isWord,
      terms: node.isWord ? [...node.terms] : undefined,
      children: {}
    };
    for (const [ch, child] of node.children.entries()) {
      obj.children[ch] = Trie._serializeNode(child);
    }
    return obj;
  }

  static _deserializeNode(obj) {
    const node = new TrieNode();
    node.isWord = obj.isWord;
    if (node.isWord && Array.isArray(obj.terms)) node.terms = new Set(obj.terms);
    for (const ch in obj.children) {
      node.children.set(ch, Trie._deserializeNode(obj.children[ch]));
    }
    return node;
  }

  serialize() {
    return {
      root: Trie._serializeNode(this.root),
      insertionOrder: this.insertionOrder
    };
  }

  static deserialize(data) {
    const trie = new Trie();
    trie.root = Trie._deserializeNode(data.root);
    trie.insertionOrder = Array.isArray(data.insertionOrder) ? data.insertionOrder : [];
    trie._seen = new Set(trie.insertionOrder);
    return trie;
  }
}

/* ---------- Helper functions ---------- */
// unchanged
>>>

// unchanged
>>>

/* ---------- Core loader ---------- */
// unchanged
>>>

/* ---------- Search API ---------- */
// unchanged
>>>
