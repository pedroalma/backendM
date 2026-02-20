import React, { useState, useEffect } from "react";
import {
  TextInput,
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ScrollView,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import axios from "axios";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { Icon } from "react-native-paper";
// Importe Relatorios se necessário (pode estar no mesmo arquivo ou separado)
import Relatorios from "../Relatorios"; // ajuste o caminho se for separado

const Tab = createBottomTabNavigator();

const API_URL = "http://172.21.32.1:3000/api/produtos";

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
      dataRecebimento: dataReceb, // nome usado no backend (ajuste se for dataReceb)
    };

    try {
      const response = await axios.post(API_URL, novoItem, {
        headers: { "Content-Type": "application/json" },
      });

      console.log("Produto criado com sucesso:", response.data);

      // Pega o ID retornado pelo backend
      const created = response.data; // ou response.data.produto / response.data.data
      const id = created.id || created._id || created._id;

      if (!id) {
        console.warn("Backend NÃO retornou ID no POST!");
        Alert.alert("Aviso", "Produto cadastrado, mas ID não retornado. Edição/exclusão pode falhar.");
      }

      // Objeto que vai para Relatórios com ID incluído
      const itemParaRelatorios = {
        ...novoItem,
        id, // ← isso resolve o erro de ID não encontrado
      };

      Alert.alert("Sucesso", "Produto cadastrado!");

      // Navega enviando o item COM ID
      navigation.navigate("Relatórios", { novoItem: itemParaRelatorios });

      // Limpa os campos
      setNomeProduto(null);
      setUnidade("kg");
      setQuantidadePorUnidade("");
      setQuantidadeDePacotes("1");
      setValidade("");
      setDataReceb(getTodayDate());
    } catch (error) {
      console.error("Erro no cadastro:", error.message);
      if (error.response) {
        console.log("Resposta do erro:", error.response.data);
      }
      Alert.alert("Erro", "Falha ao cadastrar. Verifique o backend.");
    }
  };

  return (
    <ScrollView>
      <View style={styles.container}>
        <View style={styles.centralizaitem}>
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

          <View style={styles.rowInputs}>
            <TextInput
              placeholder="Peso"
              style={styles.input}
              keyboardType="numeric"
              value={quantidadePorUnidade}
              onChangeText={(t) => setQuantidadePorUnidade(t.replace(/[^0-9.]/g, ""))}
            />

            <View style={styles.inputPicker}>
              <Picker selectedValue={unidade} onValueChange={setUnidade}>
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
              onChangeText={(t) => setQuantidadeDePacotes(t.replace(/\D/g, ""))}
            />
          </View>

          <TextInput
            placeholder="Validade (MM/AAAA)"
            style={styles.inputFull}
            maxLength={7}
            keyboardType="numeric"
            value={validade}
            onChangeText={handleChangeValidade}
          />

          <TextInput
            style={styles.dtreceb}
            value={dataReceb}
            editable={false}
          />

          <TouchableOpacity style={styles.btnconfirm} onPress={handleConfirm}>
            <Text style={styles.txtbtnconfirm}>Confirmar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

// ... o resto do arquivo (AppTabs e styles) permanece igual ao seu original