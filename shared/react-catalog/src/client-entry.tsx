import './catalog.css';
import { hydrateRoot } from 'react-dom/client';
import { Catalog } from './Catalog';

const mount = document.querySelector('[data-react-catalog]');

if (mount && window.__CATALOG_PROPS__) {
  hydrateRoot(mount, <Catalog {...window.__CATALOG_PROPS__} />);
}
