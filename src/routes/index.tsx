import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";
import { createBrowserRouter } from "react-router";
import Main from "@/components/layout/Main.tsx";
import Tasklist from "@/pages/Tasklist.tsx";
import Profile from "@/pages/Profile.tsx";

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Main />,
    children: [
      { index: true, element: <Home /> },
      { path: 'tasklist', element: <Tasklist />},
      { path: 'profile', element: <Profile />}
    ]
  },
  { path: '*', element: <NotFound /> }
]);