import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ShoppingBag, Search, UserRound, Menu, X, Minus, Plus, ArrowRight, Check } from 'lucide-react';
import './styles.css';

const VITE_SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const VITE_SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const fallbackProducts = [
  { id: 1, title: 'Nandi Mahakaal Tee', price: 1399, category: 'Tees', color: 'Ivory', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=90', stock_s: 8, stock_m: 12, stock_l: 10, stock_xl: 6 },
  { id: 2, title: 'Nandi Mahakaal Tee', price: 1399, category: 'Tees', color: 'Charcoal', image: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=90', stock_s: 7, stock_m: 10, stock_l: 9, stock_xl: 5 },
  { id: 3, title: 'Nandi Mahakaal Tee', price: 1399, category: 'Tees', color: 'Mauve', image: 'https://images.unsplash.com/photo-1583743814966-8936f37f4678?auto=format&fit=crop&w=900&q=90', stock_s: 6, stock_m: 11, stock_l: 8, stock_xl: 4 }
];

function App() {
  const [products, setProducts] = useState(fallbackProducts);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [size, setSize] = useState('M');

  useEffect(() => {
    if (!VITE_SUPABASE_URL || !VITE_SUPABASE_ANON_KEY) return;
    fetch(`${VITE_SUPABASE_URL}/rest/v1/products?select=*`, {
      headers: { apikey: VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${VITE_SUPABASE_ANON_KEY}` }
    }).then(r => r.ok ? r.json() : []).then(data => data.length && setProducts(data)).catch(() => {});
  }, []);

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.qty, 0), [cart]);

  const addToCart = (product) => {
    setCart(items => {
      const key = `${product.id}-${size}`;
      const found = items.find(item => item.key === key);
      return found
        ? items.map(item => item.key === key ? { ...item, qty: item.qty + 1 } : item)
        : [...items, { ...product, size, qty: 1, key }];
    });
    setCartOpen(true);
  };

  const updateQty = (key, delta) => setCart(items => items.map(item => item.key === key ? { ...item, qty: Math.max(1, item.qty + delta) } : item));

  const submitOrder = async (event) => {
    event.preventEvent?.();
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const order = {
      customer_name: form.get('name'), email: form.get('email'), phone: form.get('phone'),
      shipping_address: form.get('address'), items_json: JSON.stringify(cart),
      total_amount: subtotal, payment_method: form.get('payment'), status: 'Pending'
    };
    if (VITE_SUPABASE_URL && VITE_SUPABASE_ANON_KEY) {
      await fetch(`${VITE_SUPABASE_URL}/rest/v1/orders`, {
        method: 'POST', headers: { apikey: VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${VITE_SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(order)
      });
    }
    setCart([]); setCheckoutOpen(false); setCartOpen(false);
    alert('Order placed successfully. Jai Mahakaal!');
  };

  return (
    <>
      <header className="nav">
        <button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu /></button>
        <a className="brand" href="#top" aria-label="Nandi home">
          <span className="brand-mark">N</span><span>NANDI</span>
        </a>
        <nav className="nav-links"><a className="active" href="#top">HOME</a><a href="#shop">SHOP</a><a href="#story">OUR STORY</a><a href="#contact">CONTACT</a></nav>
        <div className="nav-actions"><button aria-label="Search"><Search /></button><button aria-label="Account"><UserRound /></button><button className="bag" aria-label="Shopping bag" onClick={() => setCartOpen(true)}><ShoppingBag /><b>{cart.reduce((n, i) => n + i.qty, 0)}</b></button></div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-content"><p className="eyebrow">ANCIENT ROOTS · MODERN FORM.</p><h1>WEAR THE LEGACY.</h1><p class="hero-copy">Ancient Indian heritage, reimagined for the modern generation.</p><a className="explore" href="#shop">EXPLORE THE DROP <ArrowRight /></a></div>
          <div className="drop">DROP 01 — COMING SOON</div>
        </section>

        <section id="shop" className="shop"><div className="section-heading"><p>DROP 01</p><h2>THE LEGACY COLLECTION</h2></div>
          <div className="product-grid">
            {products.map(product => <article className="product-card" key={product.id}>
              <button className="product-image" onClick={() => { setSelected(product); setSize('M'); }}><img src={product.image} alt={product.title} /><span>SELECT OPTIONS</span></button>
              <div className="product-meta"><div><p>{product.category} · {product.color || 'Limited'}</p><h3>{product.title}</h3></div><strong>₹{Number(product.price).toLocaleString('en-IN')}</strong></div>
            </article>)}
          </div>
        </section>

        <section id="story" className="story"><p>OUR STORY</p><h2>ROOTED IN LEGEND.<br/>MADE FOR THE PRESENT.</h2><div>Nandi embodies strength, devotion and timeless Indian symbolism—translated into everyday uniform.</div></section>
      </main>

      {selected && <div className="modal-backdrop" onMouseDown={() => setSelected(null)}><div className="product-modal" onMouseDown={e => e.stopPropagation()}><button className="close" onClick={() => setSelected(null)}><X /></button><img src={selected.image} alt={selected.title}/><div className="modal-info"><p>{selected.category}</p><h2>{selected.title}</h2><strong>₹{Number(selected.price).toLocaleString('en-IN')}</strong><h4>SELECT SIZE</h4><div className="sizes">{['S','M','L','XL'].map(s => { const stock = selected[`stock_${s.toLowerCase()}`] ?? 8; return <button key={s} disabled={!stock} className={size === s ? 'chosen' : ''} onClick={() => setSize(s)}>{s}<small>{stock ? 'In stock' : 'Sold out'}</small></button>})}</div><button className="add" onClick={() => addToCart(selected)}>ADD TO BAG <ArrowRight /></button></div></div></div>}

      <aside className={`cart ${cartOpen ? 'open' : ''}`}><div className="cart-head"><h2>YOUR BAG <span>{cart.reduce((n,i)=>n+i.qty,0)}</span></h2><button onClick={() => setCartOpen(false)}><X /></button></div><div className="cart-items">{cart.length === 0 ? <div className="empty"><ShoppingBag/><p>Your bag is empty</p><button onClick={() => setCartOpen(false)}>CONTINUE SHOPPING</button></div> : cart.map(item => <div className="cart-item" key={item.key}><img src={item.image} alt=""/><div><h3>{item.title}</h3><p>{item.color || 'Limited'} / {item.size}</p><strong>₹{item.price.toLocaleString('en-IN')}</strong><div className="qty"><button onClick={() => updateQty(item.key,-1)}><Minus/></button><span>{item.qty}</span><button onClick={() => updateQty(item.key,1)}><Plus/></button></div></div></div>)}</div>{cart.length > 0 && <div className="cart-foot"><div><span>Subtotal</span><strong>₹{subtotal.toLocaleString('en-IN')} INR</strong></div><button onClick={() => setCheckoutOpen(true)}>CHECKOUT <ArrowRight /></button></div>}</aside>
      {cartOpen && <div className="shade" onClick={() => setCartOpen(false)} />}

      {checkoutOpen && <div className="modal-backdrop"><form className="checkout" onSubmit={submitOrder}><button type="button" className="close" onClick={() => setCheckoutOpen(false)}><X /></button><h2>CHECKOUT</h2><div className="checkout-grid"><label>Full name<input name="name" required /></label><label>Email<input name="email" type="email" required /></label><label>Phone<input name="phone" type="tel" required /></label><label>Shipping address<textarea name="address" required /></label><label>Payment<select name="payment"><option>COD</option><option>Prepaid</option></select></label></div><div className="checkout-total"><span>Total</span><strong>₹{subtotal.toLocaleString('en-IN')}</strong></div><button className="place" type="submit">PLACE ORDER <Check /></button></form></div>}

      <footer id="contact"><div class="footer-brand"><span>N</span><b>NANDI</b></div><p>© 2026 NANDI. ALL RIGHTS RESERVED.</p></footer>
      {menuOpen && <div className="mobile-menu"><button onClick={() => setMenuOpen(false)}><X /></button><a href="#top">HOME</a><a href="#shop">SHOP</a><a href="#story">OUR STORY</a><a href="#contact">CONTACT</a></div>}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App/>);
