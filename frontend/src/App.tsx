import { Route, Switch } from 'wouter';
import CalendarPage from './CalendarPage';
import HomePage from './HomePage';
import './colors.css';
import './styles.css';

export default function App() {
  return (
    <>
      <div className="tv-frame" />
      <div className="scanlines" />
      <div className="scrollable-content">
        <h1>Hi, Larry</h1>
        <Switch>
          <Route path="/calendar">
            <CalendarPage />
          </Route>
          <Route>
            <HomePage />
          </Route>
        </Switch>
      </div>
    </>
  );
}
