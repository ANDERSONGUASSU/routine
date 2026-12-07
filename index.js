import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import App from './src/app/App';
import { resyncAfterTimeChange } from './src/app/bootstrap/resync-time-change';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
AppRegistry.registerHeadlessTask('RoutineTimeChangeSync', () => async () => {
  await resyncAfterTimeChange();
});
