"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.rebuildTileAggregates = exports.onRatingDelete = exports.onRatingUpdate = exports.onRatingCreate = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
admin.initializeApp();
const rtdb = admin.database();
function toRadians(deg) {
    return (deg * Math.PI) / 180;
}
function lngLatToTile(lng, lat, z) {
    const latRad = toRadians(lat);
    const n = Math.pow(2, z);
    const x = Math.floor(((lng + 180) / 360) * n);
    const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
    return { x, y };
}
function tileToBBox(x, y, z) {
    const n = Math.pow(2, z);
    const lonDegMin = (x / n) * 360 - 180;
    const lonDegMax = ((x + 1) / n) * 360 - 180;
    const latRadMin = Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n)));
    const latRadMax = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + 1) / n)));
    const latDegMax = (latRadMin * 180) / Math.PI;
    const latDegMin = (latRadMax * 180) / Math.PI;
    return { minLat: latDegMin, minLng: lonDegMin, maxLat: latDegMax, maxLng: lonDegMax };
}
const ZOOM_LEVELS = [8, 15];
async function applyAggregateDelta(z, x, y, deltaCount, deltaSum) {
    const ref = rtdb.ref(`tile_aggregates/${z}/${x}/${y}`);
    const bbox = tileToBBox(x, y, z);
    await ref.transaction((prev) => {
        const p = prev || { count: 0, sum: 0 };
        const nextCount = Math.max(0, (p.count || 0) + deltaCount);
        const nextSum = Math.max(0, (p.sum || 0) + deltaSum);
        const nextAvg = nextCount > 0 ? nextSum / nextCount : null;
        return {
            z,
            x,
            y,
            count: nextCount,
            sum: nextSum,
            avg: nextAvg,
            bbox,
            updatedAt: admin.database.ServerValue.TIMESTAMP
        };
    });
}
async function updateAllLevelsForPoint(lat, lng, deltaCount, deltaSum) {
    await Promise.all(ZOOM_LEVELS.map(async (z) => {
        const { x, y } = lngLatToTile(lng, lat, z);
        await applyAggregateDelta(z, x, y, deltaCount, deltaSum);
    }));
}
exports.onRatingCreate = functions.database
    .ref('/ratings/users/{userId}')
    .onCreate(async (snap) => {
    const d = snap.val();
    const lat = Number(d.lat);
    const lng = Number(d.lng);
    const score = Number(d.average ?? d.rating ?? 0);
    if (!isFinite(lat) || !isFinite(lng))
        return;
    await updateAllLevelsForPoint(lat, lng, 1, score);
});
exports.onRatingUpdate = functions.database
    .ref('/ratings/users/{userId}')
    .onUpdate(async (change) => {
    const before = change.before.val();
    const after = change.after.val();
    const beforeLat = Number(before.lat);
    const beforeLng = Number(before.lng);
    const afterLat = Number(after.lat);
    const afterLng = Number(after.lng);
    const beforeScore = Number(before.average ?? before.rating ?? 0);
    const afterScore = Number(after.average ?? after.rating ?? 0);
    const locationChanged = beforeLat !== afterLat || beforeLng !== afterLng;
    const scoreChanged = beforeScore !== afterScore;
    if (!locationChanged && !scoreChanged)
        return;
    if (locationChanged) {
        await updateAllLevelsForPoint(beforeLat, beforeLng, -1, -beforeScore);
        await updateAllLevelsForPoint(afterLat, afterLng, 1, afterScore);
    }
    else if (scoreChanged) {
        const delta = afterScore - beforeScore;
        await updateAllLevelsForPoint(afterLat, afterLng, 0, delta);
    }
});
exports.onRatingDelete = functions.database
    .ref('/ratings/users/{userId}')
    .onDelete(async (snap) => {
    const d = snap.val();
    const lat = Number(d.lat);
    const lng = Number(d.lng);
    const score = Number(d.average ?? d.rating ?? 0);
    if (!isFinite(lat) || !isFinite(lng))
        return;
    await updateAllLevelsForPoint(lat, lng, -1, -score);
});
exports.rebuildTileAggregates = functions.https.onRequest(async (req, res) => {
    try {
        const levels = req.query.levels ? String(req.query.levels).split(',').map(s => Number(s.trim())) : ZOOM_LEVELS;
        if (req.query.clear === 'true') {
            await rtdb.ref('tile_aggregates').remove();
        }
        const ratingsSnap = await rtdb.ref('ratings/users').once('value');
        const acc = new Map();
        ratingsSnap.forEach(child => {
            const d = child.val();
            const lat = Number(d.lat);
            const lng = Number(d.lng);
            const score = Number(d.average ?? d.rating ?? 0);
            for (const z of levels) {
                const { x, y } = lngLatToTile(lng, lat, z);
                const key = `${z}_${x}_${y}`;
                const prev = acc.get(key) || { z, x, y, count: 0, sum: 0 };
                prev.count += 1;
                prev.sum += score;
                acc.set(key, prev);
            }
            return false;
        });
        const updates = {};
        for (const a of acc.values()) {
            const bbox = tileToBBox(a.x, a.y, a.z);
            updates[`tile_aggregates/${a.z}/${a.x}/${a.y}`] = {
                z: a.z,
                x: a.x,
                y: a.y,
                count: a.count,
                sum: a.sum,
                avg: a.count > 0 ? a.sum / a.count : null,
                bbox,
                updatedAt: admin.database.ServerValue.TIMESTAMP
            };
        }
        await rtdb.ref().update(updates);
        res.status(200).json({ ok: true, levels, tiles: Object.keys(updates).length });
    }
    catch (e) {
        console.error(e);
        res.status(500).json({ ok: false, error: e?.message || String(e) });
    }
});
//# sourceMappingURL=index.js.map