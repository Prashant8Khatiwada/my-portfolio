import React, { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Route, Routes } from "react-router-dom";
import App from "./App";

// Admin pulls in charts and the PDF engine, so visitors should not download it.
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminPreview = lazy(() => import("./pages/AdminPreview"));
const AdminRoute = lazy(() => import("./components/AdminRoute").then((m) => ({ default: m.AdminRoute })));

/** The whole app, shared by the browser and scripts/prerender.js. `content` is the database as it was at build time. */
export default function Root({ Router, content, ...routerProps }) {
  const [queryClient] = React.useState(() => {
    const client = new QueryClient({
      defaultOptions: {
        queries: {
          refetchOnWindowFocus: false,
          staleTime: 1000 * 60 * 5, // Cache for 5 minutes
        },
      },
    });
    // Dated 1970, so it shows at once and is still refreshed from the database.
    Object.entries(content || {}).forEach(([key, rows]) => client.setQueryData([key], rows, { updatedAt: 1 }));
    return client;
  });

  return (
    <QueryClientProvider client={queryClient}>
      <Router {...routerProps}>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/admin/login" element={<Suspense fallback={null}><AdminLogin /></Suspense>} />
          {/* Rendered inside the editor's live-preview frame; shows only what the editor posts to it. */}
          <Route path="/admin/preview" element={<Suspense fallback={null}><AdminPreview /></Suspense>} />
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={null}>
                <AdminRoute>
                  <Admin />
                </AdminRoute>
              </Suspense>
            }
          />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}
