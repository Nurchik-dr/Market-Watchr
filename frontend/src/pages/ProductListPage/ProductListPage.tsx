import { useEffect, useMemo, useState } from "react";
import { fetchProducts } from "../../api";
import { Product, ProductStatus } from "../../types";
import StatusBadge from "../../components/StatusBadge/StatusBadge";
import { Link } from "react-router-dom";
import "./ProductListPage.css";
type ProductWithStatus = Product & { status: ProductStatus };

function getStatus(p: Product): ProductStatus {
    const prices = p.marketplaces.map((m) => m.price);
    const orders = p.marketplaces.map((m) => m.orders);

    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const minOrders = Math.min(...orders);
    const maxOrders = Math.max(...orders);
    const spread = maxPrice - minPrice;

    const mostExpensive = p.marketplaces.find((m) => m.price === maxPrice);
    if (mostExpensive && mostExpensive.orders === minOrders && spread > 40) {
        return "PRICE_LOSS";
    }

    const cheapest = p.marketplaces.find((m) => m.price === minPrice);
    if (cheapest && cheapest.orders === maxOrders && spread > 40) {
        return "PRICE_UP_POTENTIAL";
    }

    const totalOrders = orders.reduce((a, v) => a + v, 0);
    if (totalOrders < 60) return "SALES_LOSS";

    return "OK";
}

type SortKey = "name" | "priceAsc" | "priceDesc" | "ordersDesc" | "status";

