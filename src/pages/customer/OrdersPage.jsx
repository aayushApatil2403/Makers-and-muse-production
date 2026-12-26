import {upload} from '../../config/files';
import { api } from '../../config/firebase';
import React, { useState } from 'react';
import { Package, Truck, CircleHelp, X, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../config/marketplace';
import StatusBadge from '../../components/common/StatusBadge';

const TABS = [
  'All',
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Expired',
];

export default function OrdersPage() {
  const { reloadOrders, showToast, orders, fileOrderComplaint } = useStore();
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [orderError, setOrderError] = useState('');
  async function loadOrders() {
    setOrdersLoading(true);
    setOrderError('');
    try {
      await reloadOrders();
    } catch (e) {
      setOrderError(e.message);
    } finally {
      setOrdersLoading(false);
    }
  }
  React.useEffect(() => {
    loadOrders();
  }, []);
  const [refunds, setRefunds] = useState([]);
  const loadRefunds = () =>
    api('/refunds')
      .then(setRefunds)
      .catch((e) => showToast(e.message, 'neutral'));
  React.useEffect(() => {
    loadRefunds();
  }, []);
  const [tab, setTab] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [actionModal, setActionModal] = useState(null); // { orderId, type }
  const [reason, setReason] = useState('');

  const filtered =
    tab === 'All'
      ? orders
      : orders.filter(
          (o) =>
            o.status.toUpperCase() === tab.toUpperCase() ||
            Object.values(o.fulfilment || {}).includes(tab),
        );

  const [requests, setRequests] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [before, setBefore] = useState(null);
  const [loadingRequests, setLoadingRequests] = useState(false);
  async function loadRequests(cursor) {
    setLoadingRequests(true);
    try {
      const rows = await api(
        '/my-requests' +
          (cursor ? '?before=' + encodeURIComponent(cursor) : ''),
      );
      setRequests((prev) => {
        const merged = new Map(prev.map((r) => [r.id, r]));
        rows.forEach((r) => merged.set(r.id, r));
        return [...merged.values()];
      });
      setBefore(rows.length === 30 ? rows.at(-1).id : null);
    } catch (e) {
      showToast(e.message, 'neutral');
    } finally {
      setLoadingRequests(false);
    }
  }
  React.useEffect(() => {
    loadRequests();
  }, []);
  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    if (!actionModal || submitting) return;
    if (!reason.trim()) return setRequestError('Describe what happened.');
    const { orderId, type } = actionModal;
    const attachment=new FormData(e.currentTarget).get('photo');
    const itemId = new FormData(e.currentTarget).get('itemId') || undefined;
    const itemTitle = orders
      .find((o) => o.id === orderId)
      ?.items.find((i) => i.id === itemId)?.title;
    setSubmitting(true);
    setRequestError('');
    try {
      const { id } = await fileOrderComplaint(
        orderId,
        type,
        reason.trim(),
        itemId,attachment?.size?await upload(attachment,"complaint"):undefined,
      );
      setRequests((prev) => [
        { id, order: orderId, type, status: 'OPEN', itemTitle },
        ...prev,
      ]);
      showToast('Request submitted');
      setActionModal(null);
      setReason('');
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown-dark">
          My Orders
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Track handmade pieces, request returns, or report damaged deliveries.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-2 text-xs font-medium border transition-colors ${
              tab === t
                ? 'bg-brown-dark text-ivory border-brown-dark'
                : 'bg-[#FFFDF9] text-brown-dark border-sand hover:bg-cream'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((order) => (
          <div key={order.id} className="mm-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand/50 pb-3">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-serif text-2xl font-semibold text-brown-dark">
                  #{order.id}
                </span>
                <StatusBadge status={order.status} />
                <span>{order.payment}</span>
                {order.refundStatus && (
                  <span className="mm-badge-gold">{order.refundStatus}</span>
                )}
              </div>
              <div className="text-xs text-ink-muted">
                Placed {order.date} · Total{' '}
                <strong className="text-brown-dark text-sm">
                  {formatCurrency(order.total)}
                </strong>
              </div>
            </div>

            {requests
              .filter((r) => r.order === order.id)
              .map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl bg-cream p-3 text-sm break-words"
                >
                  <strong>
                    {r.type} · {r.status}
                  </strong>{' '}
                  {r.itemTitle}
                  <p className="text-xs text-ink-muted">Reference #{r.id}</p>
                  {r.resolutionNote && <p>{r.resolutionNote}</p>}
                </div>
              ))}
            {refunds
              .filter((r) => r.order === order.id)
              .map((r) => (
                <p key={r.id}>
                  Refund {formatCurrency(r.amount / 100)} · {r.status}
                </p>
              ))}
            {order.payment === 'VERIFIED' && (
              <details>
                <summary>Request a refund</summary>
                <form
                  className="space-y-2"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const data = new FormData(form);
                    try {
                      await api('/refunds', {
                        order: order.id,
                        amount: Number(data.get('amount')),
                        reason: data.get('reason'),
                      });
                      form.reset();
                      await loadRefunds();
                    } catch (err) {
                      showToast(err.message, 'neutral');
                    }
                  }}
                >
                  <input
                    className="mm-input"
                    type="number"
                    min="1"
                    required
                    name="amount"
                    placeholder="Refund amount in paise"
                  />
                  <input
                    className="mm-input"
                    maxLength="120"
                    required
                    name="reason"
                    placeholder="Reason for refund"
                  />
                  <button className="mm-btn-secondary">
                    Submit for review
                  </button>
                </form>
              </details>
            )}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-3">
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 bg-cream/60 rounded-xl p-2 pr-4 border border-sand/50"
                  >
                    <img loading="lazy" decoding="async" src={item.image}
                      alt={item.title}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-brown-dark">
                        {item.title}
                      </p>
                      <p className="text-xs text-ink-muted">
                        Qty {item.qty} · {formatCurrency(item.price)}{' '}
                        {item.fulfilment && ` · ${item.fulfilment}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                {['AWAITING_PAYMENT', 'REJECTED', 'CORRECTION'].includes(
                  order.payment,
                ) &&
                  order.deadline > Date.now() && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await api('/orders/' + order.id + '/submissions', {
                            utr: e.currentTarget.utr.value,
                          });
                          await reloadOrders();
                        } catch (err) {
                          showToast(err.message, 'neutral');
                        }
                      }}
                    >
                      <details>
                        <summary>Payment instructions</summary>
                        <img loading="lazy" decoding="async" className="w-40"
                          src={order.settings.qr}
                          alt="Merchant QR"
                        />
                        <p>
                          {order.settings.merchant} · {order.settings.upi} ·{' '}
                          {new Date(order.deadline).toLocaleString()}
                        </p>
                        <p>
                          If you already paid, submit your reference only. Do
                          not pay twice.
                        </p>
                      </details>
                      <input
                        className="mm-input"
                        name="utr"
                        placeholder="12-digit UTR"
                        required
                      />
                      <button className="mm-btn-secondary">
                        Submit for review
                      </button>
                    </form>
                  )}
                <button
                  onClick={() => setSelectedOrder(order)}
                  className="mm-btn-secondary py-1.5 px-3.5 text-xs"
                >
                  <Truck className="w-3.5 h-3.5" /> Track &amp; Details
                </button>
                {order.payment === 'VERIFIED' && (
                  <button
                    className="mm-btn-secondary py-1.5 px-3.5 text-xs"
                    onClick={() =>
                      setActionModal({
                        orderId: order.id,
                        type: 'Return Request',
                      })
                    }
                  >
                    <CircleHelp className="w-4 h-4" /> Return or get help
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {ordersLoading && <p role="status">Loading your orders…</p>}
        {orderError && (
          <p role="alert">
            {orderError}{' '}
            <button className="underline" onClick={loadOrders}>
              Retry
            </button>
          </p>
        )}
        {!ordersLoading && !orderError && filtered.length === 0 && (
          <div className="mm-card p-10 text-center text-sm text-ink-muted">
            No orders in this status yet.
          </div>
        )}
      </div>

      {before && (
        <button
          className="mm-btn-secondary"
          disabled={loadingRequests}
          onClick={() => loadRequests(before)}
        >
          Load older requests
        </button>
      )}
      {/* Track Order Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brown-dark/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#FFFDF9] border border-sand shadow-elevated p-6 space-y-5 animate-fade-up">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-brown-dark inline-flex items-center gap-2">
                <Package className="w-5 h-5 text-gold" /> Order #
                {selectedOrder.id}
              </h3>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 text-ink-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              {selectedOrder.trackingSteps.map((step, i) => {
                const done =
                  i <= selectedOrder.currentStep &&
                  selectedOrder.status !== 'Cancelled';
                return (
                  <div key={step} className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${done ? 'bg-sage text-sage-deep' : 'bg-cream text-ink-muted'}`}
                    >
                      {done ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                    </div>
                    <span
                      className={`text-sm ${done ? 'font-medium text-brown-dark' : 'text-ink-muted'}`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="rounded-2xl bg-cream/60 border border-sand/60 p-4 text-xs space-y-1 text-ink-muted">
              <p>
                <strong className="text-brown-dark">Shipping Address:</strong>{' '}
                {selectedOrder.shippingAddress}
              </p>
              <p>
                <strong className="text-brown-dark">Payment:</strong>{' '}
                {selectedOrder.paymentMethod} · {selectedOrder.paymentStatus}
              </p>
              <p>
                <strong className="text-brown-dark">Refund Status:</strong>{' '}
                {refunds
                  .filter((r) => r.order === selectedOrder.id)
                  .map((r) => r.status)
                  .join(', ') || 'None requested'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Return / Refund / Damage Modal */}
      {actionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brown-dark/40 backdrop-blur-sm p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Help with your order"
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl bg-[#FFFDF9] border border-sand shadow-elevated p-6 space-y-4 animate-fade-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-brown-dark">
                Help with your order
              </h3>
              <button
                disabled={submitting}
                onClick={() => {
                  setActionModal(null);
                  setReason('');
                  setRequestError('');
                }}
                className="p-1 text-ink-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-ink-muted">
              Order #{actionModal.orderId}. Defective, damaged, missing, or
              incorrect handmade items (including custom items) are eligible for
              review for a remake or refund.{' '}
              <a
                className="underline"
                target="_blank"
                rel="noopener"
                href="/policies/return-and-refund-policy"
              >
                Read the return policy
              </a>
              .
            </p>
            <form onSubmit={handleSubmitComplaint} className="space-y-3">
              <label className="block text-sm">
                What do you need help with?
                <select
                  className="mm-input"
                  value={actionModal.type}
                  onChange={(e) =>
                    setActionModal({ ...actionModal, type: e.target.value })
                  }
                >
                  <option value="Return Request">Return an item</option>
                  <option value="Damaged Product">
                    Damaged or defective item
                  </option>
                  <option>Missing or incorrect item</option>
                  <option value="Cancellation">Request cancellation</option>
                </select>
              </label>
              {actionModal.type !== 'Cancellation' && (
                <label className="block text-sm">
                  Affected item
                  <select className="mm-input" name="itemId">
                    <option value="">Entire order or gift box</option>
                    {orders
                      .find((o) => o.id === actionModal.orderId)
                      ?.items.map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.title}
                        </option>
                      ))}
                  </select>
                </label>
              )}
              {requestError && (
                <p role="alert" className="text-red-800">
                  {requestError}
                </p>
              )}
              <label className="block text-sm">Private photo (optional, up to 5 MB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="mm-input"/></label>
              <textarea
                required
                maxLength={1000}
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                aria-label="What happened?"
                placeholder="What happened? Tell us how we can help."
                className="mm-input resize-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="mm-btn-primary w-full"
              >
                {submitting ? 'Sending…' : 'Submit Request'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
