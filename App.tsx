import React from 'react';
import { StatusBar } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import { configureFirestore } from './src/services/firebase';
import { configureGoogleSignIn } from './src/services/authService';

configureFirestore();
configureGoogleSignIn();

function App(): React.JSX.Element {
  return (
    <>
      <StatusBar translucent backgroundColor="transparent" />
      <AppNavigator />
    </>
  );
}

export default App;
