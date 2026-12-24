/* Declarative React Router route definitions built from APP_ROUTES. */

import { Route, Routes } from 'react-router';
import { APP_ROUTES } from './routeConfig.js';

export function AppRoutes() {
  return (
    <Routes>
      {APP_ROUTES.map(({ path, Component }) => (
        <Route key={path} path={path} element={<Component />} />
      ))}
    </Routes>
  );
}
