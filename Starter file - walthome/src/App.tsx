import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownRight, ArrowRight, Check, ChevronDown, Heart, Menu, Minus, Plus, Search, ShoppingBag, X } from "lucide-react";
import { Link, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import ClothingRailHero, { type GarmentKind, type RailGarment } from "../components/ui/product-rail-gallery";
import { products, type Product } from "./data/products";

type CartLine = { product: Product; quantity: number; size: string };
const garmentKind = (type: string): GarmentKind => {
  if (type === "Outerwear") return "coat";
  if (type === "Knitwear") return "knit";
  if (type === "Shirts") return "shirt";
  return "tee";
};
const garmentColors: Record<string, string> = {
  Chalk: "#e7e2d9",
  Stone: "#b2aa9c",
  Oat: "#c5b7a3",
  Olive: "#777b57",
  Ink: "#333431",
  "Washed blue": "#63798a",
  Ecru: "#ded8cb",
  Cocoa: "#725b4f",
};
const railItems: RailGarment[] = products.map((product) => ({
  id: product.id,
  name: product.name,
  description: product.description,
  kind: garmentKind(product.type),
  color: garmentColors[product.color] ?? "#b5afa4",
  tag: `$${product.price}`,
  details: [product.color, product.type, "Made for repeat wear"],
}));

const readStored = <T,>(key: string, fallback: T): T => {
  try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved) as T : fallback; } catch { return fallback; }
};

function App() {
  const [cart, setCart] = useState<CartLine[]>(() => readStored("form-cart", []));
  const [wishlist, setWishlist] = useState<string[]>(() => readStored("form-wishlist", []));
  const [selected, setSelected] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => { localStorage.setItem("form-cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem("form-wishlist", JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); setMobileOpen(false); }, [location.pathname]);

  const announce = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  };
  const addToCart = (product: Product, size = "M") => {
    setCart((current) => {
      const match = current.find((line) => line.product.id === product.id && line.size === size);
      return match ? current.map((line) => line === match ? { ...line, quantity: line.quantity + 1 } : line) : [...current, { product, size, quantity: 1 }];
    });
    setSelected(null);
    setCartOpen(true);
  };
  const updateQuantity = (id: string, size: string, delta: number) => setCart((current) => current.map((line) => line.product.id === id && line.size === size ? { ...line, quantity: line.quantity + delta } : line).filter((line) => line.quantity > 0));
  const toggleWish = (id: string) => setWishlist((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);

  return (
    <>
      <div className="announcement"><span>COMPLIMENTARY SHIPPING ON ORDERS OVER $200</span><span className="announcement-right">COMPLIMENTARY SHIPPING · US & CANADA</span></div>
      <header className="site-header">
        <button className="icon-button mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen ? <X /> : <Menu />}</button>
        <nav className={`nav-left ${mobileOpen ? "nav-open" : ""}`} aria-label="Main navigation"><a href="/shop?category=New" onClick={(event) => { event.preventDefault(); navigate("/shop?category=New"); }}>NEW ARRIVALS</a><Link to="/shop">CLOTHING</Link><a href="#journal">JOURNAL</a></nav>
        <Link className="brand" to="/" aria-label="Form Atelier home"><span>FORM</span><i>ATELIER</i></Link>
        <div className="nav-right"><button className="nav-search" onClick={() => setSearchOpen(!searchOpen)} aria-label="Search"><Search size={16} /><span>SEARCH</span></button><button className="icon-button wishlist-nav" aria-label={`Wishlist with ${wishlist.length} items`} onClick={() => navigate("/shop?wish=true")}><Heart size={18} /><small>{wishlist.length || ""}</small></button><button className="icon-button bag-button" onClick={() => setCartOpen(true)} aria-label={`Shopping bag with ${cart.reduce((sum, line) => sum + line.quantity, 0)} items`}><ShoppingBag size={18} /><small>{cart.reduce((sum, line) => sum + line.quantity, 0)}</small></button></div>
      </header>
      <AnimatePresence>{searchOpen && <motion.div className="search-panel" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}><Search size={18} /><input autoFocus placeholder="Search the collection" onKeyDown={(event) => { if (event.key === "Enter") { navigate(`/shop?q=${encodeURIComponent(event.currentTarget.value)}`); setSearchOpen(false); } }} /><button onClick={() => setSearchOpen(false)} aria-label="Close search"><X size={18} /></button></motion.div>}</AnimatePresence>

      <Routes>
        <Route path="/" element={<Home onSelect={setSelected} wishlist={wishlist} onWish={toggleWish} onSubscribe={() => announce("You're on the list. See you soon.")} />} />
        <Route path="/shop" element={<Shop onSelect={setSelected} wishlist={wishlist} onWish={toggleWish} />} />
        <Route path="/product/:id" element={<ProductPage onAdd={addToCart} />} />
        <Route path="*" element={<Home onSelect={setSelected} wishlist={wishlist} onWish={toggleWish} onSubscribe={announce} />} />
      </Routes>
      <Footer />
      <AnimatePresence>
        {selected && <QuickView product={selected} onClose={() => setSelected(null)} onAdd={addToCart} />}
        {cartOpen && <CartDrawer cart={cart} onClose={() => setCartOpen(false)} onQuantity={updateQuantity} onCheckout={() => { setCartOpen(false); announce("Checkout is being prepared."); }} />}
        {toast && <motion.div className="toast" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}><Check size={16} />{toast}</motion.div>}
      </AnimatePresence>
    </>
  );
}

