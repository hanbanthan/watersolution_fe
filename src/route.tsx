import { createBrowserRouter } from "react-router-dom";
import { Login } from "./pages/login";
import { Index } from "./pages";
import { App } from "./app";
import { Test } from "./pages/test";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            { path: "", element: <Index /> },
            { path: "login", element: <Login /> }
           
        ]
    },
    {
        path: "/test", element: <Test />,
    }
])