import React, { useCallback, useEffect, useMemo, useState } from 'react';
import orderService from '../../services/orderService';
import './TransactionsManager.css';

function TransactionsManager() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const result = await orderService.getAllOrders({ limit: 100 });
      if (result.success) {
        setOrders(result.data?.data || []);
        setError('');
      } else {
        setError(result.message || 'Failed to load payment transactions.');
      }
    } catch (loadError) {
      console.error('Error loading payment transactions:', loadError);
      setError('Failed to load payment transactions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return orders;
    return orders.filter(order => [
      order._id,
      order.payment?.razorpayPaymentId,
      order.payment?.razorpayOrderId,
      order.user?.name,
      order.user?.email
    ].some(value => value?.toLowerCase().includes(query)));
  }, [orders, search]);

  const paidCount = orders.filter(order => order.payment?.status === 'PAID').length;
  const pendingCount = orders.filter(order => ['PENDING', 'CREATED'].includes(order.payment?.status)).length;
  const paidTotal = orders.reduce((total, order) => (
    order.payment?.status === 'PAID'
      ? total + (order.payment?.amount ?? order.subtotal - (order.discount || 0) + (order.shipping || 0))
      : total
  ), 0);

  const formatCurrency = amount => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount || 0);

  const formatDate = date => date
    ? new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—';

  const statusClass = status => `tm-status tm-status-${(status || 'pending').toLowerCase()}`;

  return (
    <section className="tm-page">
      <header className="tm-header">
        <div>
          <h1 className="tm-title">Payment Transactions</h1>
          <p className="tm-subtitle">Track order payments and gateway references.</p>
        </div>
        <div className="tm-header-actions">
          <button
            className="tm-secondary"
            type="button"
            onClick={() => window.AdminNavigationHandler && window.AdminNavigationHandler('returns')}
          >
            Returns & refunds
          </button>
          <button className="tm-refresh" type="button" onClick={loadTransactions} disabled={loading}>
            {loading ? 'Refreshing…' : '↻ Refresh'}
          </button>
        </div>
      </header>

      <div className="tm-summary">
        <article className="tm-summary-card">
          <span>Transactions loaded</span>
          <strong>{orders.length}</strong>
        </article>
        <article className="tm-summary-card">
          <span>Payments received</span>
          <strong>{paidCount}</strong>
        </article>
        <article className="tm-summary-card">
          <span>Awaiting payment</span>
          <strong>{pendingCount}</strong>
        </article>
        <article className="tm-summary-card tm-summary-total">
          <span>Paid volume</span>
          <strong>{formatCurrency(paidTotal)}</strong>
        </article>
      </div>

      <div className="tm-toolbar">
        <label className="tm-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search order, payment ID, or customer"
            aria-label="Search transactions"
          />
        </label>
        <span className="tm-result-count">{filteredOrders.length} records</span>
      </div>

      {loading ? (
        <div className="tm-state">Loading payment transactions…</div>
      ) : error ? (
        <div className="tm-state tm-state-error" role="alert">
          <strong>Transactions could not be loaded</strong>
          <span>{error}</span>
          <button type="button" onClick={loadTransactions}>Try again</button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="tm-state">
          <span className="tm-empty-icon" aria-hidden="true">↗</span>
          <strong>{search ? 'No matching transactions' : 'No transactions yet'}</strong>
          <span>{search ? 'Try another order, payment ID, or customer.' : 'Payment records will appear here when customers place orders.'}</span>
        </div>
      ) : (
        <div className="tm-table-wrap">
          <table className="tm-table">
            <thead>
              <tr>
                <th>Order / Payment</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Payment status</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order._id}>
                  <td>
                    <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                    <small>{order.payment?.razorpayPaymentId || order.payment?.razorpayOrderId || 'No gateway reference'}</small>
                  </td>
                  <td>
                    <strong>{order.user?.name || 'Customer'}</strong>
                    <small>{order.user?.email || '—'}</small>
                  </td>
                  <td>{formatDate(order.payment?.paidAt || order.createdAt)}</td>
                  <td>{order.payment?.provider || '—'}</td>
                  <td className="tm-amount">
                    {formatCurrency(order.payment?.amount ?? order.subtotal - (order.discount || 0) + (order.shipping || 0))}
                  </td>
                  <td><span className={statusClass(order.payment?.status)}>{order.payment?.status || 'PENDING'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default TransactionsManager;
