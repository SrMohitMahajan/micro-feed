import { registerRootComponent } from 'expo';
import { LogBox } from 'react-native';

import App from './App';

// Ignore specific warnings that are not critical
LogBox.ignoreLogs([
  'Warning: Cannot read property',
  'Missing Supabase environment variables',
]);

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
