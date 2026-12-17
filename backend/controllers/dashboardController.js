const mongoose = require('mongoose');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const asyncHandler = require('../utils/asyncHandler');
const { APPLICATION_STATUSES, ACTIVE_STATUSES } = require('../utils/constants');

// Every number on the dashboard is computed by MongoDB from the signed-in user's records.
const getStats = asyncHandler(async (req, res) => {
  const owner = new mongoose.Types.ObjectId(req.user._id);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const in30Days = new Date(startOfToday);
  in30Days.setDate(in30Days.getDate() + 30);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [statusCounts, overdueCount, upcomingDeadlines, monthlyCounts, recentApplications, upcomingInterviews] =
    await Promise.all([
      Application.aggregate([
        { $match: { owner } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.countDocuments({
        owner,
        status: { $in: ACTIVE_STATUSES },
        deadline: { $lt: startOfToday },
      }),
      Application.find({
        owner,
        status: { $in: ACTIVE_STATUSES },
        deadline: { $gte: startOfToday, $lte: in30Days },
      })
        .sort({ deadline: 1 })
        .limit(5)
        .select('company jobTitle deadline status'),
      Application.aggregate([
        { $match: { owner, appliedDate: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { y: { $year: '$appliedDate' }, m: { $month: '$appliedDate' } },
            count: { $sum: 1 },
          },
        },
      ]),
      Application.find({ owner })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('company jobTitle status appliedDate'),
      Interview.find({ owner, scheduledAt: { $gte: now } })
        .sort({ scheduledAt: 1 })
        .limit(5)
        .populate({ path: 'application', select: 'company jobTitle' }),
    ]);

  const countsByStatus = Object.fromEntries(statusCounts.map((s) => [s._id, s.count]));
  const count = (status) => countsByStatus[status] || 0;

  const statusDistribution = APPLICATION_STATUSES.map((status) => ({
    status,
    count: count(status),
  }));
  const total = statusDistribution.reduce((sum, item) => sum + item.count, 0);

  // Always return six months, including months with zero applications.
  const monthlyActivity = [];
  for (let i = 5; i >= 0; i -= 1) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const match = monthlyCounts.find(
      (m) => m._id.y === monthDate.getFullYear() && m._id.m === monthDate.getMonth() + 1
    );
    monthlyActivity.push({
      month: monthDate.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
      count: match ? match.count : 0,
    });
  }

  res.json({
    totals: {
      total,
      inProgress: count('Applied') + count('Assessment') + count('Interview'),
      // Applications that reached the interview stage or beyond.
      interviewInvitations: count('Interview') + count('Offer'),
      offers: count('Offer'),
      rejected: count('Rejected'),
      overdue: overdueCount,
    },
    statusDistribution,
    monthlyActivity,
    upcomingDeadlines,
    recentApplications,
    upcomingInterviews,
  });
});

module.exports = { getStats };