function Home({ onSelect, wishlist, onWish, onSubscribe }: { onSelect: (p: Product) => void; wishlist: string[]; onWish: (id: string) => void; onSubscribe: (value: string) => void }) {
  return <main>
    <section className="hero">
      <img className="hero-image" src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=2400&q=90" alt="Model in a sculptural neutral look against a sunlit wall" />
      <div className="hero-shade" />
      <div className="hero-copy"><p className="eyebrow light">SPRING / SUMMER 2026 · A STUDY IN FORM</p><h1>Ease, with<br /><em>intention.</em></h1><p className="hero-sub">Thoughtful pieces for the life you actually live.</p><Link className="button button-light" to="/shop">EXPLORE THE COLLECTION <ArrowRight size={15} /></Link></div>
      <div className="hero-caption"><span>CHAPTER 04</span><span>THE EVERYDAY, RECONSIDERED</span></div>
      <div className="hero-pagination"><b>01</b><i />04</div>
      <a className="hero-scroll" href="#collection">SCROLL TO DISCOVER <span>↓</span></a>
    </section>
    <div className="ticker"><div>MADE WITH INTENTION <i>✳</i> WORN ON REPEAT <i>✳</i> LESS, BUT BETTER <i>✳</i> MADE WITH INTENTION <i>✳</i> WORN ON REPEAT <i>✳</i> LESS, BUT BETTER <i>✳</i></div></div>
    <ClothingRailHero
      className="gallery-section"
      items={railItems}
      eyebrow="THE FORM STUDY · NEW SEASON"
      heading="Considered, in motion."
      caption="Brush along the rail, slide a hanger, and lift a piece to see it turn."
      autoplay
      interval={3200}
      hanger="wood"
      action={<Link className="button button-dark" to="/shop">SHOP THE COLLECTION <ArrowRight size={15} /></Link>}
    />
    <section id="collection" className="collection-section">
      <div className="section-top"><div><p className="eyebrow">THE PIECES TO KEEP</p><h2>New things, <em>good things.</em></h2></div><Link className="text-link" to="/shop">SHOP ALL <ArrowDownRight size={17} /></Link></div>
      <div className="product-grid">{products.slice(0, 4).map((product, index) => <ProductCard key={product.id} product={product} index={index} onSelect={onSelect} isWished={wishlist.includes(product.id)} onWish={onWish} />)}</div>
    </section>
    <section className="category-section"><div className="category-copy"><p className="eyebrow light">DRESS FOR YOUR OWN PACE</p><h2>Less noise.<br /><em>More feeling.</em></h2><p>Clothes with a point of view, not a sell-by date. Find the pieces that feel like you.</p><Link className="button button-outline-light" to="/shop">DISCOVER YOUR UNIFORM <ArrowRight size={15} /></Link></div><Link className="category-tile women-tile" to="/shop?category=Tops"><img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85" alt="Woman wearing modern neutral layers" /><span>01 — WOMENSWEAR</span></Link><Link className="category-tile men-tile" to="/shop?category=Outerwear"><img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=85" alt="Portrait of a model in contemporary tailoring" /><span>02 — THE UNISEX EDIT</span></Link></section>
    <section id="journal" className="journal-section"><div className="journal-image"><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=85" alt="An editorial moment in the city" /><span className="image-index">FORM JOURNAL · VOL. 04</span></div><div className="journal-copy"><p className="eyebrow">A NOTE ON GETTING DRESSED</p><h2>The beauty of<br /><em>not trying too hard.</em></h2><p>Good clothes aren't the story. They're what let you get on with it. Our latest journal is an ode to getting dressed without overthinking.</p><a className="text-link" href="#newsletter">READ THE STORY <ArrowDownRight size={17} /></a><div className="journal-mark">F—04</div></div></section>
    <section className="quote-section"><span className="quote-mark">“</span><blockquote>These are the pieces that make everything else in my wardrobe make sense.</blockquote><div className="quote-byline"><span className="quote-line" /> A NOTE FROM JULIA, NEW YORK <span className="quote-stars">★★★★★</span></div></section>
    <section id="newsletter" className="newsletter"><div><p className="eyebrow">LETTERS FROM THE STUDIO</p><h2>A little more <em>considered.</em></h2><p>New work, small thoughts, and the occasional very good thing. Infrequently, always with care.</p></div><form onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); onSubscribe(String(data.get("email") || "")); event.currentTarget.reset(); }}><label className="sr-only" htmlFor="newsletter-email">Your email address</label><input id="newsletter-email" name="email" type="email" placeholder="Your email address" required /><button aria-label="Subscribe"><ArrowRight size={19} /></button><small>By subscribing, you agree to our <a href="#footer">privacy policy.</a></small></form></section>
  </main>;
}

