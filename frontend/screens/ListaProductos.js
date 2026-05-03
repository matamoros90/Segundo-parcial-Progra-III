import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
  RefreshControl, TextInput,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { listarProductos, eliminarProducto } from '../services/api';

const NARANJA  = '#FF7A00';
const NEGRO    = '#121212';
const SURFACE  = '#1E1E1E';
const BORDE    = '#2A2A2A';
const TEXTO    = '#FFFFFF';
const SUBTEXTO = '#AAAAAA';
const ROJO     = '#FF4444';
const AZUL     = '#4D9FFF';

export default function ListaProductos({ navigation }) {
  const [productos, setProductos] = useState([]);
  const [cargando,  setCargando]  = useState(false);
  const [busqueda,  setBusqueda]  = useState('');

  const cargarProductos = async () => {
    setCargando(true);
    try {
      const res = await listarProductos();
      setProductos(res.data);
    } catch {
      Alert.alert('Error de conexión', 'No se pudo conectar con el servidor.\nVerifica que el backend esté corriendo.');
    } finally {
      setCargando(false);
    }
  };

  useFocusEffect(useCallback(() => { cargarProductos(); }, []));

  const filtrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const confirmarEliminacion = (id, nombre) => {
    Alert.alert('Eliminar producto', `¿Deseas eliminar "${nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: async () => {
          try {
            await eliminarProducto(id);
            setProductos((prev) => prev.filter((p) => p.id !== id));
          } catch {
            Alert.alert('Error', 'No se pudo eliminar el producto.');
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.tarjeta}>
      <View style={styles.filaCabecera}>
        <View style={styles.badge}>
          <Text style={styles.badgeTexto}>#{item.id}</Text>
        </View>
        <Text style={styles.nombre} numberOfLines={1}>{item.nombre}</Text>
      </View>

      {item.descripcion ? (
        <Text style={styles.descripcion} numberOfLines={2}>{item.descripcion}</Text>
      ) : null}

      <View style={styles.filaDatos}>
        <View>
          <Text style={styles.etiquetaDato}>Precio</Text>
          <Text style={styles.precio}>Q {item.precio?.toFixed(2)}</Text>
        </View>
        <View style={styles.separadorV} />
        <View>
          <Text style={styles.etiquetaDato}>Stock</Text>
          <Text style={[styles.stock, item.stock === 0 && styles.stockCero]}>
            {item.stock} uds.
          </Text>
        </View>
      </View>

      <View style={styles.acciones}>
        <TouchableOpacity
          style={styles.btnEditar}
          onPress={() => navigation.navigate('Formulario', { producto: item })}
          activeOpacity={0.75}
        >
          <Text style={styles.btnTexto}>✏️  Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.btnEliminar}
          onPress={() => confirmarEliminacion(item.id, item.nombre)}
          activeOpacity={0.75}
        >
          <Text style={styles.btnTexto}>🗑️  Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.contenedor}>
      {/* Buscador */}
      <TextInput
        style={styles.buscador}
        placeholder="🔍  Buscar producto..."
        placeholderTextColor={SUBTEXTO}
        value={busqueda}
        onChangeText={setBusqueda}
        clearButtonMode="while-editing"
        selectionColor={NARANJA}
      />

      {/* Botón nuevo */}
      <TouchableOpacity
        style={styles.btnNuevo}
        onPress={() => navigation.navigate('Formulario', { producto: null })}
        activeOpacity={0.8}
      >
        <Text style={styles.btnNuevoTexto}>＋  Nuevo Producto</Text>
      </TouchableOpacity>

      {/* Lista */}
      {cargando ? (
        <ActivityIndicator size="large" color={NARANJA} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtrados}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={filtrados.length === 0 && styles.centrado}
          refreshControl={
            <RefreshControl refreshing={cargando} onRefresh={cargarProductos} tintColor={NARANJA} colors={[NARANJA]} />
          }
          ListEmptyComponent={
            <View style={styles.vacio}>
              <Text style={styles.vacioCabecera}>📦</Text>
              <Text style={styles.vacioTexto}>
                {busqueda ? 'Sin resultados' : 'No hay productos registrados'}
              </Text>
              {!busqueda && <Text style={styles.vacioSub}>Presiona "Nuevo Producto" para agregar</Text>}
            </View>
          }
          ListFooterComponent={
            filtrados.length > 0
              ? <Text style={styles.total}>{filtrados.length} producto(s)</Text>
              : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: NEGRO, padding: 12 },

  buscador: {
    backgroundColor: SURFACE,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: TEXTO,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: BORDE,
  },

  btnNuevo: {
    backgroundColor: NARANJA,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 14,
    elevation: 4,
    shadowColor: NARANJA,
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  btnNuevoTexto: { color: '#000', fontWeight: 'bold', fontSize: 16 },

  tarjeta: {
    backgroundColor: SURFACE,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: BORDE,
    borderLeftWidth: 4,
    borderLeftColor: NARANJA,
  },

  filaCabecera: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  badge: {
    backgroundColor: '#2E1800',
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginRight: 8,
  },
  badgeTexto: { color: NARANJA, fontWeight: 'bold', fontSize: 12 },
  nombre:     { color: TEXTO, fontSize: 17, fontWeight: 'bold', flex: 1 },
  descripcion:{ color: SUBTEXTO, fontSize: 13, marginBottom: 10, lineHeight: 18 },

  filaDatos:    { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  separadorV:   { width: 1, height: 30, backgroundColor: BORDE, marginHorizontal: 16 },
  etiquetaDato: { color: SUBTEXTO, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 },
  precio:       { color: NARANJA, fontSize: 18, fontWeight: 'bold', marginTop: 2 },
  stock:        { color: TEXTO, fontSize: 15, fontWeight: '600', marginTop: 2 },
  stockCero:    { color: ROJO },

  acciones:   { flexDirection: 'row', gap: 8 },
  btnEditar:  { flex: 1, backgroundColor: AZUL,  borderRadius: 8, paddingVertical: 9, alignItems: 'center' },
  btnEliminar:{ flex: 1, backgroundColor: ROJO,  borderRadius: 8, paddingVertical: 9, alignItems: 'center' },
  btnTexto:   { color: '#fff', fontWeight: '700', fontSize: 13 },

  centrado: { flex: 1, justifyContent: 'center' },
  vacio:         { alignItems: 'center', paddingTop: 60 },
  vacioCabecera: { fontSize: 50, marginBottom: 12 },
  vacioTexto:    { color: SUBTEXTO, fontSize: 16, fontWeight: '500' },
  vacioSub:      { color: '#555', fontSize: 13, marginTop: 6 },
  total:         { textAlign: 'center', color: '#444', fontSize: 12, marginVertical: 10 },
});
