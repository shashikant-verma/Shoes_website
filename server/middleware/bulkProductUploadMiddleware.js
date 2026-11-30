const multer = require('multer');
const path = require('path');

const uploader = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 0
  },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!['.xlsx', '.xls', '.csv'].includes(extension)) {
      return callback(new Error('Only .xlsx, .xls, and .csv files are supported.'));
    }
    callback(null, true);
  }
}).single('file');

module.exports = (req, res, next) => {
  uploader(req, res, (error) => {
    if (!error) return next();
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(status).json({
      success: false,
      message: status === 413 ? 'File exceeds the 5 MB upload limit.' : error.message
    });
  });
};
