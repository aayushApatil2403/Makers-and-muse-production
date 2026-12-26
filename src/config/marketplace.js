// Central marketplace configuration.
// All unconfirmed legal/business details remain editable placeholders
// and must be reviewed before any production launch.

export const MARKETPLACE_CONFIG = {
  brandName: 'Makers & Muse',
  tagline: 'Discover Handmade Art. Support Artists. Own Something Unique.',
  commissionRate: 0.1, // 10% proposed platform commission (configurable)
  gstRate: 0.0, // Configurable placeholder; confirm applicable GST rules before launch
  standardShippingFee: 50,
  expressShippingFee: 100,
  freeShippingThreshold: 4000,
  currencySymbol: '₹',

  // Editable business & legal placeholders (do not treat as verified legal details)
  legal: {
    legalEntityName: 'Makers & Muse',
    businessAddress: '[REGISTERED_BUSINESS_ADDRESS, CITY, STATE, PINCODE, INDIA]',
    supportEmail: '[SUPPORT_EMAIL — e.g., support@makersandmuse.example]',
    legalEmail: '[LEGAL_EMAIL — e.g., legal@makersandmuse.example]',
    grievanceOfficerName: '[GRIEVANCE_OFFICER_NAME]',
    grievanceOfficerEmail: '[GRIEVANCE_OFFICER_EMAIL]',
    grievanceOfficerPhone: '[GRIEVANCE_OFFICER_PHONE]',
    grievanceWorkingHours: 'Monday to Friday, 10:00 AM – 6:00 PM IST (placeholder)',
    paymentGatewayName: '[AUTHORISED_PAYMENT_GATEWAY_PARTNER]',
    jurisdictionCity: '[APPLICABLE_CITY, STATE, INDIA]',
    lastUpdatedPlaceholder: '[LAST_UPDATED_DATE — Draft for Legal Review]',
    copyrightYear: '2026',
  },

  logoPath: '/assets/logo/makers-muse-logo.png?v=2',
};

export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return `${MARKETPLACE_CONFIG.currencySymbol}${num.toLocaleString('en-IN')}`;
};
