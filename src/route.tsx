import { createBrowserRouter } from "react-router-dom";
import { Login } from "./pages/login";
import { Index } from "./pages";
import { App } from "./app";
import { ResetPassword } from "./pages/reset-password";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            { path: "", element: <Index /> },
            { path: "login", element: <Login /> },
        ]
    },
    { path: "reset-password", element: <ResetPassword /> },
]);