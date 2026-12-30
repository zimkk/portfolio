import './index.css';
import { createRoot } from 'react-dom/client';
import { AppRouter, preloadRoute } from './AppRouter';
import { registerWebMCPTools } from './utils/webmcp';

registerWebMCPTools();

const root = document.getElementById('root');

if (!root) {
  throw new Error('Root element not found');
}

// Keep the static page on screen until the route's code is in, then swap it in a single render.
const mount = () => createRoot(root).render(<AppRouter />);
preloadRoute(window.location.pathname).then(mount, mount);
