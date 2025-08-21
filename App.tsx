import { ExpoRoot } from 'expo-router';

// Create the route context from the app directory
const ctx = require.context('./app');

export function App() {
  return <ExpoRoot context={ctx} />;
}

export default App;
