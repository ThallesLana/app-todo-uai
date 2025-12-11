import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";
import { createBrowserRouter } from "react-router";
import Main from "@/components/layout/Main.tsx";

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Main />,
    children: [
      { index: true, element: <Home /> },
    ]
  },
  { path: '*', element: <NotFound /> }
]);