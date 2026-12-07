import { BrowserRouter, Routes, Route } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import HomePage from "./pages/HomePage";
import PlaceholderPage from "./pages/PlaceholderPage";
import PostPage from "./pages/PostPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/posts/:postId" element={<PostPage />} />
          <Route path="/explore" element={<PlaceholderPage title="Explore" />} />
          <Route path="/notifications" element={<PlaceholderPage title="Notifications" />} />
          <Route path="/events" element={<PlaceholderPage title="School Events" />} />
          <Route path="/profile" element={<PlaceholderPage title="My Profile" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
