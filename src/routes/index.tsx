import Home from "@/pages/Home";
import Login from "@/pages/Login";
import AuthCallback from "@/pages/AuthCallback";
import Register from "@/pages/Register";
import NotFound from "@/pages/NotFound";
import { createBrowserRouter } from "react-router";
import Main from "@/components/layout/Main.tsx";
import Tasklist from "@/pages/Tasklist.tsx";
import Profile from "@/pages/Profile.tsx";

import { ProtectedRoute } from "@/auth/ProtectedRoute";
import { PublicOnlyRoute } from "@/auth/PublicOnlyRoute";

export const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <PublicOnlyRoute>
        <Login />
      </PublicOnlyRoute>
    )
  },
  {
    path: '/auth/callback',
    element: <AuthCallback />
  },
  {
    path: '/register',
    element: (
      <PublicOnlyRoute>
        <Register />
      </PublicOnlyRoute>
    )
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Main />
      </ProtectedRoute>
    ),
    children: [
      { 
        index: true, 
        element: <Home /> 
      },
      {
        path: 'tasklist',
        element: (
          <ProtectedRoute>
            <Tasklist />
          </ProtectedRoute>
        )
      },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        )
      }
    ]
  },
  { path: '*', element: <NotFound /> }
]);