import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchProduct } from "../../api";
import { Product, ProductStatus } from "../../types";
import StatusBadge from "../../components/StatusBadge/StatusBadge";
import "./ProductDetailPage.css";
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

function getRecommendationText(status: ProductStatus): string {
  switch (status) {
    case "PRICE_LOSS":
      return "Товар заметно дороже конкурентов при низких продажах. Рекомендуем снизить цену на 5–10% или включить агрессивную стратегию динамического ценообразования для этого SKU.";
    case "SALES_LOSS":
      return "Во всех маркетплейсах продажи низкие. Проверьте карточку, фотографии, описание и наличие промо. Можно протестировать небольшое снижение цены для разогрева спроса.";
    case "PRICE_UP_POTENTIAL":
      return "Вы дешевле рынка и продаёте лучше большинства конкурентов. Здесь есть потенциал аккуратно поднять цену, сохранив позиции и повысив маржу.";
    case "OK":
    default:
      return "Баланс цены и спроса выглядит здоровым. Можно оставить цены без изменений или протестировать лёгкий рост на 2–3% на отдельных площадках.";
  }
}

const ProductDetailPage: React.FC = () => {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [status, setStatus] = useState<ProductStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let active = true;

    const load = async () => {
      try {
        const data = await fetchProduct(id);
        if (!active) return;
        setProduct(data);
        setStatus(getStatus(data));
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="page-status">Загружаем данные по товару…</div>;
  }

  if (!product || !status) {
    return (
      <div className="page-status page-status-error">
        Товар не найден. <Link to="/">Вернуться к списку</Link>
      </div>
    );
  }

  const prices = product.marketplaces.map((m) => m.price);
  const orders = product.marketplaces.map((m) => m.orders);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const maxOrders = Math.max(...orders);
  const totalOrders = orders.reduce((s, v) => s + v, 0);

  const updatedAt = product.updatedAt
    ? new Date(product.updatedAt)
    : null;

  return (
    <section>
      <Link
        to="/"
        style={{
          fontSize: "0.8rem",
          color: "#9ca3af",
          textDecoration: "none",
        }}
      >
        ← Назад к мониторингу
      </Link>

      <div className="page-header" style={{ marginTop: 6 }}>
        <h1 className="page-title">
          {product.name}
          {product.category && (
            <span className="pill-category">{product.category}</span>
          )}
        </h1>
        <p className="page-subtitle">
          Аналитика по цене и заказам на маркетплейсах. Данные обновляются
          автоматически.
        </p>
      </div>

      <div className="detail-meta-row">
        <StatusBadge status={status} />
        <span className="detail-meta-text">
          Диапазон цен: {minPrice} — {maxPrice} тг • Суммарно заказов/день:{" "}
          {totalOrders}
        </span>
        {updatedAt && (
          <span className="detail-meta-text detail-meta-updated">
            Обновлено:{" "}
            {updatedAt.toLocaleTimeString("ru-RU", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </span>
        )}
      </div>

      <div className="detail-layout">
        <div className="detail-card">
          <div className="detail-heading">
            <div>
              <div className="detail-title">Цены по маркетплейсам</div>
              <div className="detail-meta">
                Чем длиннее полоска — тем выше цена относительно других площадок.
              </div>
            </div>
          </div>

          <div className="bars-list">
            {product.marketplaces.map((m) => (
              <div key={m.name} className="bar-row">
                <div className="bar-label">
                  <span>{m.name}</span>
                  <span>{m.price} тг</span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${(m.price / maxPrice) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-heading">
            <div>
              <div className="detail-title">Продажи по маркетплейсам</div>
              <div className="detail-meta">
                Сравнение количества заказов в сутки.
              </div>
            </div>
          </div>

          <div className="bars-list">
            {product.marketplaces.map((m) => (
              <div key={m.name} className="bar-row">
                <div className="bar-label">
                  <span>{m.name}</span>
                  <span>{m.orders} заказов/день</span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill bar-fill-orders"
                    style={{
                      width: `${maxOrders ? (m.orders / maxOrders) * 100 : 0
                        }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-heading">
            <div>
              <div className="detail-title">Рекомендация по цене</div>
              <div className="detail-meta">
                Краткое текстовое резюме для принятия решения.
              </div>
            </div>
          </div>

          <p className="detail-reco-text">{getRecommendationText(status)}</p>
        </div>
      </div>
    </section>
  );
};

export default ProductDetailPage;
