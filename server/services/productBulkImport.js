const XLSX = require('@e965/xlsx');

const HEADERS = [
  'Product Name',
  'SKU',
  'Brand',
  'Category',
  'Gender',
  'Product Type',
  'Collection Name',
  'Price',
  'Original Price',
  'Discount %',
  'Stock',
  'Description',
  'Image URL',
  'Additional Image URLs',
  'Sizes',
  'Colors',
  'Material',
  'Sole',
  'Weight',
  'Drop',
  'Energy',
  'Closure',
  'Specification Type',
  'Use',
  'Features',
  'Badge',
  'Badge Color',
  'Featured',
  'Is New',
  'On Sale',
  'Status',
  'Rating',
  'Review Count'
];

const HEADER_FIELDS = {
  productname: 'name',
  name: 'name',
  sku: 'sku',
  brand: 'brand',
  category: 'category',
  gender: 'gender',
  producttype: 'productType',
  collection: 'collectionName',
  collectionname: 'collectionName',
  price: 'price',
  originalprice: 'originalPrice',
  discount: 'discount',
  discountpercent: 'discount',
  stock: 'stock',
  description: 'description',
  image: 'image',
  imageurl: 'image',
  additionalimageurls: 'images',
  images: 'images',
  sizes: 'sizes',
  colors: 'colors',
  material: 'specifications.material',
  sole: 'specifications.sole',
  weight: 'specifications.weight',
  drop: 'specifications.drop',
  energy: 'specifications.energy',
  closure: 'specifications.closure',
  specificationtype: 'specifications.type',
  use: 'specifications.use',
  features: 'features',
  badge: 'badge',
  badgecolor: 'badgeColor',
  featured: 'featured',
  isnew: 'isNew',
  onsale: 'onSale',
  status: 'status',
  rating: 'rating',
  reviewcount: 'reviewCount'
};

const REQUIRED_HEADERS = ['name', 'category', 'price', 'description', 'image'];
const ALLOWED_CATEGORIES = ['men', 'women', 'unisex'];
const ALLOWED_STATUSES = ['active', 'inactive', 'discontinued'];
const MAX_ROWS = 500;

const normalizeHeader = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const inputError = (message) => Object.assign(new Error(message), { statusCode: 400 });

const isEmptyRow = (row) => row.every((value) => value === '' || value === null || value === undefined);

const assignField = (target, field, value) => {
  const path = field.split('.');
  let current = target;
  for (let index = 0; index < path.length - 1; index += 1) {
    current[path[index]] = current[path[index]] || {};
    current = current[path[index]];
  }
  current[path[path.length - 1]] = value;
};