const ProductListPage: React.FC = () => {
    const [rawProducts, setRawProducts] = useState<Product[]>([]);
    const [initialLoading, setInitialLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [marketFilter, setMarketFilter] = useState<string>("all");
    const [categoryFilter, setCategoryFilter] = useState<string>("all");
    const [statusFilter, setStatusFilter] = useState<ProductStatus | "all">("all");
    const [sort, setSort] = useState<SortKey>("status");
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

    // Первый загруз
    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const data = await fetchProducts();
                if (!active) return;
                setRawProducts(data);
                setError(null);
                setLastUpdated(new Date());
            } catch {
                if (!active) return;
                setError("Не удалось загрузить товары");
            } finally {
                if (active) setInitialLoading(false);
            }
        };

        load();

        // Автообновление каждые 15 секунд
        const interval = setInterval(load, 15000);

        return () => {
            active = false;
            clearInterval(interval);
        };
    }, []);

    const products: ProductWithStatus[] = useMemo(
        () =>
            rawProducts.map((p) => ({
                ...p,
                status: getStatus(p),
            })),
        [rawProducts]
    );

    const allMarketplaces = useMemo(() => {
        const set = new Set<string>();
        products.forEach((p) => p.marketplaces.forEach((m) => set.add(m.name)));
        return Array.from(set);
    }, [products]);

    const allCategories = useMemo(() => {
        const set = new Set<string>();
        products.forEach((p) => p.category && set.add(p.category));
        return Array.from(set);
    }, [products]);

    const filtered = useMemo(() => {
        let result = [...products];

        if (search) {
            const q = search.toLowerCase();
            result = result.filter((p) => p.name.toLowerCase().includes(q));
        }

        if (marketFilter !== "all") {
            result = result.filter((p) =>
                p.marketplaces.some((m) => m.name === marketFilter)
            );
        }

        if (categoryFilter !== "all") {
            result = result.filter((p) => p.category === categoryFilter);
        }

        if (statusFilter !== "all") {
            result = result.filter((p) => p.status === statusFilter);
        }

        switch (sort) {
            case "name":
                result.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case "priceAsc":
                result.sort((a, b) => {
                    const aMin = Math.min(...a.marketplaces.map((m) => m.price));
                    const bMin = Math.min(...b.marketplaces.map((m) => m.price));
                    return aMin - bMin;
                });
                break;
            case "priceDesc":
                result.sort((a, b) => {
                    const aMax = Math.max(...a.marketplaces.map((m) => m.price));
                    const bMax = Math.max(...b.marketplaces.map((m) => m.price));
                    return bMax - aMax;
                });
                break;
            case "ordersDesc":
                result.sort((a, b) => {
                    const aOrders = a.marketplaces.reduce((s, m) => s + m.orders, 0);
                    const bOrders = b.marketplaces.reduce((s, m) => s + m.orders, 0);
                    return bOrders - aOrders;
                });
                break;
            case "status":
                const order: ProductStatus[] = [
                    "PRICE_LOSS",
                    "SALES_LOSS",
                    "PRICE_UP_POTENTIAL",
                    "OK",
                ];
                result.sort(
                    (a, b) => order.indexOf(a.status) - order.indexOf(b.status)
                );
                break;
        }

        return result;
    }, [products, search, marketFilter, categoryFilter, statusFilter, sort]);

    const formatLastUpdated = () => {
        if (!lastUpdated) return "";
        const now = new Date().getTime();
        const diffSec = Math.round((now - lastUpdated.getTime()) / 1000);
        if (diffSec < 5) return "только что";
        if (diffSec < 60) return `${diffSec} сек назад`;
        const diffMin = Math.round(diffSec / 60);
        return `${diffMin} мин назад`;
    };

    const handleExportCsv = () => {
        const rows = [
            [
                "name",
                "category",
                "marketplace",
                "price",
                "orders",
                "status",
                "updatedAt",
            ],
        ];

        filtered.forEach((p) => {
            p.marketplaces.forEach((m) => {
                rows.push([
                    p.name,
                    p.category || "",
                    m.name,
                    String(m.price),
                    String(m.orders),
                    p.status,
                    p.updatedAt || "",
                ]);
            });
        });

        const csv = rows.map((r) => r.join(";")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "marketwatchr_export.csv";
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <section>
            <div className="page-header">
                <h1 className="page-title">Мониторинг цен и продаж</h1>
                <p className="page-subtitle">
                    Сравнение по маркетплейсам, фильтры по статусу и категориям, живое
                    обновление каждые 15 секунд.
                </p>
            </div>

            <div className="toolbar">
                <div className="filters-row">
                    <input
                        className="input-base"
                        placeholder="Поиск по названию..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        className="select-base"
                        value={marketFilter}
                        onChange={(e) => setMarketFilter(e.target.value)}
                    >
                        <option value="all">Все маркетплейсы</option>
                        {allMarketplaces.map((m) => (
                            <option key={m} value={m}>
                                {m}
                            </option>
                        ))}
                    </select>

                    <select
                        className="select-base"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                        <option value="all">Все категории</option>
                        {allCategories.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>

                    <select
                        className="select-base"
                        value={statusFilter}
                        onChange={(e) =>
                            setStatusFilter(e.target.value as ProductStatus | "all")
                        }
                    >
                        <option value="all">Все статусы</option>
                        <option value="PRICE_LOSS">Проигрываем по цене</option>
                        <option value="SALES_LOSS">Проигрываем по продажам</option>
                        <option value="PRICE_UP_POTENTIAL">
                            Потенциал поднять цену
                        </option>
                        <option value="OK">Баланс цены и продаж</option>
                    </select>

                    <select
                        className="select-base"
                        value={sort}
                        onChange={(e) => setSort(e.target.value as SortKey)}
                    >
                        <option value="status">По проблемности</option>
                        <option value="priceAsc">Дешевле сначала</option>
                        <option value="priceDesc">Дороже сначала</option>
                        <option value="ordersDesc">Больше заказов сначала</option>
                        <option value="name">По алфавиту</option>
                    </select>
                </div>

                <div className="toolbar-right">
                    {lastUpdated && (
                        <span className="last-updated">
                            Обновлено: {formatLastUpdated()}
                        </span>
                    )}
                    <button className="btn-secondary" onClick={handleExportCsv}>
                        Экспорт CSV
                    </button>
                </div>
            </div>

            {initialLoading ? (
                <div className="cards-grid">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="card card-skeleton">
                            <div className="sk-line sk-line-1" />
                            <div className="sk-line sk-line-2" />
                            <div className="sk-badge" />
                        </div>
                    ))}
                </div>
            ) : error ? (
                <div className="page-status page-status-error">{error}</div>
            ) : filtered.length === 0 ? (
                <div className="page-status">Нет товаров по текущим фильтрам</div>
            ) : (
                <div className="cards-grid">
                    {filtered.map((p) => {
                        const prices = p.marketplaces.map((m) => m.price);
                        const min = Math.min(...prices);
                        const max = Math.max(...prices);
                        const markets = p.marketplaces.map((m) => m.name).join(" • ");

                        const totalOrders = p.marketplaces.reduce(
                            (s, m) => s + m.orders,
                            0
                        );

                        return (
                            <Link
                                to={`/product/${p._id}`}
                                key={p._id}
                                className="card"
                                style={{ textDecoration: "none", color: "inherit" }}
                            >
                                <div className="card-top">
                                    <div className="card-title-block">
                                        <div className="card-label">Товар</div>
                                        <div className="card-title">{p.name}</div>
                                    </div>
                                    <StatusBadge status={p.status} />
                                </div>

                                <div className="card-row">
                                    <span className="card-row-label">Диапазон цен</span>
                                    <span className="card-row-value">
                                        {min} — {max} тг
                                    </span>
                                </div>

                                <div className="card-row">
                                    <span className="card-row-label">Суммарно заказов/день</span>
                                    <span className="card-row-value">{totalOrders}</span>
                                </div>

                                <div className="card-row">
                                    <span className="card-row-label">Маркетплейсы</span>
                                    <div className="card-row-value">
                                        {p.marketplaces.map(m => (
                                            <div key={m.name}>{m.name}</div>
                                        ))}
                                    </div>

                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}

        </section>
    );
};

export default ProductListPage;
