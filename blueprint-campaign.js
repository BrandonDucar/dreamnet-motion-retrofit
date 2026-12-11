const campaign = 'motion_blueprint_sample_20261211';
const sourceLine = '\r\n\r\nSource: Facebook storyboard reel (Dec 11, 2026)';
const query = new URLSearchParams(window.location.search);

function hasExactly(name, expected) {
  const values = query.getAll(name);
  return values.length === 1 && values[0] === expected;
}

if (hasExactly('utm_source', 'facebook') &&
    hasExactly('utm_medium', 'organic_social') &&
    hasExactly('utm_campaign', campaign)) {
  for (const link of document.querySelectorAll('[data-blueprint-offer]')) {
    const destination = new URL(link.href);
    destination.searchParams.set('ref', campaign);
    link.href = destination.href;
  }
}

if (hasExactly('ref', campaign)) {
  const checkout = document.querySelector('[data-blueprint-checkout]');
  if (checkout) {
    const destination = new URL(checkout.href);
    destination.searchParams.set('client_reference_id', campaign);
    checkout.href = destination.href;
  }

  for (const link of document.querySelectorAll('[data-blueprint-inquiry]')) {
    const draft = new URL(link.href);
    draft.searchParams.set('body', draft.searchParams.get('body') + sourceLine);
    draft.search = draft.searchParams.toString().replaceAll('+', '%20');
    link.href = draft.href;
  }
}
