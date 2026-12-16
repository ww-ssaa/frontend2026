import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { createTestPresentation } from './data.js';
import App from './components/App.js';
import { store } from './store/index.js';
import { setPresentation } from './store/slices/presentationSlice.js';

store.dispatch(setPresentation(createTestPresentation()));

const rootElement = document.getElementById('root');

if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <Provider store={store}>
      <App />
    </Provider>,
  );
}
