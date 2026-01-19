import { Routes, Route, Link, useLocation } from "react-router-dom";
import ProductListPage from "./pages/ProductListPage/ProductListPage";
import ProductDetailPage from "./pages/ProductDetailPage/ProductDetailPage";
import "./App.css";

const App: React.FC = () => {
  const location = useLocation();

  return (
    <div className="app-root">
      <div className="bg-orbit" />

      <header className="app-header">
        <div className="app-logo">
          MarketWatchr<span className="app-logo-dot" />
        </div>
        <nav className="app-nav">
          <button
            className="btn-secondary"
            onClick={() => {
              const html = document.documentElement;
              const theme = html.getAttribute("data-theme");
              html.setAttribute("data-theme", theme === "dark" ? "light" : "dark");
            }}
          >
            <i className="bi bi-moon-stars-fill"></i>
          </button>

          <Link
            to="/"
            className={
              "app-nav-link" +
              (location.pathname === "/" ? " app-nav-link--active" : "")
            }
          >
            Мониторинг
          </Link>
        </nav>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<ProductListPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
        </Routes>
      </main>

      <footer className="app-footer">
        <span className="app-footer-brand">MarketWatchr</span>
        <span className="app-footer-text">
          Внутренний сервис мониторинга цен и продаж
        </span>
      </footer>
    </div>
  );
};

export default App;
