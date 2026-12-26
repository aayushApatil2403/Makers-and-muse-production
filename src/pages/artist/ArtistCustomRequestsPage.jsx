import {api} from '../../config/firebase';
import React from 'react';
import { Check, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import StatusBadge from '../../components/common/StatusBadge';

export default function ArtistCustomRequestsPage() {
  const { customRequests,setCustomRequests,showToast,updateCustomRequestStatus } = useStore();
  React.useEffect(()=>{api('/custom-requests').then(setCustomRequests).catch(e=>showToast(e.message,'neutral'))},[]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl font-semibold text-brown-dark">Custom Requests</h1>
        <p className="text-sm text-ink-muted mt-1">Review personalised framing, sizing, and gifting briefs from buyers.</p>
      </div>
      <div className="space-y-4">
        {customRequests.map((req) => (
          <div key={req.id} className="mm-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-serif text-2xl font-semibold text-brown-dark">{req.productTitle}</span>
                <StatusBadge status={req.status} />
                <span className="text-xs text-ink-muted">{req.id} · {req.date}</span>
              </div>
              <p className="text-sm text-ink">{req.details}</p>
              <p className="text-xs text-ink-muted">Customer: <strong className="text-brown-dark">{req.customerName}</strong> · Proposed Budget: <strong className="text-brown-dark">{req.budget}</strong></p>
            </div>
            {req.status === 'Pending' && (
              <div className="flex gap-2 shrink-0">
                <button onClick={() => updateCustomRequestStatus(req.id, 'Accepted')} className="mm-btn-primary py-2 px-4 text-xs">
                  <Check className="w-3.5 h-3.5" /> Accept
                </button>
                <button
                  onClick={() => updateCustomRequestStatus(req.id, 'Rejected')}
                  className="rounded-full border border-[#D9B6A8] text-[#8B4429] px-4 py-2 text-xs font-medium hover:bg-[#F3DFD5] inline-flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" /> Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
