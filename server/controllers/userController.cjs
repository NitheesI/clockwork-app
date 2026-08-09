const userModel = require('../models/userModel.cjs');

const VALID_LIFE_STAGES = ["Student", "Working Professional", "Freelancer", "Parent", "Retired"];
const VALID_EXERCISE = ["Daily", "3–4 times a week", "Once a week", "Rarely", "Never"];
const VALID_PEAK = ["Early Morning", "Morning", "Afternoon", "Evening", "Late Night"];
const VALID_PRIORITIES = ["Career Growth", "Health & Fitness", "Learning", "Family Time", "Rest & Recovery"];
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

function validateUserInput(body) {
    const name = body.name ? String(body.name).trim() : '';
    const lifeStage = body.lifeStage || body.life_stage ? String(body.lifeStage || body.life_stage).trim() : '';
    const wakeTime = body.wakeTime || body.wake_time ? String(body.wakeTime || body.wake_time).trim() : '';
    const bedtime = body.bedtime ? String(body.bedtime).trim() : '';
    const peakHours = body.peakHours || body.peak_hours ? String(body.peakHours || body.peak_hours).trim() : '';
    const exercise = body.exercise ? String(body.exercise).trim() : '';
    const topPriority = body.topPriority || body.top_priority ? String(body.topPriority || body.top_priority).trim() : '';
    const habit = body.habit ? String(body.habit).trim() : '';
    const dayEndTime = body.dayEndTime || body.day_end_time ? String(body.dayEndTime || body.day_end_time).trim() : '';

    if (!name) return "Name is required";
    if (!lifeStage) return "Life Stage is required";
    if (!wakeTime) return "Wake Time is required";
    if (!bedtime) return "Bedtime is required";
    if (!peakHours) return "Peak Hours selection is required";
    if (!exercise) return "Exercise frequency is required";
    if (!topPriority) return "Top Priority selection is required";
    if (!habit) return "Habit is required";
    if (!dayEndTime) return "Day End Time is required";

    if (!VALID_LIFE_STAGES.includes(lifeStage)) {
        return `Invalid life stage. Must be one of: ${VALID_LIFE_STAGES.join(', ')}`;
    }
    if (!VALID_EXERCISE.includes(exercise)) {
        return `Invalid exercise option. Must be one of: ${VALID_EXERCISE.join(', ')}`;
    }
    if (!VALID_PEAK.includes(peakHours)) {
        return `Invalid peak hours option. Must be one of: ${VALID_PEAK.join(', ')}`;
    }
    if (!VALID_PRIORITIES.includes(topPriority)) {
        return `Invalid top priority option. Must be one of: ${VALID_PRIORITIES.join(', ')}`;
    }

    if (!TIME_REGEX.test(wakeTime)) return "Invalid wake time format (expected HH:MM)";
    if (!TIME_REGEX.test(bedtime)) return "Invalid bedtime format (expected HH:MM)";
    if (!TIME_REGEX.test(dayEndTime)) return "Invalid day end time format (expected HH:MM)";

    return null;
}

// GET /api/users (with query parameter filtering)
function getUsers(req, res) {
    try {
        const users = userModel.getAllUsers(req.query);
        res.status(200).json({
            success: true,
            data: users
        });
    } catch (err) {
        console.error("Error fetching users:", err);
        res.status(500).json({
            success: false,
            error: "Failed to retrieve user profiles"
        });
    }
}

// GET /api/users/:id
function getUserById(req, res) {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
            return res.status(400).json({ success: false, error: "Invalid user ID format" });
        }

        const user = userModel.getUserById(id);
        if (!user) {
            return res.status(404).json({ success: false, error: `User profile with ID ${id} not found` });
        }

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (err) {
        console.error(`Error fetching user ${req.params.id}:`, err);
        res.status(500).json({
            success: false,
            error: "Failed to retrieve user profile"
        });
    }
}

