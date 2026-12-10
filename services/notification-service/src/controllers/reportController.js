const { ReportHistory } = require('../models');

async function generatePerformanceReport(req, res, next) {
  try {
    const report = await ReportHistory.create({
      requested_by: req.user.id,
      report_type: req.body.report_type,
      format: req.body.format,
      cycle_id: req.body.cycle_id || null,
      filters: req.body.filters || null,
      status: 'PENDING',
    });

    res.status(202).json({
      success: true,
      message: 'Report generation queued',
      data: report,
    });
  } catch (err) {
    next(err);
  }
}

async function getReportById(req, res, next) {
  try {
    const report = await ReportHistory.findByPk(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    res.status(200).json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  generatePerformanceReport,
  getReportById,
};

