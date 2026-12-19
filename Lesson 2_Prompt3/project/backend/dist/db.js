"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readDb = readDb;
exports.writeDb = writeDb;
const fs_1 = require("fs");
const path_1 = require("path");
const dataDir = (0, path_1.resolve)(process.cwd(), 'data');
const dbFile = (0, path_1.resolve)(dataDir, 'db.json');
let writeQueue = Promise.resolve();
async function ensureFile() {
    try {
        await fs_1.promises.mkdir(dataDir, { recursive: true });
        await fs_1.promises.access(dbFile);
    }
    catch (_) {
        const empty = { users: [], surveys: [], votes: [] };
        await fs_1.promises.writeFile(dbFile, JSON.stringify(empty, null, 2), 'utf8');
    }
}
async function readDb() {
    await ensureFile();
    const data = await fs_1.promises.readFile(dbFile, 'utf8');
    return JSON.parse(data);
}
async function writeDb(next) {
    await ensureFile();
    // serialize writes to avoid races
    writeQueue = writeQueue.then(async () => {
        const tmp = dbFile + '.tmp';
        await fs_1.promises.writeFile(tmp, JSON.stringify(next, null, 2), 'utf8');
        await fs_1.promises.rename(tmp, dbFile);
    });
    return writeQueue;
}
