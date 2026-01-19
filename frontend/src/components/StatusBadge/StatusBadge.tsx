import React from "react";
import { ProductStatus } from "../../types";
import "./StatusBadge.css";

interface Props {
  status: ProductStatus;
}

const StatusBadge: React.FC<Props> = ({ status }) => {
  let label = "";
  let className = "status-badge ";

  switch (status) {
    case "OK":
      label = "Баланс";
      className += "status-ok";
      break;
    case "PRICE_LOSS":
      label = "Проигрыш по цене";
      className += "status-price-loss";
      break;
    case "SALES_LOSS":
      label = "Проигрыш по продажам";
      className += "status-sales-loss";
      break;
    case "PRICE_UP_POTENTIAL":
      label = "Можно поднять цену";
      className += "status-up";
      break;
  }

  return <span className={className}>{label}</span>;
};

export default StatusBadge;
