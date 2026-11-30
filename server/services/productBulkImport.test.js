const test = require('node:test');
const assert = require('node:assert/strict');
const XLSX = require('@e965/xlsx');
const Product = require('../models/Product');
const { parseProductFile, validateProduct } = require('./productBulkImport');

const headers = [
  'Product Name', 'SKU', 'Category', 'Price', 'Description', 'Image URL',
  'Sizes', 'Colors', 'Material', 'Status'
];
const sampleRow = [
  'Runner One', 'SV-RUN-001', 'men', 6999, 'A lightweight running shoe.',
  'https://example.com/shoe.jpg', '7 | 8 | 9', 'Black | White', 'Mesh', 'active'
];

const makeWorkbookBuffer = (rows, extraSheets = []) => {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(rows), 'Products');
  extraSheets.forEach((sheet) => XLSX.utils.book_append_sheet(workbook, sheet, 'Instructions'));
  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
};

test('parses xlsx product rows and nested specification fields with sheet row numbers', () => {
  const buffer = makeWorkbookBuffer([headers, sampleRow]);
  const rows = parseProductFile({ originalname: 'products.xlsx', buffer });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].rowNumber, 2);
  assert.equal(rows[0].source.name, 'Runner One');
  assert.equal(rows[0].source.specifications.material, 'Mesh');
});

test('parses CSV rows with quoted commas and preserves their source row number', () => {
  const csv = [
    headers.join(','),
    ['Runner One', 'SV-RUN-001', 'men', '6999', '"A lightweight shoe, made for running."', 'https://example.com/shoe.jpg', '"7 | 8 | 9"', '"Black | White"', 'Mesh', 'active'].join(',')
  ].join('\r\n');
  const rows = parseProductFile({ originalname: 'products.csv', buffer: Buffer.from(csv) });
  assert.equal(rows[0].rowNumber, 2);
  assert.equal(rows[0].source.description, 'A lightweight shoe, made for running.');
});

test('preserves the original row numbers when blank lines are present', () => {
  const csv = [
    headers.join(','),
    '',
    ['Runner One', 'SV-RUN-001', 'men', '6999', 'A lightweight shoe.', 'https://example.com/shoe.jpg', '"7 | 8 | 9"', '"Black | White"', 'Mesh', 'active'].join(',')
  ].join('\r\n');
  const rows = parseProductFile({ originalname: 'products.csv', buffer: Buffer.from(csv) });
  assert.equal(rows[0].rowNumber, 3);
});

test('rejects mismatched extensions, missing required columns, and formula cells', () => {
  assert.throws(
    () => parseProductFile({ originalname: 'products.xlsx', buffer: Buffer.from('not an xlsx') }),
    /contents do not match/
  );
  assert.throws(
    () => parseProductFile({
      originalname: 'products.csv',
      buffer: Buffer.from('Product Name,Category\nRunner,men')
    }),
    /Missing required columns/
  );

  const formulaWorkbook = XLSX.utils.book_new();
  const formulaSheet = XLSX.utils.aoa_to_sheet([headers, sampleRow]);
  formulaSheet.B2 = { t: 'n', f: '1+1', v: 2 };
  XLSX.utils.book_append_sheet(formulaWorkbook, formulaSheet, 'Products');
  assert.throws(
    () => parseProductFile({
      originalname: 'products.xlsx',
      buffer: XLSX.write(formulaWorkbook, { type: 'buffer', bookType: 'xlsx' })
    }),
    /Formula cells/
  );
});

test('rejects workbooks that exceed the product row limit instead of truncating them', () => {
  const rows = [headers, ...Array.from({ length: 501 }, (_, index) => [
    `Runner ${index}`, `SV-RUN-${index}`, 'men', 6999, 'A lightweight shoe.',
    'https://example.com/shoe.jpg', '7 | 8 | 9', 'Black | White', 'Mesh', 'active'
  ])];
  assert.throws(
    () => parseProductFile({ originalname: 'products.xlsx', buffer: makeWorkbookBuffer(rows) }),
    /maximum is 500 rows|more than 500 product rows/
  );
});

test('validates required data, category, price, stock, and image URL against product fields', async () => {
  const validSource = {
    name: 'Runner One',
    sku: 'SV-RUN-001',
    category: 'men',
    price: 6999,
    description: 'A lightweight running shoe.',
    image: 'https://example.com/shoe.jpg',
    sizes: '7 | 8 | 9',
    colors: 'Black | White',
    specifications: { material: 'Mesh' }
  };
  const valid = validateProduct(validSource, 2);
  assert.deepEqual(valid.errors, []);
  assert.equal(valid.product.specifications.material, 'Mesh');
  assert.deepEqual(valid.product.sizes, ['7', '8', '9']);
  await new Product(valid.product).validate();

  const invalid = validateProduct({
    ...validSource,
    name: '',
    category: 'accessories',
    price: 'not-a-price',
    stock: 1.5,
    image: 'javascript:alert(1)'
  }, 4);
  assert.match(invalid.errors.join(' '), /Product Name is required/);
  assert.match(invalid.errors.join(' '), /Category must be men, women, or unisex/);
  assert.match(invalid.errors.join(' '), /Price must be a valid number/);
  assert.match(invalid.errors.join(' '), /Stock must be a whole number/);
  assert.match(invalid.errors.join(' '), /Image URL must be a valid HTTP or HTTPS URL/);
});
