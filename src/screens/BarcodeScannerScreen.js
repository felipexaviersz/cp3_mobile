import { useState } from "react";
import { View, Text, Button, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";

export default function BarcodeScannerScreen({ navigation, route }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  async function handleBarcodeScanned({ data }) {
    if (scanned) return;
    setScanned(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permissão necessária",
          "Para ajudar outras pessoas, precisamos acessar sua localização. Você pode tentar novamente quando desejar."
        );
        return;
      }
      const currentLocation = await Location.getCurrentPositionAsync({});
      const gpsData = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      };

      Alert.alert(
        "Código capturado!",
        `Encontramos o código: ${data}`,
        [
          {
            text: "Continuar",
            onPress: () => {
              navigation.navigate("Home", {
                scannedBarcode: data,
                location: gpsData,
                currentName: route.params?.currentName || "",
                currentPrice: route.params?.currentPrice || "",
                currentBarcode: route.params?.currentBarcode || "",
              });
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Não conseguimos pegar sua localização tente novamente."
      );
    }
  }
  if (!permission) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Carregando permissões..</Text>
      </View>
    );
  }
  if (!permission.granted) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
        }}
      >
        <Text style={{ fontSize: 18, marginBottom: 20, textAlign: "center" }}>
          Para escanear códigos, precisamos acessar sua câmera
        </Text>
        <Button title="Permitir acesso" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        />
      </View>


      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 20, marginBottom: 10 }}>
          Leitor de Código de Barras
        </Text>


        <Text style={{ marginBottom: 20 }}>
          Aponte a câmera para qualquer código de barras
        </Text>


        {scanned && (
          <Button
            title="Ler outro código"
            onPress={() => setScanned(false)}
          />
        )}
      </View>
    </View>
  );
}