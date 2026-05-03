import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ScrollView, ActivityIndicator,
  KeyboardAvoidingView, Platform, StatusBar,
} from 'react-native';
import { crearProducto, actualizarProducto } from '../services/api';

const NARANJA  = '#FF7A00';
const NEGRO    = '#121212';
const SURFACE  = '#1E1E1E';
const INPUT_BG = '#2A2A2A';
const BORDE    = '#333333';
const TEXTO    = '#FFFFFF';
const SUBTEXTO = '#AAAAAA';
const ROJO     = '#FF4444';

export default function FormularioProducto({ route, navigation }) {
  const productoExistente = route.params?.producto ?? null;
  const esEdicion = productoExistente !== null;

  const [nombre,      setNombre]      = useState(productoExistente?.nombre      ?? '');
  const [descripcion, setDescripcion] = useState(productoExistente?.descripcion ?? '');
  const [precio,      setPrecio]      = useState(productoExistente?.precio?.toString() ?? '');
  const [stock,       setStock]       = useState(productoExistente?.stock?.toString()  ?? '');
  const [guardando,   setGuardando]   = useState(false);
  const [errores,     setErrores]     = useState({});

  const limpiarError = (campo) =>
    setErrores((prev) => { const e = { ...prev }; delete e[campo]; return e; });

  const validar = () => {
    const e = {};
    if (!nombre.trim())                                                         e.nombre = 'El nombre es obligatorio';
    if (!precio.trim() || isNaN(parseFloat(precio)) || parseFloat(precio) <= 0) e.precio = 'Debe ser mayor a 0';
    if (!stock.trim()  || isNaN(parseInt(stock))    || parseInt(stock) < 0)     e.stock  = 'Debe ser 0 o más';
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const guardar = async () => {
    if (!validar()) return;
    const datos = {
      nombre:      nombre.trim(),
      descripcion: descripcion.trim(),
      precio:      parseFloat(precio),
      stock:       parseInt(stock),
    };
    setGuardando(true);
    try {
      if (esEdicion) {
        await actualizarProducto(productoExistente.id, datos);
        Alert.alert('✅ Éxito', 'Producto actualizado.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      } else {
        await crearProducto(datos);
        Alert.alert('✅ Éxito', 'Producto creado.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      }
    } catch {
      Alert.alert('❌ Error', 'No se pudo guardar.\nVerifica la conexión.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View style={styles.raiz}>
      <StatusBar backgroundColor="#1A1A1A" barStyle="light-content" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Cabecera naranja */}
          <View style={styles.cabecera}>
            <Text style={styles.icono}>{esEdicion ? '✏️' : '📦'}</Text>
            <Text style={styles.titulo}>{esEdicion ? 'Editar Producto' : 'Nuevo Producto'}</Text>
            {esEdicion && (
              <View style={styles.badgeId}>
                <Text style={styles.badgeTexto}>ID #{productoExistente.id}</Text>
              </View>
            )}
          </View>

          {/* Campos */}
          <View style={styles.tarjeta}>

            <Text style={styles.etiqueta}>Nombre *</Text>
            <TextInput
              style={[styles.input, errores.nombre && styles.inputError]}
              value={nombre}
              onChangeText={(t) => { setNombre(t); limpiarError('nombre'); }}
              placeholder="Ej: Laptop HP 15"
              placeholderTextColor="#555"
              maxLength={100}
              returnKeyType="next"
              autoCorrect={false}
              selectionColor={NARANJA}
            />
            {errores.nombre ? <Text style={styles.error}>⚠️ {errores.nombre}</Text> : null}

            <Text style={styles.etiqueta}>Descripción</Text>
            <TextInput
              style={[styles.input, styles.inputMulti]}
              value={descripcion}
              onChangeText={setDescripcion}
              placeholder="Descripción opcional..."
              placeholderTextColor="#555"
              multiline
              numberOfLines={3}
              maxLength={255}
              textAlignVertical="top"
              selectionColor={NARANJA}
            />

            <View style={styles.filaDoble}>
              <View style={styles.mitad}>
                <Text style={styles.etiqueta}>Precio (Q) *</Text>
                <TextInput
                  style={[styles.input, errores.precio && styles.inputError]}
                  value={precio}
                  onChangeText={(t) => { setPrecio(t); limpiarError('precio'); }}
                  placeholder="0.00"
                  placeholderTextColor="#555"
                  keyboardType="decimal-pad"
                  selectionColor={NARANJA}
                />
                {errores.precio ? <Text style={styles.error}>⚠️ {errores.precio}</Text> : null}
              </View>

              <View style={styles.mitad}>
                <Text style={styles.etiqueta}>Stock *</Text>
                <TextInput
                  style={[styles.input, errores.stock && styles.inputError]}
                  value={stock}
                  onChangeText={(t) => { setStock(t); limpiarError('stock'); }}
                  placeholder="0"
                  placeholderTextColor="#555"
                  keyboardType="number-pad"
                  selectionColor={NARANJA}
                />
                {errores.stock ? <Text style={styles.error}>⚠️ {errores.stock}</Text> : null}
              </View>
            </View>

          </View>

          {/* Botones */}
          <TouchableOpacity
            style={[styles.btnGuardar, guardando && styles.btnDeshabilitado]}
            onPress={guardar}
            disabled={guardando}
            activeOpacity={0.8}
          >
            {guardando
              ? <ActivityIndicator color="#000" />
              : <Text style={styles.btnGuardarTexto}>
                  {esEdicion ? '💾  Actualizar' : '➕  Crear Producto'}
                </Text>
            }
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnCancelar}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={styles.btnCancelarTexto}>Cancelar</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz:        { flex: 1, backgroundColor: NEGRO },
  flex:        { flex: 1 },
  scrollContent:{ paddingBottom: 40 },

  cabecera: {
    backgroundColor: '#1A1A1A',
    paddingTop: 28,
    paddingBottom: 24,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: NARANJA,
  },
  icono:    { fontSize: 42, marginBottom: 8 },
  titulo:   { fontSize: 22, fontWeight: 'bold', color: TEXTO },
  badgeId:  {
    marginTop: 8,
    backgroundColor: '#2E1800',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  badgeTexto: { color: NARANJA, fontWeight: '700', fontSize: 13 },

  tarjeta: {
    backgroundColor: SURFACE,
    margin: 14,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: BORDE,
  },

  etiqueta: {
    fontSize: 11,
    fontWeight: '700',
    color: NARANJA,
    marginBottom: 6,
    marginTop: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  input: {
    backgroundColor: INPUT_BG,
    borderWidth: 1.5,
    borderColor: BORDE,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 13 : 10,
    fontSize: 15,
    color: TEXTO,
  },
  inputMulti:  { height: 80, textAlignVertical: 'top' },
  inputError:  { borderColor: ROJO },
  error:       { color: ROJO, fontSize: 11, marginTop: 4 },

  filaDoble: { flexDirection: 'row', gap: 10 },
  mitad:     { flex: 1 },

  btnGuardar: {
    marginHorizontal: 14,
    marginTop: 6,
    backgroundColor: NARANJA,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    elevation: 4,
    shadowColor: NARANJA,
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  btnDeshabilitado: { backgroundColor: '#7A3D00' },
  btnGuardarTexto:  { color: '#000', fontWeight: 'bold', fontSize: 16 },

  btnCancelar: {
    marginHorizontal: 14,
    marginTop: 10,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: BORDE,
    backgroundColor: SURFACE,
  },
  btnCancelarTexto: { color: SUBTEXTO, fontSize: 15 },
});