const parseProductFile = (file) => {
  if (!file || !Buffer.isBuffer(file.buffer)) {
    throw inputError('Choose an Excel or CSV file to continue.');
  }

  const extension = file.originalname.toLowerCase().split('.').pop();
  const buffer = file.buffer;
  if (extension === 'xlsx' && buffer.subarray(0, 2).toString() !== 'PK') {
    throw inputError('The file contents do not match the .xlsx format.');
  }
  if (extension === 'xls' && buffer.subarray(0, 4).toString('hex') !== 'd0cf11e0') {
    throw inputError('The file contents do not match the .xls format.');
  }
  if (extension === 'csv') {
    const text = buffer.toString('utf8');
    if (buffer.includes(0) || text.includes('\uFFFD')) {
      throw inputError('The CSV file must contain valid UTF-8 text.');
    }
  }

  let workbook;
  try {
    workbook = XLSX.read(buffer, {
      type: 'buffer',
      cellDates: false,
      bookVBA: false,
      sheetRows: MAX_ROWS + 10
    });
  } catch (error) {
    throw inputError('The file could not be read. Check that it is a valid Excel or CSV file.');
  }

  const sheetName = workbook.SheetNames.find((name) => normalizeHeader(name) === 'products') || workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  if (!sheet || !sheet['!ref']) {
    throw inputError('The uploaded file does not contain a product table.');
  }

  const range = XLSX.utils.decode_range(sheet['!fullref'] || sheet['!ref']);
  if (range.e.r - range.s.r + 1 > MAX_ROWS + 10) {
    throw inputError(`The file contains more than ${MAX_ROWS} product rows.`);
  }
  if (range.e.c - range.s.c + 1 > 100) {
    throw inputError('The product sheet contains too many columns. Remove unused columns and try again.');
  }
  for (let row = range.s.r; row <= range.e.r; row += 1) {
    for (let column = range.s.c; column <= range.e.c; column += 1) {
      const cell = sheet[XLSX.utils.encode_cell({ r: row, c: column })];
      if (cell && cell.f) {
        throw inputError('Formula cells are not supported. Replace formulas with their calculated values.');
      }
    }
  }

  const table = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: true, blankrows: true });
  const headerRowIndex = table.findIndex((row) => !isEmptyRow(row));
  if (headerRowIndex < 0 || !table[headerRowIndex].length) {
    throw inputError('The uploaded file is empty.');
  }
  if (extension === 'csv' && table.some((row) => row.some((value) => typeof value === 'string' && /^\s*=/.test(value)))) {
    throw inputError('Formula cells are not supported. Replace formulas with their calculated values.');
  }

  const headers = table[headerRowIndex].map((header) => {
    const key = normalizeHeader(header);
    return Object.prototype.hasOwnProperty.call(HEADER_FIELDS, key) ? HEADER_FIELDS[key] : null;
  });
  const mappedHeaders = headers.filter(Boolean);
  if (new Set(mappedHeaders).size !== mappedHeaders.length) {
    throw inputError('The file contains duplicate product column headings.');
  }

  const missingHeaders = REQUIRED_HEADERS.filter((header) => !mappedHeaders.includes(header));
  if (missingHeaders.length) {
    const labels = {
      name: 'Product Name',
      category: 'Category',
      price: 'Price',
      description: 'Description',
      image: 'Image URL'
    };
    throw inputError(`Missing required columns: ${missingHeaders.map((header) => labels[header]).join(', ')}.`);
  }

  const records = [];
  for (let index = headerRowIndex + 1; index < table.length; index += 1) {
    const row = table[index];
    if (isEmptyRow(row)) continue;
    records.push({
      rowNumber: range.s.r + index + 1,
      source: row.reduce((record, value, column) => {
        const field = headers[column];
        if (field) assignField(record, field, value);
        return record;
      }, {})
    });
  }

  if (!records.length) {
    throw inputError('The file has headings but no product rows.');
  }
  if (records.length > MAX_ROWS) {
    throw inputError(`The file contains ${records.length} product rows. The maximum is ${MAX_ROWS} rows per upload.`);
  }

  return records;
};

const toText = (value) => value === undefined || value === null ? '' : String(value).trim();
const splitList = (value) => toText(value).split(/[|;]/).map((item) => item.trim()).filter(Boolean);

const parseNumber = (value, label, errors, options = {}) => {
  if (value === '' || value === undefined || value === null) {
    if (options.required) errors.push(`${label} is required.`);
    return undefined;
  }
  const number = typeof value === 'number' ? value : Number(String(value).replace(/,/g, '').trim());
  if (!Number.isFinite(number)) {
    errors.push(`${label} must be a valid number.`);
    return undefined;
  }
  if (options.integer && !Number.isInteger(number)) {
    errors.push(`${label} must be a whole number.`);
    return undefined;
  }
  if (options.min !== undefined && number < options.min) {
    errors.push(`${label} must be at least ${options.min}.`);
    return undefined;
  }
  if (options.max !== undefined && number > options.max) {
    errors.push(`${label} must be no more than ${options.max}.`);
    return undefined;
  }
  return number;
};

const parseBoolean = (value, label, errors, defaultValue = false) => {
  if (value === '' || value === undefined || value === null) return defaultValue;
  if (value === true || value === 1 || /^(true|yes|1)$/i.test(String(value).trim())) return true;
  if (value === false || value === 0 || /^(false|no|0)$/i.test(String(value).trim())) return false;
  errors.push(`${label} must be Yes or No.`);
  return defaultValue;
};

const validHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && Boolean(url.hostname);
  } catch (error) {
    return false;
  }
};

const validateProduct = (source, rowNumber) => {
  const errors = [];
  const name = toText(source.name);
  const category = toText(source.category).toLowerCase();
  const description = toText(source.description);
  const image = toText(source.image);
  const sku = toText(source.sku);
  const brand = toText(source.brand) || 'SoleVibe';
  const gender = toText(source.gender).toLowerCase() || category;
  const status = toText(source.status).toLowerCase() || 'active';

  if (!name) errors.push('Product Name is required.');
  if (name.length > 200) errors.push('Product Name must be 200 characters or fewer.');
  if (!ALLOWED_CATEGORIES.includes(category)) errors.push('Category must be men, women, or unisex.');
  if (!ALLOWED_CATEGORIES.includes(gender)) errors.push('Gender must be men, women, or unisex.');
  if (!description) errors.push('Description is required.');
  if (description.length > 5000) errors.push('Description must be 5,000 characters or fewer.');
  if (!image) errors.push('Image URL is required.');
  else if (!validHttpUrl(image)) errors.push('Image URL must be a valid HTTP or HTTPS URL.');
  if (sku.length > 100) errors.push('SKU must be 100 characters or fewer.');
  if (!ALLOWED_STATUSES.includes(status)) errors.push('Status must be active, inactive, or discontinued.');

  const price = parseNumber(source.price, 'Price', errors, { required: true, min: 0.01 });
  const originalPrice = parseNumber(source.originalPrice, 'Original Price', errors, { min: 0 });
  const discount = parseNumber(source.discount, 'Discount %', errors, { min: 0, max: 100 });
  const stock = source.stock === '' || source.stock === undefined || source.stock === null
    ? 0
    : parseNumber(source.stock, 'Stock', errors, { integer: true, min: 0 });
  const rating = source.rating === '' || source.rating === undefined || source.rating === null
    ? 0
    : parseNumber(source.rating, 'Rating', errors, { min: 0, max: 5 });
  const reviewCount = source.reviewCount === '' || source.reviewCount === undefined || source.reviewCount === null
    ? 0
    : parseNumber(source.reviewCount, 'Review Count', errors, { integer: true, min: 0 });
  const sizes = Array.isArray(source.sizes) ? source.sizes.map(toText).filter(Boolean) : splitList(source.sizes);
  const colors = Array.isArray(source.colors) ? source.colors.map(toText).filter(Boolean) : splitList(source.colors);
  const images = Array.isArray(source.images) ? source.images.map(toText).filter(Boolean) : splitList(source.images);
  const features = Array.isArray(source.features) ? source.features.map(toText).filter(Boolean) : splitList(source.features);

  if (!sizes.length) errors.push('At least one size is required (separate values with |).');
  if (!colors.length) errors.push('At least one color is required (separate values with |).');
  images.forEach((url) => {
    if (!validHttpUrl(url)) errors.push(`Additional image URL is invalid: ${url}`);
  });

  const specifications = {};
  ['weight', 'drop', 'energy', 'material', 'sole', 'closure', 'type', 'use'].forEach((field) => {
    const value = toText(source.specifications && source.specifications[field]);
    if (value) specifications[field] = value;
  });

  const product = {
    name,
    sku: sku || undefined,
    brand,
    category,
    gender,
    productType: toText(source.productType) || undefined,
    collectionName: toText(source.collectionName) || undefined,
    price,
    originalPrice,
    discount,
    description,
    image,
    images,
    sizes,
    colors,
    specifications,
    features,
    badge: toText(source.badge) || undefined,
    badgeColor: toText(source.badgeColor) || undefined,
    stock,
    featured: parseBoolean(source.featured, 'Featured', errors),
    isNew: parseBoolean(source.isNew, 'Is New', errors),
    onSale: parseBoolean(source.onSale, 'On Sale', errors),
    rating,
    reviewCount,
    status
  };

  return { rowNumber, source, product, errors };
};

module.exports = {
  HEADERS,
  MAX_ROWS,
  parseProductFile,
  validateProduct
};
