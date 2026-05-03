import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';

import ListaProductos from './screens/ListaProductos';
import FormularioProducto from './screens/FormularioProducto';

const Stack = createStackNavigator();

// Extiende DarkTheme para heredar 'fonts' que React Navigation v7 requiere
const tema = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary:      '#FF7A00',
    background:   '#121212',
    card:         '#1A1A1A',
    text:         '#FFFFFF',
    border:       '#2A2A2A',
    notification: '#FF7A00',
  },
};

export default function App() {
  return (
    <NavigationContainer theme={tema}>
      <StatusBar style="light" backgroundColor="#1A1A1A" />
      <Stack.Navigator
        initialRouteName="Lista"
        screenOptions={{
          headerStyle:            { backgroundColor: '#1A1A1A', elevation: 0, shadowOpacity: 0 },
          headerTintColor:        '#FF7A00',
          headerTitleStyle:       { fontWeight: 'bold', color: '#FFFFFF', fontSize: 18 },
          headerBackTitleVisible: false,
          cardStyle:              { backgroundColor: '#121212' },
        }}
      >
        <Stack.Screen
          name="Lista"
          component={ListaProductos}
          options={{ title: 'Productos' }}
        />
        <Stack.Screen
          name="Formulario"
          component={FormularioProducto}
          options={({ route }) => ({
            title: route.params?.producto ? 'Editar Producto' : 'Nuevo Producto',
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
