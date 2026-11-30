import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { tools } from './data/tools';
import AllTools from './pages/AllTools';
import Home from './pages/Home';
import { About, Contact, FaqPage, NotFound, Privacy, Terms } from './pages/Info';
import ToolPage from './pages/ToolPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="tools" element={<AllTools />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        {tools.map((t) => (
          <Route key={t.slug} path={t.slug} element={<ToolPage tool={t} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
