import { createBrowserRouter } from "react-router";
import RootLayout from "../layouts/RootLayout";
import ItemsPage from "../pages/ItemsPage";
import DetailPage from "../pages/DetailPage";
import CollectionPage from "../pages/CollectionPage";
import AboutPage from "../pages/AboutPage";
import VinDecoderPage from "../pages/VinDecoderPage";
import NotFoundPage from "../pages/NotFoundPage";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <RootLayout />,
        errorElement: <NotFoundPage />,
        children: [
            { index: true, element: <ItemsPage /> },
            { path: "makes/:id", element: <DetailPage /> },
            { path: "collection", element: <CollectionPage /> },
            { path: "vin", element: <VinDecoderPage /> },
            { path: "about", element: <AboutPage /> },
            { path: "*", element: <NotFoundPage /> },
        ],
    },
]);