// POST /api/users
function createUser(req, res) {
    try {
        const validationError = validateUserInput(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, error: validationError });
        }

        const name = String(req.body.name).trim();
        const lifeStage = String(req.body.lifeStage || req.body.life_stage).trim();

        // Duplicate check
        if (userModel.findDuplicate(name, lifeStage)) {
            return res.status(400).json({
                success: false,
                error: `A profile for '${name}' under '${lifeStage}' already exists`
            });
        }

        const id = userModel.createUser({
            name,
            lifeStage,
            roleQ1: req.body.roleQ1 || req.body.role_q1,
            roleQ2: req.body.roleQ2 || req.body.role_q2,
            medicineTime: req.body.medicineTime || req.body.medicine_time,
            workStart: req.body.workStart || req.body.work_start,
            workEnd: req.body.workEnd || req.body.work_end,
            wakeTime: req.body.wakeTime || req.body.wake_time,
            bedtime: req.body.bedtime,
            peakHours: req.body.peakHours || req.body.peak_hours,
            workHours: req.body.workHours ?? req.body.work_hours,
            exercise: req.body.exercise,
            topPriority: req.body.topPriority || req.body.top_priority,
            habit: req.body.habit,
            dayEndTime: req.body.dayEndTime || req.body.day_end_time
        });

        res.status(201).json({
            success: true,
            message: "Profile created successfully",
            id: id
        });
    } catch (err) {
        console.error("Error creating user:", err);
        res.status(500).json({
            success: false,
            error: "Failed to create user profile"
        });
    }
}

// PUT /api/users/:id
function updateUser(req, res) {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
            return res.status(400).json({ success: false, error: "Invalid user ID format" });
        }

        const existingUser = userModel.getUserById(id);
        if (!existingUser) {
            return res.status(404).json({ success: false, error: `Cannot update. User profile with ID ${id} not found` });
        }

        const validationError = validateUserInput(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, error: validationError });
        }

        const name = String(req.body.name).trim();
        const lifeStage = String(req.body.lifeStage || req.body.life_stage).trim();

        // Duplicate check (exclude self)
        if (userModel.findDuplicate(name, lifeStage, id)) {
            return res.status(400).json({
                success: false,
                error: `Another profile for '${name}' under '${lifeStage}' already exists`
            });
        }

        userModel.updateUser(id, {
            name,
            lifeStage,
            roleQ1: req.body.roleQ1 || req.body.role_q1,
            roleQ2: req.body.roleQ2 || req.body.role_q2,
            medicineTime: req.body.medicineTime || req.body.medicine_time,
            workStart: req.body.workStart || req.body.work_start,
            workEnd: req.body.workEnd || req.body.work_end,
            wakeTime: req.body.wakeTime || req.body.wake_time,
            bedtime: req.body.bedtime,
            peakHours: req.body.peakHours || req.body.peak_hours,
            workHours: req.body.workHours ?? req.body.work_hours,
            exercise: req.body.exercise,
            topPriority: req.body.topPriority || req.body.top_priority,
            habit: req.body.habit,
            dayEndTime: req.body.dayEndTime || req.body.day_end_time
        });

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            id: id
        });
    } catch (err) {
        console.error(`Error updating user ${req.params.id}:`, err);
        res.status(500).json({
            success: false,
            error: "Failed to update user profile"
        });
    }
}

// DELETE /api/users/:id
function deleteUser(req, res) {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
            return res.status(400).json({ success: false, error: "Invalid user ID format" });
        }

        const existingUser = userModel.getUserById(id);
        if (!existingUser) {
            return res.status(404).json({ success: false, error: `Cannot delete. User profile with ID ${id} not found` });
        }

        userModel.deleteUser(id);
        res.status(200).json({
            success: true,
            message: "Profile deleted successfully",
            id: id
        });
    } catch (err) {
        console.error(`Error deleting user ${req.params.id}:`, err);
        res.status(500).json({
            success: false,
            error: "Failed to delete user profile"
        });
    }
}

module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};
