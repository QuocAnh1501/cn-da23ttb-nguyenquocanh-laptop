
const dashboardModel = require("../models/dashboardModel");

// GET /api/admin/dashboard
async function getDashboard(req, res, next) {
    try {
        const data = await dashboardModel.getDashboardData();

        res.json({
            success: true,
            data
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getDashboard
};