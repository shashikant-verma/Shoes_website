import React, { useRef, useState } from 'react';
import * as XLSX from '@e965/xlsx';
import productService from '../../services/productService';
import './ProductBulkUploadModal.css';

const columns = [
  'Product Name', 'SKU', 'Brand', 'Category', 'Gender', 'Product Type',
  'Collection Name', 'Price', 'Original Price', 'Discount %', 'Stock',
  'Description', 'Image URL', 'Additional Image URLs', 'Sizes', 'Colors',
  'Material', 'Sole', 'Weight', 'Drop', 'Energy', 'Closure',
  'Specification Type', 'Use', 'Features', 'Badge', 'Badge Color',
  'Featured', 'Is New', 'On Sale', 'Status', 'Rating', 'Review Count'
];

const sampleProduct = [
  'SoleVibe Runner One', 'SV-RUN-001', 'SoleVibe', 'men', 'men',
  'Running Shoes', 'Everyday Run', 6999, 8999, 22, 25,
  'Lightweight running shoe with breathable mesh and cushioned support.',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
  '', '7 | 8 | 9 | 10 | 11', 'Black | White', 'Breathable mesh',
  'Rubber', '280g', '8mm', '', 'Lace-up', 'Running', 'Road running',
  'Lightweight | Cushioned', 'NEW', 'primary', 'No', 'Yes', 'Yes',
  'active', 0, 0
];

const instructions = [
  ['SoleVibe bulk product upload', 'How to complete the template'],
  ['Before uploading', 'Delete the example product row, then add one product per row. Keep the column headings unchanged.'],
  ['Required columns', 'Product Name, Category, Price, Description, Image URL, Sizes, and Colors.'],
  ['Category', 'Use only men, women, or unisex (matching the current product database).'],
  ['Price', 'Price is the current selling price in INR. Original Price and Discount % are optional.'],
  ['Stock', 'Use a whole number of 0 or greater. Blank stock is treated as 0.'],
  ['Image URLs', 'Use public HTTP or HTTPS image URLs. Image URL is the required main product image.'],
  ['Lists', 'Separate multiple Sizes, Colors, Additional Image URLs, and Features with a vertical bar (|).'],
  ['Status', 'Use active, inactive, or discontinued. A blank status defaults to active.'],
  ['Booleans', 'For Featured, Is New, and On Sale use Yes or No.'],
  ['Optional details', 'SKU, Brand, Gender, Product Type, Collection Name, product specifications, Badge, Rating, and Review Count are optional.'],
  ['Duplicate products', 'Existing SKUs and products with the same name and category are skipped and reported.'],
  ['File limits', 'Supported file types: .xlsx, .xls, and .csv. Maximum file size: 5 MB; maximum 500 product rows.'],
  ['Excel formulas', 'Formula cells are not accepted. Paste calculated values into the cells before uploading.']
];

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadTemplate(format) {
  const rows = [columns, sampleProduct];
  if (format === 'csv') {
    const worksheet = XLSX.utils.aoa_to_sheet(rows);
    const csv = `\uFEFF${XLSX.utils.sheet_to_csv(worksheet)}`;
    saveBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'solevibe-products-template.csv');
    return;
  }

  const workbook = XLSX.utils.book_new();
  const productSheet = XLSX.utils.aoa_to_sheet(rows);
  productSheet['!cols'] = columns.map((column) => ({ wch: Math.max(14, Math.min(32, column.length + 2)) }));
  XLSX.utils.book_append_sheet(workbook, productSheet, 'Products');
  const instructionsSheet = XLSX.utils.aoa_to_sheet(instructions);
  instructionsSheet['!cols'] = [{ wch: 24 }, { wch: 110 }];
  XLSX.utils.book_append_sheet(workbook, instructionsSheet, 'Instructions');
  XLSX.writeFile(workbook, 'solevibe-products-template.xlsx');
}

