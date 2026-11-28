import React, { useContext, useMemo, useState } from "react";
import { CartContext } from "../pages/cartcontext";
import { WishlistContext } from "./WishlistProvider";
import { Link } from "react-router-dom";
import { Heart, Eye, ShoppingCart, Search } from "lucide-react";

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "name", label: "Name A-Z" },
];

function titleCase(slug) {
  return String(slug || "")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function ProductCard({ item }) {
  const { addToCart } = useContext(CartContext);
  const { addToWishlist, removeFromWishlist, wishlistItems } =
    useContext(WishlistContext);
  const [added, setAdded] = useState(false);

  const oldPrice = Math.floor(item.price * 1.25);
  const discount = Math.round(((oldPrice - item.price) / oldPrice) * 100);
  const isInWishlist = wishlistItems && wishlistItems[item.id];
  const rating = Math.round(item.rating || 4);

  const handleAdd = () => {
    addToCart(item);
    setAdded(true);
    setTimeout(() => setAdded(false), 900);
  };

  const handleWishlist = () => {
    if (isInWishlist) removeFromWishlist(item.id);
    else addToWishlist(item);
  };

  return (
    <div className="ap-card">
      <div className="ap-img-wrap">
        <Link to={`/product/${item.id}`}>
          <img
            src={Array.isArray(item.images) ? item.images[0] : item.images}
            alt={item.title}
            className="ap-img"
            loading="lazy"
          />
        </Link>
        <span className="ap-discount">-{discount}%</span>
        {item.stock <= 5 && (
          <span className="ap-stock">
            {item.stock === 0 ? "Out of stock" : `Only ${item.stock} left`}
          </span>
        )}
        <div className="ap-icons">
          <button
            className={`ap-icon-btn ${isInWishlist ? "active" : ""}`}
            title={isInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
            onClick={handleWishlist}
          >
            <Heart
              size={16}
              color={isInWishlist ? "#DB4444" : "#555"}
              fill={isInWishlist ? "#DB4444" : "none"}
            />
          </button>
          <Link
            to={`/product/${item.id}`}
            className="ap-icon-btn"
            title="View Details"
          >
            <Eye size={16} color="#555" />
          </Link>
        </div>
      </div>
      <div className="ap-info">
        <span className="ap-category">{titleCase(item.category?.name)}</span>
        <Link to={`/product/${item.id}`} className="ap-title">
          {item.title}
        </Link>
        <div className="ap-rating">
          <span className="ap-stars">{"★".repeat(rating)}</span>
          <span className="ap-stars ap-stars-off">
            {"★".repeat(Math.max(0, 5 - rating))}
          </span>
          <span className="ap-reviews">({(item.rating || 0).toFixed(1)})</span>
        </div>
        <div className="ap-prices">
          <span className="ap-price">${item.price}</span>
          <span className="ap-oldprice">${oldPrice}</span>
        </div>
        <button
          className={`ap-cart ${added ? "ap-cart-added" : ""}`}
          onClick={handleAdd}
        >
          <ShoppingCart size={15} />
          {added ? "Added!" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}

function AllProducts() {
  const { products, isLoading } = useContext(CartContext);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");

  const categories = useMemo(() => {
    const set = new Set(
      (products || []).map((p) => p.category?.name).filter(Boolean)
    );
    return ["all", ...Array.from(set).sort()];
  }, [products]);

  const visible = useMemo(() => {
    let list = [...(products || [])];
    if (category !== "all") {
      list = list.filter((p) => p.category?.name === category);
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q)
      );
    }
    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case "name":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        break;
    }
    return list;
  }, [products, query, category, sort]);

  return (
    <div className="ap-page">
      <div className="ap-header">
        <div>
          <span className="ap-header-label">Our Products</span>
          <h1 className="ap-header-title">All Products</h1>
        </div>
        <span className="ap-count">
          {isLoading ? "Loading..." : `${visible.length} products`}
        </span>
      </div>

      <div className="ap-toolbar">
        <div className="ap-search">
          <Search size={16} color="#999" />
          <input
            type="text"
            placeholder="Search products..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="ap-sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="ap-cats">
        {categories.map((c) => (
          <button
            key={c}
            className={`ap-cat ${category === c ? "active" : ""}`}
            onClick={() => setCategory(c)}
          >
            {c === "all" ? "All" : titleCase(c)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="ap-empty">Loading products...</div>
      ) : visible.length === 0 ? (
        <div className="ap-empty">
          <h3>No products match your search</h3>
          <p>Try a different keyword or category.</p>
          <button
            className="ap-cat active"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="ap-grid">
          {visible.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <style>{`
        .ap-page {
          max-width: 1200px;
          margin: 0 auto;
          padding: 24px 20px 70px;
        }
        .ap-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 10px;
        }
        .ap-header-label {
          display: inline-block;
          font-size: 13px;
          font-weight: 600;
          color: #DB4444;
          border-left: 4px solid #DB4444;
          padding-left: 10px;
          margin-bottom: 6px;
        }
        .ap-header-title {
          margin: 0;
          font-size: 30px;
          font-weight: 700;
          color: #111;
        }
        .ap-count {
          font-size: 14px;
          color: #888;
          background: #f6f6f6;
          border-radius: 20px;
          padding: 6px 16px;
        }
        .ap-toolbar {
          display: flex;
          gap: 14px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }
        .ap-search {
          flex: 1;
          min-width: 220px;
          display: flex;
          align-items: center;
          gap: 10px;
          background: #f6f6f6;
          border: 1px solid #eee;
          border-radius: 10px;
          padding: 11px 14px;
        }
        .ap-search input {
          border: none;
          background: transparent;
          outline: none;
          font-size: 14px;
          width: 100%;
        }
        .ap-sort {
          border: 1px solid #eee;
          background: #f6f6f6;
          border-radius: 10px;
          padding: 11px 14px;
          font-size: 14px;
          color: #333;
          cursor: pointer;
          outline: none;
        }
        .ap-sort:focus, .ap-search:focus-within {
          border-color: #DB4444;
        }
        .ap-cats {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding-bottom: 8px;
          margin-bottom: 22px;
          scrollbar-width: thin;
        }
        .ap-cat {
          flex-shrink: 0;
          border: 1px solid #e5e5e5;
          background: #fff;
          color: #555;
          border-radius: 20px;
          padding: 7px 16px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s;
        }
        .ap-cat:hover {
          border-color: #DB4444;
          color: #DB4444;
        }
        .ap-cat.active {
          background: #DB4444;
          border-color: #DB4444;
          color: #fff;
        }
        .ap-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(215px, 1fr));
          gap: 22px;
        }
        .ap-card {
          background: #fff;
          border: 1px solid #f0f0f0;
          border-radius: 14px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: box-shadow 0.18s, transform 0.15s;
        }
        .ap-card:hover {
          box-shadow: 0 10px 30px rgba(219, 68, 68, 0.12);
          transform: translateY(-4px);
        }
        .ap-img-wrap {
          position: relative;
          height: 200px;
          background: #f7f7f7;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .ap-img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          transition: transform 0.2s;
        }
        .ap-card:hover .ap-img {
          transform: scale(1.05);
        }
        .ap-discount {
          position: absolute;
          top: 10px;
          left: 10px;
          background: #DB4444;
          color: #fff;
          font-size: 12px;
          font-weight: 700;
          border-radius: 6px;
          padding: 3px 9px;
        }
        .ap-stock {
          position: absolute;
          bottom: 10px;
          left: 10px;
          background: #fff3cd;
          color: #9a7b00;
          font-size: 11px;
          font-weight: 600;
          border-radius: 6px;
          padding: 3px 8px;
        }
        .ap-icons {
          position: absolute;
          top: 10px;
          right: 10px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .ap-icon-btn {
          background: #fff;
          border: none;
          border-radius: 50%;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.10);
          cursor: pointer;
          transition: transform 0.13s;
          text-decoration: none;
        }
        .ap-icon-btn:hover {
          transform: scale(1.12);
        }
        .ap-icon-btn.active {
          background: #fdeaea;
        }
        .ap-info {
          padding: 14px 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex: 1;
        }
        .ap-category {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.6px;
          text-transform: uppercase;
          color: #DB4444;
        }
        .ap-title {
          font-size: 14.5px;
          font-weight: 600;
          color: #1c1c1c;
          text-decoration: none;
          line-height: 1.35;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          min-height: 39px;
        }
        .ap-title:hover {
          color: #DB4444;
        }
        .ap-rating {
          font-size: 13px;
        }
        .ap-stars {
          color: #ffb400;
        }
        .ap-stars-off {
          color: #e3e3e3;
        }
        .ap-reviews {
          color: #999;
          font-size: 12px;
          margin-left: 5px;
        }
        .ap-prices {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .ap-price {
          color: #DB4444;
          font-weight: 700;
          font-size: 16px;
        }
        .ap-oldprice {
          color: #bbb;
          text-decoration: line-through;
          font-size: 13px;
        }
        .ap-cart {
          margin-top: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          background: #DB4444;
          color: #fff;
          border: none;
          border-radius: 8px;
          padding: 9px 0;
          font-weight: 600;
          font-size: 13.5px;
          cursor: pointer;
          transition: background 0.15s;
        }
        .ap-cart:hover {
          background: #B03A3A;
        }
        .ap-cart-added {
          background: #2e7d32;
        }
        .ap-empty {
          text-align: center;
          padding: 70px 20px;
          color: #888;
        }
        .ap-empty h3 {
          color: #333;
          margin-bottom: 6px;
        }
        .ap-empty .ap-cat {
          margin-top: 14px;
        }
        @media (max-width: 640px) {
          .ap-header-title { font-size: 24px; }
          .ap-grid { grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 14px; }
          .ap-img-wrap { height: 160px; }
        }
      `}</style>
    </div>
  );
}
export default AllProducts;
