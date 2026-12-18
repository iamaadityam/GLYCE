// Bag and checkout drawer. Reads the bag from store/cart.js and hands payment to store/payments.
// This file is UI only: no prices or payment logic live here.
import { cart } from './store/cart.js';
import { product } from './store/catalog.js';
import { formatMoney } from './store/money.js';
import { pay, METHODS, isPreview } from './store/payments/index.js';
import { STORE } from './store/config.js';

const $ = id => document.getElementById(id);
const drawer = $('drawer'), scrim = $('scrim'), form = $('order'), placeBtn = $('placeBtn'), err = $('oErr');
let busy = false, lastFocus = null;

// Payment choices come from config.js, so turning a method on or off is a config change.
$('payOpts').innerHTML = STORE.payments.methods.filter(m => METHODS[m]).map((m, i) =>
  `<label class="pay"><input type="radio" name="pay" value="${m}"${i ? '' : ' checked'}>${METHODS[m].label}<small>${METHODS[m].note}</small></label>`).join('');
$('payNote').textContent = isPreview()
  ? 'Preview checkout. No payment is taken and no order is sent.'
  : 'Online payments are processed securely by Razorpay.';

const method = () => (form.querySelector('input[name=pay]:checked') || {}).value;

function render() {
  const lines = cart.lines(), empty = !lines.length;
  $('bagCount').textContent = cart.count();
  $('lines').innerHTML = lines.map(l => `
    <div class="line" data-id="${l.id}">
      <img src="${l.product.image}" alt="">
      <div><strong>${l.product.name}</strong><br>${l.product.variant}<br><span class="price">${l.product.compareAt > l.product.price ? `<s><span class="vh">Was </span>${formatMoney(l.product.compareAt)}</s> <span class="vh">now </span>` : ''}${formatMoney(l.product.price)}</span><br><button class="rm" type="button" data-act="rm">Remove</button></div>
      <div class="qty"><button type="button" data-act="dec" aria-label="Fewer">−</button><span>${l.qty}</span><button type="button" data-act="inc" aria-label="More">+</button></div>
    </div>`).join('');
  $('empty').hidden = !empty;
  form.hidden = empty;
  const total = formatMoney(cart.total());
  $('total').textContent = total;
  if (!busy) placeBtn.textContent = METHODS[method()] && !METHODS[method()].online ? 'Place order' : 'Pay ' + total;
}

// The bag is modal (see the overlay helper in main.js): the page behind stays put and out of reach, and Back closes it.
function open() {
  if (!drawer.hidden) return;
  lastFocus = document.activeElement;
  drawer.hidden = false; scrim.hidden = false;
  window.glyceOverlay?.open([drawer, scrim], close);
  $('checkout').hidden = false; $('done').hidden = true; $('dTitle').textContent = 'Your bag';
  err.hidden = true;
  render();
  $('close').focus();
}
function close() {
  if (busy || drawer.hidden) return;
  drawer.hidden = true; scrim.hidden = true;
  drawer.style.removeProperty('--kb');
  window.glyceOverlay?.close();
  if (lastFocus) lastFocus.focus({ preventScroll: true });
}

function readCustomer() {
  const v = id => $(id).value.trim();
  const phone = v('fPhone').replace(/\D/g, '').slice(-10);
  const c = { name: v('fName'), phone, address: v('fAddr'), city: v('fCity'), pin: v('fPin') };
  let msg = '';
  if (!c.name) msg = 'Enter your name.';
  else if (!/^[6-9]\d{9}$/.test(phone)) msg = 'Enter a valid 10-digit mobile number.';
  else if (!c.address || !c.city) msg = 'Enter your full address and city.';
  else if (!/^\d{6}$/.test(c.pin)) msg = 'Enter a 6-digit PIN code.';
  return { customer: c, msg };
}

function showError(msg) { err.textContent = msg; err.hidden = !msg; }

function setBusy(on) {
  busy = on;
  placeBtn.disabled = on;
  form.querySelectorAll('input,textarea').forEach(el => { el.disabled = on; });
  if (on) placeBtn.textContent = 'Processing…'; else render();
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (busy || !cart.count()) return;
  const { customer, msg } = readCustomer();
  showError(msg);
  if (msg) return;

  const m = method(), summary = cart.lines().map(l => l.qty + ' × ' + l.product.name + ' in ' + l.product.variant).join(', ');
  const total = formatMoney(cart.total());
  setBusy(true);
  try {
    const res = await pay({ items: cart.items(), customer, method: m });
    if (res.status === 'cancelled') { showError('Payment cancelled. Your bag is still here.'); return; }
    cart.clear();
    $('checkout').hidden = true; $('done').hidden = false; $('dTitle').textContent = 'Thank you';
    $('doneTitle').textContent = res.status === 'paid' ? 'Payment received.' : 'Order placed.';
    $('doneMsg').textContent = summary + ', ' + total + (res.status === 'paid' ? ', paid by ' + METHODS[m].paidBy : ', cash on delivery') + '. Order ' + res.orderId + '.' + (isPreview() ? ' This is a preview, so no order was sent.' : '');
    $('doneClose').focus();
  } catch (x) {
    showError(x.message || 'Something went wrong. You have not been charged.');
  } finally {
    setBusy(false);
  }
});

$('lines').addEventListener('click', e => {
  const b = e.target.closest('button[data-act]'); if (!b) return;
  const id = b.closest('.line').dataset.id, it = cart.items().find(i => i.id === id);
  if (!it) return;
  if (b.dataset.act === 'rm') cart.remove(id);
  else cart.setQty(id, Math.max(1, it.qty + (b.dataset.act === 'inc' ? 1 : -1)));
});

document.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('click', () => {
  const id = b.dataset.buy;
  if (product(id) && !cart.items().some(i => i.id === id)) cart.add(id, 1);
  open();
}));
$('cartBtn').addEventListener('click', open);
$('close').addEventListener('click', close);
scrim.addEventListener('click', close);
$('doneClose').addEventListener('click', close);
$('emptyClose').addEventListener('click', close);
form.addEventListener('change', e => { if (e.target.name === 'pay') render(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) close(); });

// On-screen keyboard: the drawer is fixed to the layout viewport, which the keyboard doesn't shrink (iOS Safari, Chrome on
// Android). Pad the drawer's end by the part the keyboard covers so every field and Pay can scroll above it.
const vv = window.visualViewport;
if (vv) {
  const kb = () => {
    if (drawer.hidden || vv.scale > 1.05) return;
    const covered = drawer.getBoundingClientRect().bottom - (vv.offsetTop + vv.height);
    drawer.style.setProperty('--kb', Math.max(0, Math.round(covered)) + 'px');
  };
  vv.addEventListener('resize', kb); vv.addEventListener('scroll', kb);
}
drawer.addEventListener('focusin', e => {
  if (!e.target.matches('input:not([type=radio]),textarea') || !matchMedia('(pointer:coarse)').matches) return;
  setTimeout(() => e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300);
});

cart.subscribe(render);
render();
