const TariffsPage: React.FC = () => {
  return (
    <section>
      <div className="page-header">
        <h1 className="page-title">Тарифы MarketWatchr</h1>
        <p className="page-subtitle">
          Подберите тариф под размер вашего ассортимента и частоту обновления цен.
        </p>
      </div>

      <div className="tariffs-grid">
        <div className="tariff-card">
          <div className="tariff-name">Базовый</div>
          <div className="tariff-pill">
            До 100 товаров • Обновление раз в час
          </div>
          <p
            style={{
              fontSize: "0.82rem",
              margin: "0 0 8px",
              color: "#9ca3af",
            }}
          >
            Для магазинов, которые только начинают работать с динамическим
            ценообразованием.
          </p>
          <ul className="tariff-list">
            <li>Мониторинг основных маркетплейсов</li>
            <li>Алерты при сильных отклонениях цены</li>
            <li>Ручное подтверждение изменения цен</li>
          </ul>
        </div>

        <div className="tariff-card tariff-card--pro">
          <div className="tariff-name">Профи</div>
          <div className="tariff-pill">
            До 500 товаров • Обновление каждые 10 минут
          </div>
          <p
            style={{
              fontSize: "0.82rem",
              margin: "0 0 8px",
              color: "#bbf7d0",
            }}
          >
            Для активных продавцов, которые конкурируют в топе выдачи и хотят убрать
            ручную работу.
          </p>
          <ul className="tariff-list">
            <li>Автообновление цен 24/7</li>
            <li>Гибкие правила стратегии (маржа / оборот)</li>
            <li>Приоритизация ключевых SKU</li>
          </ul>
        </div>

        <div className="tariff-card">
          <div className="tariff-name">Enterprise</div>
          <div className="tariff-pill">
            500+ товаров • Индивидуальное подключение
          </div>
          <p
            style={{
              fontSize: "0.82rem",
              margin: "0 0 8px",
              color: "#9ca3af",
            }}
          >
            Для сетей, брендов и крупных продавцов с собственными данными.
          </p>
          <ul className="tariff-list">
            <li>Интеграция с ERP/CRM</li>
            <li>Выделенный аккаунт-менеджер</li>
            <li>Глубокая кастомизация логики ценообразования</li>
          </ul>
        </div>
      </div>
    </section>
  );
};

export default TariffsPage;
