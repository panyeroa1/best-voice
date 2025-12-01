/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import ControlTray from './components/console/control-tray/ControlTray';
import ErrorScreen from './components/demo/ErrorScreen';
import StreamingConsole from './components/demo/streaming-console/StreamingConsole';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import { LiveAPIProvider } from './contexts/LiveAPIContext';

// Get API key from process.env.API_KEY as per coding guidelines
const API_KEY = process.env.API_KEY as string;

function App() {
  return (
    <div className="App">
      <LiveAPIProvider apiKey={API_KEY}>
        <ErrorScreen />
        <Header />
        <Sidebar />
        <div className="streaming-console">
          <main>
            <div className="main-app-area">
              <StreamingConsole />
            </div>
            <ControlTray />
          </main>
        </div>
      </LiveAPIProvider>
    </div>
  );
}

export default App;