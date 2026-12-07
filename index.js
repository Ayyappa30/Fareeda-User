/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { registerBackgroundHandlers } from './src/utility/pushNotifications';

// Must run at module scope, before registerComponent, so a push is still
// handled while the app is backgrounded or killed.
registerBackgroundHandlers();

AppRegistry.registerComponent(appName, () => App);
