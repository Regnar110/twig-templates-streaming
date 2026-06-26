import { renderToString } from 'react-dom/server';
import { Catalog } from './Catalog';
import type { CatalogProps } from './types';

declare global {
  interface Window {
    __CATALOG_PROPS__?: CatalogProps;
  }
}

export function renderCatalog(props: CatalogProps): string {
  return renderToString(<Catalog {...props} />);
}

export { Catalog };
export type { CatalogProps, Product } from './types';