function ProductCard({ product, index, onSelect, isWished, onWish }: { product: Product; index: number; onSelect: (p: Product) => void; isWished: boolean; onWish: (id: string) => void }) {
  return <motion.article className="product-card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ delay: index * 0.07 }}>
    <button className="product-image" onClick={() => onSelect(product)} aria-label={`Quick view ${product.name}`}><img src={product.image} alt={product.name} loading="lazy" />{product.tag && <span className="product-tag">{product.tag}</span>}<span className="quick-add">QUICK VIEW <ArrowDownRight size={14} /></span></button>
    <button className={`wish-button ${isWished ? "wished" : ""}`} onClick={() => onWish(product.id)} aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}><Heart size={16} fill={isWished ? "currentColor" : "none"} /></button>
    <div className="product-copy"><div><h3>{product.name}</h3><span>{product.color}</span></div><b>${product.price}</b></div>
  </motion.article>;
}

function Shop({ onSelect, wishlist, onWish }: { onSelect: (p: Product) => void; wishlist: string[]; onWish: (id: string) => void }) {
  const params = new URLSearchParams(useLocation().search);
  const [category, setCategory] = useState(params.get("category") ?? "All");
  const [sort, setSort] = useState("Featured");
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [maxPrice, setMaxPrice] = useState(400);
  const [filterOpen, setFilterOpen] = useState(false);
  const categories = ["All", "Shirts", "Trousers", "Knitwear", "Outerwear", "Tops", "Denim"];
  const filtered = useMemo(() => {
    const list = products.filter((p) => (category === "All" || category === "New" || p.type === category) && p.price <= maxPrice && `${p.name} ${p.type} ${p.color}`.toLowerCase().includes(query.toLowerCase()) && (!params.get("wish") || wishlist.includes(p.id)));
    if (sort === "Price: low to high") list.sort((a, b) => a.price - b.price);
    if (sort === "Price: high to low") list.sort((a, b) => b.price - a.price);
    return list;
  }, [category, maxPrice, query, sort, wishlist]);
  return <main className="shop-page"><div className="shop-intro"><p className="eyebrow">FORM ATELIER · COLLECTION 04</p><h1>Objects for<br /><em>every day.</em></h1><p>A quieter kind of wardrobe. Designed to go with you.</p></div><div className="shop-toolbar"><span>{filtered.length} PIECES</span><div className="shop-filters"><button onClick={() => setFilterOpen(!filterOpen)}>FILTER & SORT <ChevronDown size={14} /></button><select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products"><option>Featured</option><option>Price: low to high</option><option>Price: high to low</option></select></div></div>{filterOpen && <div className="filter-panel"><div className="filter-categories"><span className="eyebrow">CATEGORY</span>{categories.map((item) => <button className={category === item ? "active" : ""} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div><label className="price-filter">MAXIMUM PRICE <b>${maxPrice}</b><input type="range" min="60" max="400" step="10" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} /></label><label className="shop-search"><Search size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search pieces" /></label></div>}<div className="shop-grid">{filtered.map((product, i) => <ProductCard key={product.id} product={product} index={i} onSelect={onSelect} isWished={wishlist.includes(product.id)} onWish={onWish} />)}</div>{filtered.length === 0 && <div className="empty-shop"><p>No pieces found.</p><button className="text-link" onClick={() => { setCategory("All"); setQuery(""); }}>CLEAR FILTERS <ArrowRight size={15} /></button></div>}</main>;
}

function ProductPage({ onAdd }: { onAdd: (p: Product, size?: string) => void }) {
  const { id } = useParams();
  const product = products.find((item) => item.id === id);
  const [size, setSize] = useState("M");
  if (!product) return <main className="shop-page"><h1>Piece not found.</h1><Link to="/shop" className="text-link">BACK TO COLLECTION <ArrowRight size={15} /></Link></main>;
  return <main className="detail-page"><div className="detail-gallery"><img src={product.image} alt={`${product.name} front view`} /><img src={product.back} alt={`${product.name} alternate view`} /></div><div className="detail-info"><p className="eyebrow">{product.type} · {product.color}</p><h1>{product.name}</h1><b>${product.price}</b><p>{product.description}</p><span className="eyebrow size-label">SELECT SIZE</span><div className="size-row">{["XS", "S", "M", "L", "XL"].map((item) => <button key={item} className={size === item ? "selected" : ""} onClick={() => setSize(item)}>{item}</button>)}</div><button className="button button-dark full-button" onClick={() => onAdd(product, size)}>ADD TO BAG — ${product.price} <ArrowRight size={16} /></button><p className="detail-note">Complimentary shipping over $200. Easy returns within 30 days.</p></div></main>;
}