function csvCell(value) {
  let text = String(value === undefined || value === null ? '' : value);
  if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function downloadErrorReport(results, filename) {
  const failures = results.filter((result) => result.status !== 'imported');
  const rows = [
    ['Excel Row', 'Product Name', 'SKU', 'Status', 'Reason'],
    ...failures.map((result) => [
      result.rowNumber,
      result.productName || '',
      result.sku || '',
      result.status,
      result.reason
    ])
  ];
  const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`;
  saveBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), filename);
}

function ProductBulkUploadModal({ onClose, onImported }) {
  const fileInput = useRef(null);
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [report, setReport] = useState(null);

  const chooseFile = (selectedFile) => {
    setError('');
    setPreview(null);
    setReport(null);
    if (!selectedFile) return;
    if (!/\.(xlsx|xls|csv)$/i.test(selectedFile.name)) {
      setFile(null);
      setError('Choose an .xlsx, .xls, or .csv file.');
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      setFile(null);
      setError('The selected file exceeds the 5 MB limit.');
      return;
    }
    setFile(selectedFile);
  };

  const validateFile = async () => {
    if (!file) {
      setError('Choose a file before continuing.');
      return;
    }
    setLoading(true);
    setError('');
    const result = await productService.validateBulkProducts(file);
    setLoading(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setPreview(result.data);
  };

  const importProducts = async () => {
    const rows = preview.rows.map(({ rowNumber, data }) => ({ rowNumber, data }));
    setLoading(true);
    setError('');
    const result = await productService.importBulkProducts(rows);
    setLoading(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setReport(result.data);
    if (result.data.imported > 0) onImported(result.data.imported);
  };

  const resultRows = report && report.results.map((result) => {
    const sourceRow = preview.rows.find((row) => row.rowNumber === result.rowNumber);
    return {
      ...result,
      productName: result.productName || sourceRow?.product?.name || sourceRow?.data?.name || '',
      sku: sourceRow?.product?.sku || sourceRow?.data?.sku || ''
    };
  });

  return (
    <div className="bulk-upload-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !loading) onClose();
    }}>
      <section className="bulk-upload-modal" role="dialog" aria-modal="true" aria-labelledby="bulk-upload-title">
        <header className="bulk-upload-header">
          <div>
            <span className="bulk-upload-eyebrow">CATALOG TOOLS</span>
            <h2 id="bulk-upload-title">Bulk product upload</h2>
          </div>
          <button type="button" className="bulk-close-button" aria-label="Close upload dialog" onClick={onClose} disabled={loading}>
            ×
          </button>
        </header>

        <div className="bulk-upload-content">
          {report ? (
            <div className="bulk-result-view">
              <div className="bulk-result-icon">✓</div>
              <h3>Import complete</h3>
              <p>Import processing is complete. Review any failed or skipped rows below.</p>
              <div className="bulk-result-stats">
                <div><strong>{report.totalRows}</strong><span>Total rows</span></div>
                <div className="is-success"><strong>{report.imported}</strong><span>Imported</span></div>
                <div className="is-error"><strong>{report.failed}</strong><span>Failed</span></div>
                <div className="is-muted"><strong>{report.skipped}</strong><span>Skipped</span></div>
              </div>
              {report.failed + report.skipped > 0 && (
                <div className="bulk-report-actions">
                  <p>Rows that need attention are listed in the downloadable report.</p>
                  <button
                    type="button"
                    className="bulk-button bulk-button-secondary"
                    onClick={() => downloadErrorReport(resultRows, 'solevibe-product-import-errors.csv')}
                  >
                    Download error report
                  </button>
                </div>
              )}
            </div>
          ) : preview ? (
            <div className="bulk-preview-view">
              <div className="bulk-file-summary">
                <div><strong>{file.name}</strong><span>{preview.totalRows} product rows found</span></div>
                <button type="button" onClick={() => { setPreview(null); setFile(null); }}>Choose another file</button>
              </div>
              <div className="bulk-preview-stats">
                <span className="bulk-stat-valid">{preview.validCount} ready</span>
                <span className="bulk-stat-failed">{preview.failedCount} invalid</span>
                <span className="bulk-stat-skipped">{preview.skippedCount} duplicates</span>
              </div>
              <div className="bulk-table-wrap">
                <table className="bulk-preview-table">
                  <thead>
                    <tr><th>Row</th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {preview.rows.filter((row) => row.product).map((row) => (
                      <tr key={row.rowNumber}>
                        <td>{row.rowNumber}</td>
                        <td>{row.product.name}</td>
                        <td>{row.product.category}</td>
                        <td>₹{Number(row.product.price).toLocaleString('en-IN')}</td>
                        <td>{row.product.stock}</td>
                        <td><span className={`bulk-status ${row.skippedReason ? 'is-skipped' : 'is-ready'}`}>
                          {row.skippedReason ? 'Skipped' : row.product.status}
                        </span></td>
                      </tr>
                    ))}
                    {!preview.rows.some((row) => row.product) && (
                      <tr><td colSpan="6" className="bulk-no-rows">No valid products to preview.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              {(preview.failedCount > 0 || preview.skippedCount > 0) && (
                <div className="bulk-validation-issues">
                  <h3>Rows needing attention</h3>
                  <ul>
                    {preview.rows.filter((row) => row.errors.length || row.skippedReason).map((row) => (
                      <li key={row.rowNumber}>
                        <strong>Row {row.rowNumber}:</strong> {row.errors.join(' ') || row.skippedReason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {error && <div className="bulk-error-message" role="alert">{error}</div>}
            </div>
          ) : (
            <>
              <p className="bulk-upload-instructions">
                Download the template, fill in your product details, and upload the file to add multiple products at once.
              </p>
              <div className="bulk-template-actions">
                <button type="button" className="bulk-button bulk-button-secondary" onClick={() => downloadTemplate('xlsx')}>
                  <span className="bulk-file-icon">X</span> Download Excel Template
                </button>
                <button type="button" className="bulk-button bulk-button-secondary" onClick={() => downloadTemplate('csv')}>
                  <span className="bulk-file-icon csv-icon">≡</span> Download CSV Template
                </button>
              </div>
              <div
                className={`bulk-dropzone ${isDragging ? 'is-dragging' : ''} ${file ? 'has-file' : ''}`}
                onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsDragging(false);
                  chooseFile(event.dataTransfer.files[0]);
                }}
              >
                <div className="bulk-upload-icon">↑</div>
                <strong>{file ? file.name : 'Drag and drop your file here'}</strong>
                <span>{file ? `${(file.size / 1024).toFixed(1)} KB · Ready to validate` : 'or browse from your computer'}</span>
                <button type="button" className="bulk-browse-button" onClick={() => fileInput.current?.click()}>
                  Browse File
                </button>
                <input
                  ref={fileInput}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  hidden
                  onChange={(event) => {
                    chooseFile(event.target.files[0]);
                    event.target.value = '';
                  }}
                />
              </div>
              <p className="bulk-supported-formats">Supported formats: .xlsx, .xls, .csv · Maximum 5 MB · 500 products per upload</p>
              {error && <div className="bulk-error-message" role="alert">{error}</div>}
            </>
          )}
        </div>

        <footer className="bulk-upload-footer">
          {report ? (
            <>
              <button type="button" className="bulk-button bulk-button-secondary" onClick={onClose}>Close</button>
              <button type="button" className="bulk-button bulk-button-primary" onClick={() => {
                setReport(null); setPreview(null); setFile(null); setError('');
              }}>Upload another file</button>
            </>
          ) : preview ? (
            <>
              <button type="button" className="bulk-button bulk-button-secondary" onClick={onClose} disabled={loading}>Cancel</button>
              <button
                type="button"
                className="bulk-button bulk-button-primary"
                onClick={importProducts}
                disabled={loading}
              >
                {loading ? 'Importing…' : preview.validCount > 0 ? `Import ${preview.validCount} Products` : 'Show Import Report'}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="bulk-button bulk-button-secondary" onClick={onClose} disabled={loading}>Cancel</button>
              <button type="button" className="bulk-button bulk-button-primary" onClick={validateFile} disabled={loading || !file}>
                {loading ? 'Validating…' : 'Upload & Preview Products'}
              </button>
            </>
          )}
        </footer>
      </section>
    </div>
  );
}

export default ProductBulkUploadModal;
