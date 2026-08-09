const { getDB, saveDB } = require('../database/database.cjs');

function getAllUsers(filters = {}) {
    const db = getDB();
    let query = `
        SELECT id, name, life_stage, role_q1, role_q2, medicine_time,
               work_start, work_end, wake_time, bedtime, peak_hours,
               work_hours, exercise, top_priority, habit, day_end_time, created_at
        FROM users
    `;
    const conditions = [];
    const params = [];

    const allowedFilters = ['life_stage', 'exercise', 'top_priority', 'peak_hours'];
    for (const key of allowedFilters) {
        if (filters[key] && typeof filters[key] === 'string' && filters[key].trim() !== '') {
            conditions.push(`${key} = ?`);
            params.push(filters[key].trim());
        }
    }

    if (filters.name && typeof filters.name === 'string' && filters.name.trim() !== '') {
        conditions.push(`name LIKE ?`);
        params.push(`%${filters.name.trim()}%`);
    }

    if (conditions.length > 0) {
        query += ` WHERE ` + conditions.join(' AND ');
    }

    query += ` ORDER BY created_at DESC`;

    const stmt = db.prepare(query);
    if (params.length > 0) {
        stmt.bind(params);
    }
    const users = [];
    while (stmt.step()) {
        users.push(stmt.getAsObject());
    }
    stmt.free();
    return users;
}

function getUserById(id) {
    const db = getDB();
    const stmt = db.prepare(`SELECT * FROM users WHERE id = ?`);
    stmt.bind([id]);
    let user = null;
    if (stmt.step()) {
        user = stmt.getAsObject();
    }
    stmt.free();
    return user;
}

function findDuplicate(name, lifeStage, excludeId = null) {
    const db = getDB();
    let query = `SELECT id FROM users WHERE LOWER(name) = LOWER(?) AND LOWER(life_stage) = LOWER(?)`;
    const params = [name.trim(), lifeStage.trim()];
    if (excludeId) {
        query += ` AND id != ?`;
        params.push(Number(excludeId));
    }
    const stmt = db.prepare(query);
    stmt.bind(params);
    let exists = false;
    if (stmt.step()) {
        exists = true;
    }
    stmt.free();
    return exists;
}

function createUser(data) {
    const db = getDB();
    const {
        name, lifeStage, roleQ1, roleQ2, medicineTime,
        workStart, workEnd, wakeTime, bedtime, peakHours,
        workHours, exercise, topPriority, habit, dayEndTime
    } = data;

    db.run(`
        INSERT INTO users
            (name, life_stage, role_q1, role_q2, medicine_time, work_start, work_end,
             wake_time, bedtime, peak_hours, work_hours, exercise, top_priority, habit, day_end_time)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
        name.trim(),
        lifeStage.trim(),
        roleQ1 || '',
        roleQ2 || '',
        medicineTime || '',
        workStart || '',
        workEnd || '',
        wakeTime,
        bedtime,
        peakHours,
        workHours || 0,
        exercise,
        topPriority,
        habit,
        dayEndTime
    ]);

    const result = db.exec('SELECT last_insert_rowid() as id');
    const id = result[0].values[0][0];
    saveDB();
    return id;
}

function updateUser(id, data) {
    const db = getDB();
    const {
        name, lifeStage, roleQ1, roleQ2, medicineTime,
        workStart, workEnd, wakeTime, bedtime, peakHours,
        workHours, exercise, topPriority, habit, dayEndTime
    } = data;

    db.run(`
        UPDATE users SET
            name = ?, life_stage = ?, role_q1 = ?, role_q2 = ?, medicine_time = ?,
            work_start = ?, work_end = ?, wake_time = ?, bedtime = ?, peak_hours = ?,
            work_hours = ?, exercise = ?, top_priority = ?, habit = ?, day_end_time = ?
        WHERE id = ?
    `, [
        name.trim(),
        lifeStage.trim(),
        roleQ1 || '',
        roleQ2 || '',
        medicineTime || '',
        workStart || '',
        workEnd || '',
        wakeTime,
        bedtime,
        peakHours,
        workHours || 0,
        exercise,
        topPriority,
        habit,
        dayEndTime,
        Number(id)
    ]);

    saveDB();
    return id;
}

function deleteUser(id) {
    const db = getDB();
    db.run(`DELETE FROM users WHERE id = ?`, [Number(id)]);
    saveDB();
    return true;
}

module.exports = {
    getAllUsers,
    getUserById,
    findDuplicate,
    createUser,
    updateUser,
    deleteUser
};
