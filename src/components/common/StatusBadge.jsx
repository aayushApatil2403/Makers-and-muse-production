import React from 'react';

const STYLES = {
  Delivered: 'bg-sage text-sage-deep',
  Approved: 'bg-sage text-sage-deep',
  Active: 'bg-sage text-sage-deep',
  Resolved: 'bg-sage text-sage-deep',
  Accepted: 'bg-sage text-sage-deep',
  Processing: 'bg-[#F5E6CC] text-[#7D5524]',
  Pending: 'bg-[#F5E6CC] text-[#7D5524]',
  'In Review': 'bg-[#F2E5D5] text-[#6B4A2E]',
  Shipped: 'bg-[#E5E0D8] text-[#4E4237]',
  Cancelled: 'bg-[#F3DFD5] text-[#8B4429]',
  Rejected: 'bg-[#F3DFD5] text-[#8B4429]',
  Suspended: 'bg-[#F3DFD5] text-[#8B4429]',
  Inactive: 'bg-[#EAE3DA] text-[#6E6053]',
};

export default function StatusBadge({ status }) {
  const cls = STYLES[status] || 'bg-beige text-brown-dark';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}>
      {status}
    </span>
  );
}