function QuickView({ product, onClose, onAdd }: { product: Product; onClose: () => void; onAdd: (p: Product, size?: string) => void }) {
  const [size, setSize] = useState("M");
  return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><motion.section className="quick-modal" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} role="dialog" aria-modal="true" aria-label={`Quick view ${product.name}`}><button className="modal-close" onClick={onClose} aria-label="Close"><X /></button><img src={product.image} alt={product.name} /><div className="quick-info"><p className="eyebrow">{product.type} · {product.color}</p><h2>{product.name}</h2><b>${product.price}</b><p>{product.description}</p><span className="eyebrow size-label">SELECT SIZE</span><div className="size-row">{["XS", "S", "M", "L", "XL"].map((item) => <button key={item} className={size === item ? "selected" : ""} onClick={() => setSize(item)}>{item}</button>)}</div><button className="button button-dark full-button" onClick={() => onAdd(product, size)}>ADD TO BAG <ArrowRight size={16} /></button><Link to={`/product/${product.id}`} className="text-link" onClick={onClose}>VIEW FULL DETAILS <ArrowDownRight size={16} /></Link></div></motion.section></motion.div>;
}

function CartDrawer({ cart, onClose, onQuantity, onCheckout }: { cart: CartLine[]; onClose: () => void; onQuantity: (id: string, size: string, delta: number) => void; onCheckout: () => void }) {
  const subtotal = cart.reduce((total, line) => total + line.product.price * line.quantity, 0);
  return <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><motion.aside className="cart-drawer" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.28 }}><div className="drawer-heading"><div><p className="eyebrow">YOUR EDIT</p><h2>Shopping bag <span>({cart.reduce((n, line) => n + line.quantity, 0)})</span></h2></div><button className="icon-button" onClick={onClose} aria-label="Close bag"><X /></button></div>{cart.length === 0 ? <div className="cart-empty"><ShoppingBag size={28} /><p>Your bag is taking a quiet moment.</p><button className="button button-dark" onClick={onClose}>KEEP EXPLORING <ArrowRight size={15} /></button></div> : <><div className="cart-lines">{cart.map((line) => <article className="cart-line" key={`${line.product.id}-${line.size}`}><img src={line.product.image} alt={line.product.name} /><div className="cart-line-copy"><b>{line.product.name}</b><span>{line.product.color} · {line.size}</span><div className="quantity"><button aria-label="Decrease quantity" onClick={() => onQuantity(line.product.id, line.size, -1)}><Minus size={13} /></button><span>{line.quantity}</span><button aria-label="Increase quantity" onClick={() => onQuantity(line.product.id, line.size, 1)}><Plus size={13} /></button></div></div><b>${line.product.price * line.quantity}</b></article>)}</div><div className="cart-summary"><p><span>Subtotal</span><b>${subtotal}</b></p><span className="shipping-message">{subtotal >= 200 ? "Complimentary shipping is on us." : `You're $${200 - subtotal} away from complimentary shipping.`}</span><button className="button button-dark full-button" onClick={onCheckout}>CONTINUE TO CHECKOUT <ArrowRight size={16} /></button><small>Taxes and shipping calculated at checkout.</small></div></>}</motion.aside></motion.div>;
}

function Footer() {
  return <footer id="footer" className="site-footer"><div className="footer-top"><div><Link className="brand footer-brand" to="/"><span>FORM</span><i>ATELIER</i></Link><p>Less, but better.<br />Made to be lived in.</p></div><div className="footer-links"><div><span className="eyebrow">EXPLORE</span><Link to="/shop">Shop all</Link><Link to="/shop">New arrivals</Link><a href="#journal">Journal</a></div><div><span className="eyebrow">THE DETAILS</span><a href="#footer">Shipping & returns</a><a href="#footer">Our materials</a><a href="mailto:hello@formatelier.com">Get in touch</a></div><div><span className="eyebrow">FOLLOW ALONG</span><a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram ↗</a><a href="https://pinterest.com" target="_blank" rel="noreferrer">Pinterest ↗</a></div></div></div><div className="footer-bottom"><span>© 2026 FORM ATELIER</span><span>MADE SLOWLY, WORN OFTEN.</span><a href="#footer">PRIVACY &nbsp;·&nbsp; TERMS</a></div></footer>;
}

export default App;
