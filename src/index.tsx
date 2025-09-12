import './index.css';

import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Redirect } from 'react-router-dom';

import App from './components/App';
import { Home } from './components/Home';
import { Privacy, Terms, FAQ, DiscordBot } from './components/Pages/Pages';
import { TopBar } from './components/TopBar/TopBar';
import firebase from 'firebase/compat/app';
import 'firebase/auth';
import { serverPath } from './utils';
import { Create } from './components/Create/Create';
import { Discord } from './components/Discord/Discord';
import 'semantic-ui-css/semantic.min.css';
import config from './config';
import { DEFAULT_STATE, MetadataContext } from './MetadataContext';

const Debug = lazy(() => import('./components/Debug/Debug'));

// Authentication Guard Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const savedUser = localStorage.getItem('morukatu-user');
  if (!savedUser) {
    return <Redirect to="/" />;
  }
  return <>{children}</>;
};

const firebaseConfig = config.VITE_FIREBASE_CONFIG;
if (firebaseConfig) {
  firebase.initializeApp(JSON.parse(firebaseConfig));
}

// Redirect old-style URLs
if (window.location.hash && window.location.pathname === '/') {
  const hashRoomId = window.location.hash.substring(1);
  window.location.href = '/watch/' + hashRoomId;
}

class WatchParty extends React.Component {
  public state = DEFAULT_STATE;
  async componentDidMount() {
    if (firebaseConfig) {
      firebase.auth().onAuthStateChanged(async (user: firebase.User | null) => {
        if (user) {
          // console.log(user);
          this.setState({ user });
          const token = await user.getIdToken();
          const response = await window.fetch(
            serverPath + `/metadata?uid=${user.uid}&token=${token}`,
          );
          const data = await response.json();
          this.setState({
            isSubscriber: data.isSubscriber,
            streamPath: data.streamPath,
            beta: data.beta,
          });
        }
      });
    } else {
      // Firebase isn't set up so enable subscriber features
      this.setState({
        isSubscriber: true,
      });
    }
  }
  render() {
    return (
      // <React.StrictMode>
      <MetadataContext.Provider value={this.state}>
        <BrowserRouter>
          <Route
            path="/"
            exact
            render={(props) => {
              return (
                <React.Fragment>
                  <Home />
                </React.Fragment>
              );
            }}
          />
          <Route
            path="/create"
            exact
            render={() => {
              return (
                <ProtectedRoute>
                  <Create />
                </ProtectedRoute>
              );
            }}
          />
          <Route
            path="/watch/:roomId"
            exact
            render={(props) => {
              return (
                <ProtectedRoute>
                  <App urlRoomId={props.match.params.roomId} />
                </ProtectedRoute>
              );
            }}
          />
          <Route
            path="/r/:vanity"
            exact
            render={(props) => {
              return (
                <ProtectedRoute>
                  <App vanity={props.match.params.vanity} />
                </ProtectedRoute>
              );
            }}
          />
          <Route path="/terms">
            <TopBar />
            <Terms />
          </Route>
          <Route path="/privacy">
            <TopBar />
            <Privacy />
          </Route>
          <Route path="/faq">
            <TopBar />
            <FAQ />
          </Route>
          <Route path="/discordBot">
            <TopBar />
            <DiscordBot />
          </Route>
          <Route path="/discord/auth" exact>
            <Discord />
          </Route>
          <Route path="/debug">
            <TopBar />
            <Suspense fallback={null}>
              <Debug />
            </Suspense>
          </Route>
        </BrowserRouter>
      </MetadataContext.Provider>
      // </React.StrictMode>
    );
  }
}
const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<WatchParty />);
