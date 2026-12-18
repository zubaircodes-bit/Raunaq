import { createBrowserRouter } from 'react-router-dom';
import { Browse } from '../features/browse/Browse';
import { EventDetail } from '../features/event/EventDetail';
import { Saved } from '../features/saved/Saved';
import { Submit } from '../features/submit/Submit';
import { Organizer } from '../features/organizer/Organizer';
import { Admin } from '../features/admin/Admin';
import { Settings } from '../features/settings/Settings';
import { NotFound } from './NotFound';

export const router = createBrowserRouter([
  { path: '/', element: <Browse /> },
  { path: '/events/:id', element: <EventDetail /> },
  { path: '/saved', element: <Saved /> },
  { path: '/submit', element: <Submit /> },
  { path: '/organizers/:id', element: <Organizer /> },
  { path: '/admin', element: <Admin /> },
  { path: '/settings', element: <Settings /> },
  { path: '*', element: <NotFound /> },
]);
