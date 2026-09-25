/* NOVA MART – cart state (localStorage). */
const Cart = (() => {
  const KEY = "novamart_cart";
  const FREE_SHIPPING_OVER = 100;
  const SHIPPING_FEE = 7.99;

  const read = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  };
  const write = (items) => {
    localStorage.setItem(KEY, JSON.stringify(items));
    document.dispatchEvent(new CustomEvent("cart:change"));
  };
  const same = (a, b) => a.id === b.id && a.color === b.color && a.size === b.size;

  return {
    items: read,
    add(id, qty = 1, opts = {}) {
      const items = read();
      const line = { id: Number(id), qty, color: opts.color || null, size: opts.size || null };
      const existing = items.find((i) => same(i, line));
      if (existing) existing.qty = Math.min(existing.qty + qty, 99);
      else items.push(line);
      write(items);
    },
    setQty(index, qty) {
      const items = read();
      if (!items[index]) return;
      items[index].qty = Math.max(1, Math.min(99, qty));
      write(items);
    },
    remove(index) {
      const items = read();
      items.splice(index, 1);
      write(items);
    },
    clear: () => write([]),
    count: () => read().reduce((n, i) => n + i.qty, 0),
    subtotal: () => read().reduce((s, i) => s + (getProduct(i.id)?.price || 0) * i.qty, 0),
    shipping() {
      const s = this.subtotal();
      return s === 0 || s >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
    },
    total() { return this.subtotal() + this.shipping(); },
    FREE_SHIPPING_OVER,
  };
})();
