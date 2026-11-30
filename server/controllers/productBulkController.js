const Product = require('../models/Product');
const { parseProductFile, validateProduct, MAX_ROWS } = require('../services/productBulkImport');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const productKey = (name, category) => `${category}:${name.trim().toLowerCase()}`;

const checkDuplicates = async (rows) => {
  const candidates = rows.filter((row) => row.errors.length === 0);
  const skuPatterns = candidates
    .map((row) => row.product.sku)
    .filter(Boolean)
    .map((sku) => new RegExp(`^${escapeRegex(sku)}$`, 'i'));
  const nameConditions = candidates.map((row) => ({
    name: new RegExp(`^${escapeRegex(row.product.name)}$`, 'i'),
    category: row.product.category
  }));
  const conditions = [];
  if (skuPatterns.length) conditions.push({ sku: { $in: skuPatterns } });
  if (nameConditions.length) conditions.push(...nameConditions);

  const existingProducts = conditions.length
    ? await Product.find({ $or: conditions }).select('sku name category').lean()
    : [];
  const existingSkus = new Set(existingProducts.filter((product) => product.sku).map((product) => product.sku.toLowerCase()));
  const existingNames = new Set(existingProducts.map((product) => productKey(product.name, product.category)));
  const seenSkus = new Set();
  const seenNames = new Set();

  candidates.forEach((row) => {
    const sku = row.product.sku && row.product.sku.toLowerCase();
    const name = productKey(row.product.name, row.product.category);
    if (sku && (existingSkus.has(sku) || seenSkus.has(sku))) {
      row.skippedReason = `SKU "${row.product.sku}" already exists${seenSkus.has(sku) ? ' in this file' : ' in the catalog'}.`;
      return;
    }
    if (existingNames.has(name) || seenNames.has(name)) {
      row.skippedReason = `A product named "${row.product.name}" already exists in this category.`;
      return;
    }
    if (sku) seenSkus.add(sku);
    seenNames.add(name);
  });

  return rows;
};

const previewBulkProducts = async (req, res, next) => {
  try {
    const parsedRows = parseProductFile(req.file);
    const rows = await checkDuplicates(parsedRows.map(({ rowNumber, source }) => validateProduct(source, rowNumber)));
    const validCount = rows.filter((row) => !row.errors.length && !row.skippedReason).length;
    const skippedCount = rows.filter((row) => !row.errors.length && row.skippedReason).length;

    res.json({
      success: true,
      totalRows: rows.length,
      validCount,
      failedCount: rows.filter((row) => row.errors.length).length,
      skippedCount,
      rows: rows.map((row) => ({
        rowNumber: row.rowNumber,
        data: row.source,
        product: row.errors.length ? undefined : row.product,
        errors: row.errors,
        skippedReason: row.skippedReason || null
      }))
    });
  } catch (error) {
    if (error instanceof Error && error.statusCode) return res.status(error.statusCode).json({ success: false, message: error.message });
    next(error);
  }
};

const importBulkProducts = async (req, res, next) => {
  try {
    const submittedRows = req.body && req.body.rows;
    if (!Array.isArray(submittedRows) || submittedRows.length === 0 || submittedRows.length > MAX_ROWS) {
      return res.status(400).json({
        success: false,
        message: `Provide between 1 and ${MAX_ROWS} product rows to import.`
      });
    }
    if (submittedRows.some((row) => !row || typeof row !== 'object' || Array.isArray(row))) {
      return res.status(400).json({ success: false, message: 'Each product row must be a valid object.' });
    }

    const rows = submittedRows.map((row, index) => {
      const rowNumber = Number.isInteger(row.rowNumber) && row.rowNumber > 0 ? row.rowNumber : index + 2;
      return validateProduct(row.data || {}, rowNumber);
    });
    await checkDuplicates(rows);

    const results = [];
    for (const row of rows) {
      if (row.errors.length) {
        results.push({ rowNumber: row.rowNumber, status: 'failed', reason: row.errors.join(' ') });
        continue;
      }
      if (row.skippedReason) {
        results.push({ rowNumber: row.rowNumber, status: 'skipped', reason: row.skippedReason });
        continue;
      }

      try {
        const product = await new Product(row.product).save();
        results.push({
          rowNumber: row.rowNumber,
          status: 'imported',
          productName: product.name
        });
      } catch (error) {
        if (error.code === 11000) {
          const field = Object.keys(error.keyValue || {})[0] || 'value';
          results.push({ rowNumber: row.rowNumber, status: 'skipped', reason: `${field} already exists in the catalog.` });
        } else if (error.name === 'ValidationError') {
          const reason = Object.values(error.errors).map((item) => item.message).join(' ');
          results.push({ rowNumber: row.rowNumber, status: 'failed', reason });
        } else {
          throw error;
        }
      }
    }

    const imported = results.filter((result) => result.status === 'imported').length;
    const failed = results.filter((result) => result.status === 'failed').length;
    const skipped = results.filter((result) => result.status === 'skipped').length;
    res.status(imported ? 201 : 200).json({
      success: true,
      totalRows: results.length,
      imported,
      failed,
      skipped,
      results
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { previewBulkProducts, importBulkProducts };
