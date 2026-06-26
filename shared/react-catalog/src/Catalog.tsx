import type { CatalogProps } from './types';

export function Catalog({ products }: CatalogProps) {
  return (
    <section className="catalog" data-react-catalog>
      <h2>Katalog produktów ({products.length})</h2>
      <ul className="catalog-grid">
        {products.slice(0, 48).map((product) => (
          <li key={product.id} className="catalog-item">
            <strong>{product.name}</strong>
            <span>{product.price.toFixed(2)} PLN</span>
            <small>{product.category}</small>
          </li>
        ))}
      </ul>
      {products.length > 48 && (
        <p className="catalog-more">… i {products.length - 48} kolejnych produktów</p>
      )}
    </section>
  );
}
