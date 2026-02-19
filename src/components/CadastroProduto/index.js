import React, { useState, useEffect } from "react";
import {
  TextInput,
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ScrollView,
  Alert,          // ← opcional, mas recomendado no lugar de alert()
} from "react-native";
import { Picker } from "@react-native-picker/picker";
// ... outros imports que você já tem

// ← ADICIONE ESTA LINHA AQUI (logo após os imports do React Native)
import axios from 'axios';

// ... resto do seu código
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import Relatorios from "../Relatorios";
import { Icon } from "react-native-paper";

const Tab = createBottomTabNavigator();

const getTodayDate = () => {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, "0");
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const yyyy = today.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

function Cadastro() {
  const [nomeProduto, setNomeProduto] = useState(null);
  const [unidade, setUnidade] = useState("kg");
  const [quantidadePorUnidade, setQuantidadePorUnidade] = useState("");
  const [quantidadeDePacotes, setQuantidadeDePacotes] = useState("1");
  const [validade, setValidade] = useState("");
  const [descricao, setDescricao] = useState("");
  const [dataReceb, setDataReceb] = useState("");

  const navigation = useNavigation();

  useEffect(() => {
    setDataReceb(getTodayDate());
  }, []);

  const handleChangeValidade = (text) => {
    let digits = text.replace(/\D/g, "");
    if (digits.length > 2) {
      digits = digits.slice(0, 2) + "/" + digits.slice(2);
    }
    setValidade(digits.slice(0, 7));
  };

  const handleConfirm = async () => {
  if (
    !nomeProduto ||
    !quantidadePorUnidade ||
    !quantidadeDePacotes ||
    !validade
  ) {
    Alert.alert("Atenção", "Preencha todos os campos obrigatórios!");
    return;
  }

  const novoItem = {
    nomeProduto,
    unidade,
    quantidadePorUnidade: Number(quantidadePorUnidade),
    quantidadeDePacotes: Number(quantidadeDePacotes),
    validade,
    descricao,
    dataRecebimento: dataReceb,   // ajuste o nome para bater com o backend
  };

  try {
    // Use o IP da sua máquina (não localhost) quando testar no celular real
    // Exemplo: http://192.168.1.100:3000   ← troque pelo seu IP
    const response = await axios.post(
      'http://192.168.0.105:3000/api/produtos',   // ← MUDE PARA SEU IP
      novoItem,
      {
        headers: { 'Content-Type': 'application/json' }
      }
    );

    console.log("Sucesso:", response.data);
    Alert.alert("Sucesso", "Produto cadastrado com sucesso!");

    // Navega para Relatórios (opcional)
    navigation.navigate("Relatórios", { novoItem });

    // Reset campos
    setNomeProduto(null);
    setUnidade("kg");
    setQuantidadePorUnidade("");
    setQuantidadeDePacotes("1");
    setValidade("");
    setDescricao("");
    setDataReceb(getTodayDate());

  } catch (error) {
    console.error("Erro ao cadastrar produto:", error.message);
    if (error.response) {
      console.log("Resposta do servidor:", error.response.data);
    }
    Alert.alert(
      "Erro",
      "Não foi possível cadastrar. Verifique a conexão com o backend."
    );
  }
};

  return (
    <ScrollView>
      <View style={styles.container}>
        <View style={styles.centralizaitem}>
          
          {/* Nome do Produto */}
          <View style={styles.Pickerborder}>
            <Picker
              selectedValue={nomeProduto}
              onValueChange={setNomeProduto}
              mode="dropdown"
            >
              <Picker.Item label="Nome do Produto" value={null} />
              <Picker.Item label="Arroz" value="Arroz" />
              <Picker.Item label="Feijão" value="Feijão" />
              <Picker.Item label="Macarrão" value="Macarrão" />
              <Picker.Item label="Açúcar" value="Açúcar" />
              <Picker.Item label="Café" value="Café" />
            </Picker>
          </View>

          {/* Quantidade + Unidade + Pacotes */}
          <View style={styles.rowInputs}>
            <TextInput
              placeholder="Peso"
              style={styles.input}
              keyboardType="numeric"
              value={quantidadePorUnidade}
              onChangeText={(t) =>
                setQuantidadePorUnidade(t.replace(/[^0-9.]/g, ""))
              }
            />

            <View style={styles.inputPicker}>
              <Picker
                selectedValue={unidade}
                onValueChange={setUnidade}
              >
                <Picker.Item label="g" value="g" />
                <Picker.Item label="kg" value="kg" />
                <Picker.Item label="ml" value="ml" />
                <Picker.Item label="L" value="L" />
              </Picker>
            </View>

            <TextInput
              placeholder="Nº de pacotes"
              style={styles.input}
              keyboardType="numeric"
              value={quantidadeDePacotes}
              onChangeText={(t) =>
                setQuantidadeDePacotes(t.replace(/\D/g, ""))
              }
            />
          </View>

          {/* Validade */}
          <TextInput
            placeholder="Validade (MM/AAAA)"
            style={styles.inputFull}
            maxLength={7}
            keyboardType="numeric"
            value={validade}
            onChangeText={handleChangeValidade}
          />

          {/* Descrição */}
          <TextInput
            placeholder="Descrição"
            style={styles.descricao}
            multiline
            value={descricao}
            onChangeText={setDescricao}
          />

          {/* Data Recebimento */}
          <TextInput
            style={styles.dtreceb}
            value={dataReceb}
            editable={false}
          />

          <TouchableOpacity
            style={styles.btnconfirm}
            onPress={handleConfirm}
          >
            <Text style={styles.txtbtnconfirm}>Confirmar</Text>
          </TouchableOpacity>

        </View>
      </View>
    </ScrollView>
  );
}

export default function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#fff",
          height: 80,
          paddingTop: 10,
        },
      }}
    >
      <Tab.Screen
        name="Cadastro"
        component={Cadastro}
        options={{
          tabBarIcon: () => (
            <Icon source="hospital-box" size={30} color="#215727" />
          ),
        }}
      />
      <Tab.Screen
        name="Relatórios"
        component={Relatorios}
        options={{
          tabBarIcon: () => (
            <Icon source="text-box" size={30} color="#215727" />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    top: 55,
  },
  centralizaitem: {
    alignItems: "center",
    padding: 15,
    gap: 15,
  },
  Pickerborder: {
    borderWidth: 2,
    borderColor: "#215727",
    borderRadius: 8,
    width: 340,
    overflow: "hidden",
  },
  rowInputs: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 20,
    paddingLeft:40
  },
  input: {
    borderWidth: 2,
    borderColor: "#215727",
    width: 150,
    borderRadius: 8,
    padding: 8,
  },
  inputFull: {
    borderWidth: 2,
    borderColor: "#215727",
    width: 340,
    borderRadius: 8,
    padding: 8,
  },
  inputPicker: {
    borderWidth: 2,
    borderColor: "#215727",
    width: 100,
    borderRadius: 8,
    overflow: "hidden",
  },
  descricao: {
    borderWidth: 2,
    borderColor: "#215727",
    width: 340,
    height: 120,
    borderRadius: 8,
    padding: 10,
    textAlignVertical: "top",
  },
  dtreceb: {
    borderWidth: 2,
    borderColor: "#215727",
    width: 340,
    height: 50,
    borderRadius: 8,
    padding: 10,
  },
  btnconfirm: {
    width: 340,
    height: 50,
    backgroundColor: "#215727",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  txtbtnconfirm: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
