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
const firestore = admin.firestore();
function toRadians(deg) {
    return (deg * Math.PI) / 180;
}
function lngLatToTile(lng, lat, z) {
    const latRad = toRadians(lat);
    const n = Math.pow(2, z);
    const x = Math.floor(((lng + 180) / 360) * n);
    const y = Math.floor((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n);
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
const ZOOM_LEVELS = [8, 15]; // match frontend LOW and MID
function makeTileId(z, x, y) {
    return `${z}_${x}_${y}`;
}
async function applyAggregateDelta(z, x, y, deltaCount, deltaSum) {
    const id = makeTileId(z, x, y);
    const ref = firestore.collection('tile_aggregates').doc(id);
    await firestore.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const bbox = tileToBBox(x, y, z);
        const prev = snap.exists ? snap.data() : { count: 0, sum: 0 };
        const nextCount = Math.max(0, (prev.count || 0) + deltaCount);
        const nextSum = Math.max(0, (prev.sum || 0) + deltaSum);
        const nextAvg = nextCount > 0 ? nextSum / nextCount : null;
        tx.set(ref, {
            z,
            x,
            y,
            count: nextCount,
            sum: nextSum,
            avg: nextAvg,
            bbox,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        }, { merge: true });
    });
}
async function updateAllLevelsForPoint(lat, lng, deltaCount, deltaSum) {
    await Promise.all(ZOOM_LEVELS.map(async (z) => {
        const { x, y } = lngLatToTile(lng, lat, z);
        await applyAggregateDelta(z, x, y, deltaCount, deltaSum);
    }));
}
exports.onRatingCreate = functions.firestore
    .document('ratings/{ratingId}')
    .onCreate(async (snap) => {
    const d = snap.data();
    const lat = d.lat;
    const lng = d.lng;
    const emojiRating = Number(d.emojiRating || 0);
    await updateAllLevelsForPoint(lat, lng, 1, emojiRating);
});
exports.onRatingUpdate = functions.firestore
    .document('ratings/{ratingId}')
    .onUpdate(async (change) => {
    const before = change.before.data();
    const after = change.after.data();
    const beforeLat = before.lat;
    const beforeLng = before.lng;
    const afterLat = after.lat;
    const afterLng = after.lng;
    const beforeScore = Number(before.emojiRating || 0);
    const afterScore = Number(after.emojiRating || 0);
    const locationChanged = beforeLat !== afterLat || beforeLng !== afterLng;
    const scoreChanged = beforeScore !== afterScore;
    if (!locationChanged && !scoreChanged) {
        return;
    }
    if (locationChanged) {
        // remove from old tiles
        await updateAllLevelsForPoint(beforeLat, beforeLng, -1, -beforeScore);
        // add to new tiles
        await updateAllLevelsForPoint(afterLat, afterLng, 1, afterScore);
    }
    else if (scoreChanged) {
        // same tiles, only adjust sum
        const delta = afterScore - beforeScore;
        await updateAllLevelsForPoint(afterLat, afterLng, 0, delta);
    }
});
exports.onRatingDelete = functions.firestore
    .document('ratings/{ratingId}')
    .onDelete(async (snap) => {
    const d = snap.data();
    const lat = d.lat;
    const lng = d.lng;
    const emojiRating = Number(d.emojiRating || 0);
    await updateAllLevelsForPoint(lat, lng, -1, -emojiRating);
});
// Backfill HTTP endpoint: rebuild aggregates for all ratings
exports.rebuildTileAggregates = functions.https.onRequest(async (req, res) => {
    try {
        const levels = req.query.levels ? String(req.query.levels).split(',').map(s => Number(s.trim())) : ZOOM_LEVELS;
        // Clear existing aggregates (optional; controlled by query)
        if (req.query.clear === 'true') {
            const snap = await firestore.collection('tile_aggregates').get();
            const batch = firestore.batch();
            snap.docs.forEach(doc => batch.delete(doc.ref));
            await batch.commit();
        }
        // Stream ratings and accumulate in memory per tile
        const acc = new Map();
        const ratingsSnap = await firestore.collection('ratings').get();
        ratingsSnap.forEach(doc => {
            const d = doc.data();
            const lat = d.lat;
            const lng = d.lng;
            const emojiRating = Number(d.emojiRating || 0);
            for (const z of levels) {
                const { x, y } = lngLatToTile(lng, lat, z);
                const key = makeTileId(z, x, y);
                const prev = acc.get(key) || { z, x, y, count: 0, sum: 0 };
                prev.count += 1;
                prev.sum += emojiRating;
                acc.set(key, prev);
            }
        });
        // Write aggregates in batches
        const entries = Array.from(acc.values());
        const chunkSize = 400; // Firestore batch limit
        for (let i = 0; i < entries.length; i += chunkSize) {
            const chunk = entries.slice(i, i + chunkSize);
            const batch = firestore.batch();
            for (const a of chunk) {
                const id = makeTileId(a.z, a.x, a.y);
                const ref = firestore.collection('tile_aggregates').doc(id);
                const bbox = tileToBBox(a.x, a.y, a.z);
                batch.set(ref, {
                    z: a.z,
                    x: a.x,
                    y: a.y,
                    count: a.count,
                    sum: a.sum,
                    avg: a.count > 0 ? a.sum / a.count : null,
                    bbox,
                    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                }, { merge: true });
            }
            await batch.commit();
        }
        res.status(200).json({ ok: true, levels, tiles: entries.length });
    }
    catch (e) {
        console.error(e);
        res.status(500).json({ ok: false, error: e?.message || String(e) });
    }
});
//# sourceMappingURL=index.js.map