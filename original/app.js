(() => {
  const toggle = document.querySelector('.mobile-toggle');
  const menu = document.querySelector('.mobile-nav');
  if (toggle && menu) {
    const setOpen = open => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      menu.hidden = !open;
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  }
  const copyright = document.querySelector('#copyright-year');
  if (copyright) copyright.textContent = String(new Date().getFullYear());
  const rfqForm = document.getElementById('rfq-form');
  if (rfqForm) {
    const result = document.getElementById('rfq-result');
    const summaryField = document.getElementById('rfq-summary');
    const feedback = document.getElementById('rfq-feedback');
    const value = (data, key) => String(data.get(key) || '').trim() || 'Not specified';
    rfqForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!rfqForm.reportValidity()) return;
      const data = new FormData(rfqForm);
      const lines = [
        'ORDERSHED — MANUFACTURING RFQ BRIEF',
        'Prepared locally; NOT YET SUBMITTED',
        '------------------------------------------',
        `Buyer: ${value(data,'fullName')}`,
        `Company: ${value(data,'company')}`,
        `Email: ${value(data,'email')}`,
        `Destination: ${value(data,'destination')}`,
        '',
        `Process: ${value(data,'process')}`,
        `Quantity: ${value(data,'quantity')}`,
        `Material: ${value(data,'material')}`,
        `Delivery target: ${value(data,'delivery')}`,
        `Drawing readiness: ${value(data,'drawing')}`,
        '',
        'PART / PROJECT DESCRIPTION',
        value(data,'description'),
        '',
        'QUALITY / INSPECTION REQUIREMENTS',
        value(data,'quality'),
        '',
        'NEXT STEP',
        'Schedule a secure RFQ review with OrderShed:',
        'https://calendly.com/nautomationlabs/nautomationlabs-discovery-call',
        'Share confidential CAD/drawings only through an agreed transfer channel.'
      ];
      summaryField.value = lines.join('\n');
      result.hidden = false;
      feedback.textContent = 'Your brief is ready. Nothing has been sent.';
      result.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
    document.getElementById('copy-rfq')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(summaryField.value);
        feedback.textContent = 'RFQ summary copied to clipboard.';
      } catch {
        summaryField.focus();
        summaryField.select();
        feedback.textContent = 'Select and copy the highlighted text to save your brief.';
      }
    });
    document.getElementById('download-rfq')?.addEventListener('click', () => {
      const blob = new Blob([summaryField.value], {type:'text/plain;charset=utf-8'});
      const href = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = href;
      link.download = 'OrderShed-RFQ-brief.txt';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(href);
      feedback.textContent = 'RFQ summary downloaded to your device.';
    });
  }
})();
