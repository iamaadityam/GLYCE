// Products the storefront can sell. Prices are in paise (₹1,500 = 150000), the unit Razorpay uses.
// These prices are for display only: the server must price every order from its own copy of the catalog,
// so nobody can change the amount from the browser.

export const PRODUCTS = {
  'edge-2-liquid-noir': {
    id: 'edge-2-liquid-noir',
    name: 'Glyce Edge 2.0',
    variant: 'Liquid Noir',
    price: 150000,
    image: 'assets/images/top.jpg',
  },
};

export const product = id => PRODUCTS[id] || null;
