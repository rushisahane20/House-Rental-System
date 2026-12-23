const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const formatInr = (amount) =>
  `₹${(Number(amount) || 0).toLocaleString('en-IN')}`;

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'N/A';

const openPrintWindow = (title, bodyHtml) => {
  const win = window.open('', '_blank', 'width=860,height=920');
  if (!win) {
    window.alert('Please allow pop-ups in your browser to download or print the document.');
    return;
  }

  win.document.write(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; color: #0f172a; padding: 36px; background: #fff; line-height: 1.6; }
    .doc { max-width: 760px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #0a1628 0%, #0f213d 70%, #0f766e 100%); color: #fff; padding: 28px 32px; display: flex; justify-content: space-between; align-items: center; }
    .brand { font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
    .brand span { color: #2dd4bf; }
    .doc-type { text-align: right; }
    .doc-type strong { display: block; font-size: 16px; }
    .doc-type span { font-size: 12px; color: #cbd5e1; }
    .body { padding: 28px 32px; }
    .meta-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 24px; }
    .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; }
    .box h3 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; margin-bottom: 6px; }
    .box p { font-size: 13px; color: #334155; }
    .box strong { color: #0f213d; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { padding: 11px 14px; text-align: left; border-bottom: 1px solid #e2e8f0; font-size: 13.5px; }
    th { background: #f1f5f9; color: #475569; font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.04em; }
    .amount { text-align: right; font-weight: 700; color: #0f213d; }
    .total-row td { background: #f0fdfa; font-weight: 800; color: #0f766e; font-size: 15px; border-top: 2px solid #0d9488; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 700; background: #ccfbf1; color: #0f766e; }
    .clauses { margin-top: 20px; font-size: 12.5px; color: #475569; }
    .clauses li { margin-left: 18px; margin-bottom: 6px; }
    .signatures { display: grid; grid-template-columns: repeat(2, 1fr); gap: 36px; margin-top: 44px; padding-top: 16px; }
    .sig-line { border-top: 1px solid #94a3b8; padding-top: 8px; font-size: 12.5px; color: #475569; }
    .footer { padding: 16px 32px; background: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 11.5px; color: #64748b; display: flex; justify-content: space-between; }
    .print-bar { max-width: 760px; margin: 0 auto 16px; text-align: right; }
    .print-btn { background: #0d9488; color: #fff; border: none; padding: 10px 18px; border-radius: 8px; font-weight: 700; cursor: pointer; }
    @media print { .print-bar { display: none; } body { padding: 0; } .doc { border: none; } }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="print-btn" onclick="window.print()">Download / Print PDF</button>
  </div>
  ${bodyHtml}
</body>
</html>`);
  win.document.close();
};

export const downloadPaymentReceipt = (booking, fallbackTenant) => {
  const property = booking.property || {};
  const tenantName = booking.tenantName || booking.tenant?.name || fallbackTenant?.name || 'Tenant';
  const tenantEmail = booking.tenantEmail || booking.tenant?.email || fallbackTenant?.email || '';
  const tenantPhone = booking.tenantPhone || booking.tenant?.phone || fallbackTenant?.phone || '';
  const monthlyRent = Number(booking.monthlyRent) || 0;
  const securityDeposit = Number(booking.securityDeposit) || 0;
  const totalPaid = Number(booking.payableNow) || monthlyRent + securityDeposit;

  const html = `
  <div class="doc">
    <div class="header">
      <div class="brand">Rent<span>ify</span></div>
      <div class="doc-type">
        <strong>OFFICIAL PAYMENT RECEIPT</strong>
        <span>Booking ${escapeHtml(booking.bookingCode)}</span>
      </div>
    </div>
    <div class="body">
      <div class="meta-grid">
        <div class="box">
          <h3>Billed To (Tenant)</h3>
          <p><strong>${escapeHtml(tenantName)}</strong></p>
          <p>${escapeHtml(tenantEmail)}</p>
          <p>${escapeHtml(tenantPhone)}</p>
        </div>
        <div class="box">
          <h3>Payment Details</h3>
          <p>Status: <span class="badge">${escapeHtml(booking.paymentStatus || 'Paid')}</span></p>
          <p>Transaction ID: <strong>${escapeHtml(booking.razorpayPaymentId || 'Verified')}</strong></p>
          <p>Paid On: <strong>${formatDate(booking.paidAt || booking.updatedAt)}</strong></p>
        </div>
      </div>

      <div class="box" style="margin-bottom: 18px;">
        <h3>Rented Property</h3>
        <p><strong>${escapeHtml(property.title || 'Property Listing')}</strong></p>
        <p>${escapeHtml(property.address || property.location || '')}</p>
        <p>Move-in Date: <strong>${formatDate(booking.moveInDate)}</strong> &middot; Lease Term: <strong>${booking.rentalDuration || 12} Months</strong></p>
      </div>

      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th class="amount">Amount (INR)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>First Month&apos;s Rent</td>
            <td class="amount">${formatInr(monthlyRent)}</td>
          </tr>
          <tr>
            <td>Refundable Security Deposit</td>
            <td class="amount">${formatInr(securityDeposit)}</td>
          </tr>
          <tr class="total-row">
            <td>Total Paid</td>
            <td class="amount">${formatInr(totalPaid)}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="footer">
      <span>Rentify House Rental System &middot; Verified Digital Receipt</span>
      <span>Generated on ${formatDate(new Date())}</span>
    </div>
  </div>`;

  openPrintWindow(`Rentify Receipt - ${booking.bookingCode}`, html);
};

export const downloadRentalAgreement = (booking, fallbackUser) => {
  const property = booking.property || {};
  const tenantName = booking.tenantName || booking.tenant?.name || fallbackUser?.name || 'Tenant';
  const tenantEmail = booking.tenantEmail || booking.tenant?.email || fallbackUser?.email || '';
  const tenantPhone = booking.tenantPhone || booking.tenant?.phone || fallbackUser?.phone || '';
  const ownerName = booking.owner?.name || 'Property Owner (Rentify Verified)';
  const monthlyRent = Number(booking.monthlyRent) || 0;
  const securityDeposit = Number(booking.securityDeposit) || 0;
  const duration = Number(booking.rentalDuration) || 12;
  const estimatedTotal = Number(booking.estimatedTotal) || monthlyRent * duration + securityDeposit;

  const html = `
  <div class="doc">
    <div class="header">
      <div class="brand">Rent<span>ify</span></div>
      <div class="doc-type">
        <strong>RESIDENTIAL RENTAL AGREEMENT</strong>
        <span>Ref: ${escapeHtml(booking.bookingCode)}</span>
      </div>
    </div>
    <div class="body">
      <div class="meta-grid">
        <div class="box">
          <h3>Landlord / Property Owner</h3>
          <p><strong>${escapeHtml(ownerName)}</strong></p>
          <p>${escapeHtml(booking.owner?.email || 'Verified via Rentify')}</p>
        </div>
        <div class="box">
          <h3>Tenant</h3>
          <p><strong>${escapeHtml(tenantName)}</strong></p>
          <p>${escapeHtml(tenantEmail)}</p>
          <p>${escapeHtml(tenantPhone)}</p>
        </div>
      </div>

      <div class="box" style="margin-bottom: 18px;">
        <h3>Premises &amp; Lease Summary</h3>
        <p><strong>${escapeHtml(property.title || 'Residential Property')}</strong> (${escapeHtml(property.propertyType || property.type || 'Residential')})</p>
        <p>${escapeHtml(property.address || property.location || '')}</p>
        <p>Move-in Date: <strong>${formatDate(booking.moveInDate)}</strong> &middot; Duration: <strong>${duration} Months</strong> &middot; Occupants: <strong>${booking.numberOfTenants || 1}</strong></p>
      </div>

      <table>
        <thead>
          <tr>
            <th>Financial Term</th>
            <th class="amount">Amount (INR)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Monthly Rent (payable by the 5th of each month)</td>
            <td class="amount">${formatInr(monthlyRent)}</td>
          </tr>
          <tr>
            <td>Refundable Security Deposit</td>
            <td class="amount">${formatInr(securityDeposit)}</td>
          </tr>
          <tr class="total-row">
            <td>Estimated Total Lease Value (${duration} months + deposit)</td>
            <td class="amount">${formatInr(estimatedTotal)}</td>
          </tr>
        </tbody>
      </table>

      <div class="clauses">
        <strong>Standard Terms &amp; Conditions:</strong>
        <ol>
          <li>The premises shall be used strictly for residential purposes by the named tenant(s).</li>
          <li>The security deposit is refundable upon lease completion subject to property inspection and settlement of utility dues.</li>
          <li>Either party shall provide a minimum of 30 days&apos; prior written notice for early termination.</li>
          <li>Tenant agrees to maintain the premises in good condition and report maintenance issues promptly via Rentify.</li>
        </ol>
      </div>

      <div class="signatures">
        <div class="sig-line"><strong>Landlord Signature</strong><br/>${escapeHtml(ownerName)}</div>
        <div class="sig-line"><strong>Tenant Signature</strong><br/>${escapeHtml(tenantName)}</div>
      </div>
    </div>
    <div class="footer">
      <span>Rentify Digital Lease Summary &middot; Booking ${escapeHtml(booking.bookingCode)}</span>
      <span>Date: ${formatDate(new Date())}</span>
    </div>
  </div>`;

  openPrintWindow(`Rentify Rental Agreement - ${booking.bookingCode}`, html);
};
